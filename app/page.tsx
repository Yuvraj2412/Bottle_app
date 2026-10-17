'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabaseClient'
import IslandScene from './components/IslandScene'

// Supabase treats any non-2xx function response as a generic error and hides
// the real message unless we manually pull it out of the response body.
async function getErrorMessage(error: unknown, fallback: string): Promise<string> {
  try {
    const err = error as { context?: Response }
    if (err?.context && typeof err.context.json === 'function') {
      const body = await err.context.json()
      if (body?.error) return body.error
    }
  } catch {
    // fall through to fallback
  }
  return fallback
}

type Bottle = {
  id: string
  author_id: string
  content: string
  tag: string
  region_type: string
  region_value: string
  dm_enabled: boolean
  created_at: string
}

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null)

  // region picker
  const [regionType, setRegionType] = useState('global')
  const [regionValue, setRegionValue] = useState('global')
  const [tagFilter, setTagFilter] = useState('')

  // catching
  const [currentBottle, setCurrentBottle] = useState<Bottle | null>(null)
  const [catchMessage, setCatchMessage] = useState('')
  const [catchLoading, setCatchLoading] = useState(false)

  // reacting / dm
  const [reaction, setReaction] = useState<string | null>(null)
  const [dmMessage, setDmMessage] = useState('')
  const [dmStatus, setDmStatus] = useState('')

  // block / report
  const [reportReason, setReportReason] = useState('')
  const [reportStatus, setReportStatus] = useState('')
  const [blockStatus, setBlockStatus] = useState('')

  // posting
  const [postContent, setPostContent] = useState('')
  const [postTag, setPostTag] = useState('story')
  const [postRegionType, setPostRegionType] = useState('global')
  const [postRegionValue, setPostRegionValue] = useState('global')
  const [postDmEnabled, setPostDmEnabled] = useState(false)
  const [postStatus, setPostStatus] = useState('')
  const [postLoading, setPostLoading] = useState(false)

  // age verification (required for the locality tier specifically)
  const [needsAgeVerification, setNeedsAgeVerification] = useState(false)
  const [ageVerifyStatus, setAgeVerifyStatus] = useState('')

  // moderator check (for nav link)
  const [isModerator, setIsModerator] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })
  }, [])

  useEffect(() => {
    if (!user) return
    supabase
      .from('profiles')
      .select('is_moderator')
      .eq('id', user.id)
      .single()
      .then(({ data }) => setIsModerator(!!data?.is_moderator))
  }, [user])

  async function handleLogout() {
    await supabase.auth.signOut()
    setUser(null)
  }

  async function handleVerifyAge() {
    if (!user) return
    setAgeVerifyStatus('Confirming...')
    const { error } = await supabase
      .from('profiles')
      .update({ age_verified: true })
      .eq('id', user.id)

    if (error) {
      setAgeVerifyStatus('Could not verify — try again.')
    } else {
      setAgeVerifyStatus('Confirmed! Try again now.')
      setNeedsAgeVerification(false)
    }
  }

  async function handleCatch() {
    setCatchLoading(true)
    setCatchMessage('')
    setCurrentBottle(null)
    setReaction(null)
    setDmMessage('')
    setDmStatus('')
    setReportReason('')
    setReportStatus('')
    setBlockStatus('')

    const { data, error } = await supabase.functions.invoke('catch-bottle', {
      body: {
        region_type: regionType,
        region_value: regionValue,
        ...(tagFilter ? { tag: tagFilter } : {}),
      },
    })

    if (error) {
      const msg = await getErrorMessage(error, 'Something went wrong catching a bottle.')
      setCatchMessage(msg)
      if (msg.toLowerCase().includes('18+')) setNeedsAgeVerification(true)
    } else if (data.error) {
      setCatchMessage(data.error)
      if (data.requires_age_verification) setNeedsAgeVerification(true)
    } else if (!data.bottle) {
      setCatchMessage(data.message || 'No bottles here yet — try another region.')
    } else {
      setCurrentBottle(data.bottle)
    }

    setCatchLoading(false)
  }

  async function handleReact(type: string) {
    if (!currentBottle) return
    const { error } = await supabase.functions.invoke('react-to-bottle', {
      body: { bottle_id: currentBottle.id, reaction_type: type },
    })
    if (!error) setReaction(type)
  }

  async function handleSendDm() {
    if (!currentBottle) return
    setDmStatus('Sending...')
    const { data, error } = await supabase.functions.invoke('send-dm', {
      body: { bottle_id: currentBottle.id, message: dmMessage },
    })
    if (error) {
      setDmStatus(await getErrorMessage(error, 'Could not send.'))
    } else if (data.error) {
      setDmStatus(data.error)
    } else {
      setDmStatus('Sent!')
      setDmMessage('')
    }
  }

  async function handleReport() {
    if (!currentBottle || !user) return
    setReportStatus('Sending...')

    const { error } = await supabase.from('reports').insert({
      target_type: 'bottle',
      target_id: currentBottle.id,
      reporter_id: user.id,
      reason: reportReason.trim() || null,
    })

    if (error) {
      setReportStatus('Could not submit report.')
    } else {
      setReportStatus('Reported. A moderator will take a look.')
      setReportReason('')
    }
  }

  async function handleBlock() {
    if (!currentBottle || !user) return
    setBlockStatus('Blocking...')

    const { error } = await supabase.from('blocked_users').insert({
      blocker_id: user.id,
      blocked_id: currentBottle.author_id,
    })

    if (error) {
      setBlockStatus('Could not block this person.')
    } else {
      setBlockStatus('Blocked. You will not see their bottles anymore.')
      setCurrentBottle(null)
    }
  }

  async function handlePost() {
    setPostLoading(true)
    setPostStatus('')

    const { data, error } = await supabase.functions.invoke('post-bottle', {
      body: {
        content: postContent,
        tag: postTag,
        region_type: postRegionType,
        region_value: postRegionValue,
        dm_enabled: postDmEnabled,
      },
    })

    if (error) {
      const msg = await getErrorMessage(error, 'Something went wrong.')
      setPostStatus(msg)
      if (msg.toLowerCase().includes('18+')) setNeedsAgeVerification(true)
    } else if (data.error) {
      setPostStatus(data.error)
      if (data.requires_age_verification) setNeedsAgeVerification(true)
    } else {
      setPostStatus('Bottle sent out to sea!')
      setPostContent('')
    }

    setPostLoading(false)
  }

  function handleReset() {
    setCurrentBottle(null)
    setCatchMessage('')
    setReaction(null)
    setDmMessage('')
    setDmStatus('')
    setReportReason('')
    setReportStatus('')
    setBlockStatus('')
  }

  // ── Not logged in — show landing page ──
  if (!user) {
    return (
      <div style={{
        position: 'relative',
        width: '100%',
        height: '100dvh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '24px',
        background: 'linear-gradient(180deg, #87CEEB 0%, #B8D8E8 40%, #E8F1F8 100%)',
      }}>
        {/* Decorative paper hills in background */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '35%',
          background: 'linear-gradient(180deg, #3A8F85 0%, #2C6E68 100%)',
          borderRadius: '50% 50% 0 0 / 20% 20% 0 0',
        }} />
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: '-10%',
          right: '-10%',
          height: '25%',
          background: '#1A4A46',
          borderRadius: '50% 50% 0 0 / 30% 30% 0 0',
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="animate-fade-up" style={{ marginBottom: '16px', fontSize: '3.5rem' }}>🍾</div>
          <h1 className="animate-fade-up" style={{
            fontSize: '2.5rem',
            margin: '0 0 12px',
            color: '#3E7545',
            fontFamily: '"Fredoka", sans-serif',
            fontWeight: 700,
            textShadow: '2px 3px 0px rgba(58, 42, 26, 0.15)',
          }}>
            Bottle
          </h1>
          <p className="animate-fade-up" style={{
            color: '#3A2A1A',
            fontSize: '1rem',
            margin: '0 0 36px',
            fontFamily: '"Nunito", sans-serif',
            fontWeight: 600,
            opacity: 0.7,
            animationDelay: '0.1s'
          }}>
            catch a story, set it free
          </p>
          <div className="animate-fade-up" style={{ animationDelay: '0.2s' }}>
            <Link
              href="/login"
              className="btn btn-primary"
              style={{ textDecoration: 'none', fontSize: '1.05rem', padding: '16px 40px' }}
            >
              🌊 Enter the sea →
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // ── Main app — Island Scene ──
  return (
    <IslandScene
      onCatch={handleCatch}
      currentBottle={currentBottle}
      catchMessage={catchMessage}
      catchLoading={catchLoading}
      regionType={regionType}
      setRegionType={setRegionType}
      regionValue={regionValue}
      setRegionValue={setRegionValue}
      tagFilter={tagFilter}
      setTagFilter={setTagFilter}
      reaction={reaction}
      onReact={handleReact}
      dmMessage={dmMessage}
      setDmMessage={setDmMessage}
      onSendDm={handleSendDm}
      dmStatus={dmStatus}
      onBlock={handleBlock}
      blockStatus={blockStatus}
      reportReason={reportReason}
      setReportReason={setReportReason}
      onReport={handleReport}
      reportStatus={reportStatus}
      postContent={postContent}
      setPostContent={setPostContent}
      postTag={postTag}
      setPostTag={setPostTag}
      postRegionType={postRegionType}
      setPostRegionType={setPostRegionType}
      postRegionValue={postRegionValue}
      setPostRegionValue={setPostRegionValue}
      postDmEnabled={postDmEnabled}
      setPostDmEnabled={setPostDmEnabled}
      onPost={handlePost}
      postLoading={postLoading}
      postStatus={postStatus}
      needsAgeVerification={needsAgeVerification}
      onVerifyAge={handleVerifyAge}
      ageVerifyStatus={ageVerifyStatus}
      onReset={handleReset}
      isModerator={isModerator}
      onLogout={handleLogout}
    />
  )
}