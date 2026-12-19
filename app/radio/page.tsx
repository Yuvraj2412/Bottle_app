'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabaseClient'
import { castCategoryVote, fetchFestPageState } from '../../lib/festApi'
import type { FestCategory, FestPageState, FestRankedEntry } from '../../lib/festTypes'
import NavBar from '../components/NavBar'
import CoverArt from '../components/CoverArt'
import SiteFooter from '../components/SiteFooter'
import HarborBackdrop from '../components/HarborBackdrop'
import { useRadio } from '../components/RadioProvider'
import BillboardSection from '../components/fest/BillboardSection'
import SubmitEntryPanel from '../components/fest/SubmitEntryPanel'
import ModeratorQueuePanel from '../components/fest/ModeratorQueuePanel'
import HallOfFameSection from '../components/fest/HallOfFameSection'

type PageTab = 'billboard' | 'submit' | 'hof' | 'moderate'

const INITIAL_FEST_STATE: FestPageState = {
  setupRequired: false,
  week: null,
  approvedMusic: [],
  approvedVideo: [],
  mySubmissions: [],
  myVotes: {},
  moderationQueue: [],
  winners: [],
  errorMessage: null,
}

export default function RadioFestPage() {
  const { tracks, currentTrack, isPlaying, playTrackById, refreshTracks } = useRadio()

  const [user, setUser] = useState<User | null>(null)
  const [modCheck, setModCheck] = useState<{ userId: string; isMod: boolean } | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const isModerator = !!user && modCheck?.userId === user.id && modCheck.isMod

  const [tab, setTab] = useState<PageTab>('billboard')
  const [category, setCategory] = useState<FestCategory>('music')
  const [festState, setFestState] = useState<FestPageState>(INITIAL_FEST_STATE)
  const [loading, setLoading] = useState(true)

  const [votingId, setVotingId] = useState<string | null>(null)
  const [voteStatus, setVoteStatus] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setAuthReady(true)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setAuthReady(true)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!user) return
    let active = true
    supabase
      .from('profiles')
      .select('is_moderator')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (active) {
          setModCheck({ userId: user.id, isMod: !!data?.is_moderator })
        }
      })
    return () => {
      active = false
    }
  }, [user])

  const loadFest = useCallback(async () => {
    setLoading(true)
    const next = await fetchFestPageState(user?.id ?? null, isModerator)
    setFestState(next)
    setLoading(false)
    await refreshTracks()
  }, [isModerator, refreshTracks, user?.id])

  useEffect(() => {
    if (!authReady) return
    const timer = window.setTimeout(() => {
      void loadFest()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [authReady, loadFest])

  async function handleLogout() {
    await supabase.auth.signOut()
    setUser(null)
    setModCheck(null)
  }

  async function handleVote(entry: FestRankedEntry) {
    if (!user) {
      setVoteStatus('Please log in at /login first to vote.')
      return
    }
    setVotingId(entry.id)
    setVoteStatus('')

    const wasVoted = festState.myVotes[entry.category] === entry.id
    const { error } = await castCategoryVote({ submissionId: entry.id })

    if (error) {
      setVoteStatus(error)
    } else {
      setVoteStatus(
        wasVoted
          ? `Removed your weekly ${entry.category} vote.`
          : `Voted for "${entry.title}" by ${entry.artist_name} (your #1 weekly ${entry.category} pick)!`
      )
      await loadFest()
    }

    setVotingId(null)
  }

  return (
    <div className="harbor-page">
      <HarborBackdrop />
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', flex: 1 }}>
        <NavBar userEmail={user?.email ?? null} onLogout={user ? handleLogout : undefined} isModerator={isModerator} />

        <main style={{ maxWidth: '880px', width: '100%', margin: '0 auto', padding: '28px 20px', flex: 1 }}>
          {/* Page Header */}
          <header style={{ marginBottom: '22px' }}>
            <h1 className="harbor-title" style={{ margin: '0 0 6px', fontSize: '2.15rem' }}>
              Bottle Radio &amp; Weekly Indie Fest
            </h1>
            <p className="harbor-subtitle" style={{ margin: '0 0 12px', fontSize: '0.94rem', lineHeight: 1.55 }}>
              A 100% free open stage for <strong>independent musicians</strong> &amp;{' '}
              <strong>short-film creators</strong> worldwide. Unlimited approved songs rotate on
              Bottle Radio with cover art and artist credit — and listeners vote fairly for the{' '}
              <strong>Weekly Top 10 Billboard</strong>, not algorithmic views.
            </p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Link
                href="/brochure"
                style={{
                  textDecoration: 'none',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  padding: '6px 12px',
                  borderRadius: '8px',
                  background: 'rgba(251, 248, 243, 0.9)',
                  border: '1px solid rgba(181, 156, 126, 0.45)',
                  color: '#1D4F4B',
                }}
              >
                📖 View Official Brochure →
              </Link>
              <a
                href="/brochures/bottle-anonymous-ocean-letters-brochure.pdf"
                download="Bottle-Anonymous-Ocean-Letters-Brochure.pdf"
                style={{
                  textDecoration: 'none',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  padding: '6px 12px',
                  borderRadius: '8px',
                  background: 'rgba(251, 248, 243, 0.9)',
                  border: '1px solid rgba(201, 130, 83, 0.45)',
                  color: '#A0522D',
                }}
              >
                Download Brochure PDF ↓
              </a>
            </div>
          </header>

        {/* Continuous Radio Station Queue Strip */}
        {tracks.length > 0 && (
          <div
            className="paper-card"
            style={{
              padding: '14px 18px',
              marginBottom: '20px',
              background: '#FDF8F0',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                marginBottom: '10px',
                flexWrap: 'wrap',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-heading), Georgia, serif',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  color: '#2C6E68',
                }}
              >
                🎶 On-Air Indie Radio Rotation ({tracks.length} songs playing across the site)
              </span>
              {currentTrack && (
                <span style={{ fontSize: '0.78rem', color: '#6B5440', fontWeight: 700 }}>
                  {isPlaying ? 'Now Playing:' : 'Cued:'} {currentTrack.title} —{' '}
                  {currentTrack.artist_name}
                </span>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                gap: '8px',
                overflowX: 'auto',
                paddingBottom: '4px',
              }}
            >
              {tracks.map((track) => {
                const active = currentTrack?.id === track.id
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => playTrackById(track.id)}
                    className="paper-button"
                    style={{
                      padding: '6px 10px',
                      borderRadius: '12px',
                      flexShrink: 0,
                      textAlign: 'left',
                      background: active ? '#3A8F85' : '#F9F0E3',
                      color: active ? '#FDF8F0' : '#3A2A1A',
                      borderColor: active ? '#2C6E68' : '#D4BC9C',
                      boxShadow: active ? '0 2px 0 #2C6E68' : 'none',
                    }}
                  >
                    <CoverArt
                      src={track.cover_url}
                      alt={track.title}
                      size={28}
                      radius={7}
                      fallbackEmoji="🎵"
                    />
                    <div style={{ lineHeight: 1.2 }}>
                      <div style={{ fontSize: '0.76rem', fontWeight: 700 }}>{track.title}</div>
                      <div style={{ fontSize: '0.68rem', opacity: 0.85 }}>{track.artist_name}</div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* SQL Migration Notice if schema has not been applied yet */}
        {festState.setupRequired && (
          <div
            className="paper-card"
            style={{
              padding: '20px 22px',
              marginBottom: '20px',
              background: '#FDF3D7',
              borderColor: '#D4956A',
            }}
          >
            <h2 style={{ margin: '0 0 8px', fontSize: '1.08rem', color: '#8C5319' }}>
              Supabase Radio &amp; Fest Tables Needed
            </h2>
            <p style={{ margin: '0 0 8px', fontSize: '0.86rem', color: '#6B5440', lineHeight: 1.5 }}>
              The Radio &amp; Weekly Fest tables (<code>fest_weeks</code>,{' '}
              <code>fest_submissions</code>, <code>fest_votes</code>) and{' '}
              <code>fest-media</code> storage bucket have not been created in Supabase yet.
            </p>
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#3A2A1A' }}>
              Run <code>supabase/migrations/001_indie_radio_fest.sql</code> once in your Supabase
              Dashboard → SQL Editor, then refresh this page.
            </p>
          </div>
        )}

        {festState.errorMessage && (
          <div
            className="paper-card"
            style={{
              padding: '14px 18px',
              marginBottom: '18px',
              color: '#C4654A',
              fontWeight: 700,
            }}
          >
            {festState.errorMessage}
          </div>
        )}

        {/* Main Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            borderBottom: '2px solid #E8D5B8',
            marginBottom: '20px',
            gap: '6px',
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            onClick={() => setTab('billboard')}
            className={`tab-btn ${tab === 'billboard' ? 'active' : ''}`}
          >
            🏆 Weekly Billboard &amp; Voting
          </button>
          <button
            type="button"
            onClick={() => setTab('submit')}
            className={`tab-btn ${tab === 'submit' ? 'active' : ''}`}
          >
            ✨ Submit Entry (Free)
          </button>
          <button
            type="button"
            onClick={() => setTab('hof')}
            className={`tab-btn ${tab === 'hof' ? 'active' : ''}`}
          >
            🏅 Hall of Fame
          </button>
          {isModerator && (
            <button
              type="button"
              onClick={() => setTab('moderate')}
              className={`tab-btn ${tab === 'moderate' ? 'active' : ''}`}
            >
              🛡️ Review Queue (
              {festState.moderationQueue.filter((s) => s.status === 'pending').length})
            </button>
          )}
        </div>

        {loading ? (
          <div className="paper-card" style={{ padding: '40px', textAlign: 'center', color: '#6B5440' }}>
            Loading Bottle Radio &amp; Weekly Indie Fest…
          </div>
        ) : (
          <>
            {tab === 'billboard' && (
              <BillboardSection
                week={festState.week}
                category={category}
                onChangeCategory={setCategory}
                musicEntries={festState.approvedMusic}
                videoEntries={festState.approvedVideo}
                myVotes={festState.myVotes}
                userId={user?.id ?? null}
                votingId={votingId}
                voteStatus={voteStatus}
                onVote={handleVote}
              />
            )}

            {tab === 'submit' && (
              <SubmitEntryPanel
                week={festState.week}
                userId={user?.id ?? null}
                approvedMusicCount={festState.approvedMusic.length}
                approvedVideoCount={festState.approvedVideo.length}
                mySubmissions={festState.mySubmissions}
                onSubmitted={loadFest}
              />
            )}

            {tab === 'hof' && <HallOfFameSection winners={festState.winners} />}

            {tab === 'moderate' && isModerator && user && (
              <ModeratorQueuePanel
                key={festState.week?.id ?? 'no-week'}
                moderatorId={user.id}
                week={festState.week}
                submissions={festState.moderationQueue}
                approvedMusicCount={festState.approvedMusic.length}
                approvedVideoCount={festState.approvedVideo.length}
                onReviewed={loadFest}
              />
            )}
          </>
        )}
        </main>

        <SiteFooter />
      </div>
    </div>
  )
}
