'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import { supabase, getSupabaseErrorMessage } from '../../lib/supabaseClient'
import NavBar from '../components/NavBar'
import SiteFooter from '../components/SiteFooter'
import HarborBackdrop from '../components/HarborBackdrop'
import CustomWatermark from '../components/CustomWatermark'

type MyBottle = {
  id: string
  content: string
  tag: string
  region_type: string
  region_value: string
  dm_enabled: boolean
  status: string
  created_at: string
  reactions: Record<string, number>
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, { bg: string; border: string; color: string }> = {
    active: {
      bg: 'rgba(62, 117, 69, 0.1)',
      border: 'rgba(62, 117, 69, 0.3)',
      color: '#3E7545',
    },
    removed: {
      bg: 'rgba(196, 101, 74, 0.1)',
      border: 'rgba(196, 101, 74, 0.3)',
      color: '#C4654A',
    },
  }

  const s = styles[status] || {
    bg: 'rgba(107, 84, 64, 0.08)',
    border: 'rgba(107, 84, 64, 0.2)',
    color: '#6B5440',
  }

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '3px 10px',
      fontSize: '0.7rem',
      fontFamily: 'var(--font-heading), Georgia, serif',
      fontWeight: 600,
      textTransform: 'capitalize',
      background: s.bg,
      border: `2px solid ${s.border}`,
      borderRadius: '12px',
      color: s.color,
    }}>
      {status}
    </span>
  )
}

export default function MyBottlesPage() {
  const [user, setUser] = useState<User | null>(null)
  const [bottles, setBottles] = useState<MyBottle[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [modCheck, setModCheck] = useState<{ userId: string; isMod: boolean } | null>(null)
  const isModerator = !!user && modCheck?.userId === user.id && modCheck.isMod

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  async function handleLogout() {
    await supabase.auth.signOut()
    setUser(null)
    setModCheck(null)
  }

  useEffect(() => {
    if (!user) return
    let active = true
    supabase
      .from('profiles')
      .select('is_moderator')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (active) setModCheck({ userId: user.id, isMod: !!data?.is_moderator })
      })
    return () => {
      active = false
    }
  }, [user])

  const fetchMyBottles = useCallback(async () => {
    setLoading(true)
    setError('')

    const { data, error } = await supabase.functions.invoke('list-my-bottles', {
      method: 'GET',
    })

    if (error) {
      setError(await getSupabaseErrorMessage(error, 'Could not load your bottles.'))
      setBottles([])
    } else if (data?.error) {
      setError(data.error)
      setBottles([])
    } else {
      setBottles(data?.bottles || [])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    if (!user) return

    const timeoutId = window.setTimeout(() => {
      void fetchMyBottles()
    }, 0)

    return () => window.clearTimeout(timeoutId)
  }, [user, fetchMyBottles])

  if (!user) {
    return (
      <div className="harbor-page" style={{ alignItems: 'center', justifyContent: 'center', padding: '24px', textAlign: 'center' }}>
        <HarborBackdrop />
        <div className="paper-card animate-fade-up" style={{ position: 'relative', zIndex: 1, padding: '40px' }}>
          <p style={{ margin: '0 0 16px', color: '#594738', fontFamily: 'var(--font-heading), Georgia, serif', fontWeight: 600 }}>
            You need to be logged in to see your bottles.
          </p>
          <Link href="/login" className="btn btn-primary" style={{ textDecoration: 'none' }}>
            Log in →
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="harbor-page">
      <HarborBackdrop />
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', flex: 1 }}>
        <NavBar userEmail={user.email} onLogout={handleLogout} isModerator={isModerator} />

        <main style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '36px 20px 56px',
          gap: '24px',
        }}>
          {/* Header + Voyager Archive Metrics */}
          <div className="animate-fade-up" style={{ textAlign: 'center', width: '100%', maxWidth: '580px' }}>
            <h1 className="harbor-title" style={{
              fontSize: '2.15rem',
              margin: '0 0 6px',
              fontFamily: 'var(--font-heading), Georgia, serif',
              fontWeight: 700,
            }}>
              Your Bottles
            </h1>
            <p className="harbor-subtitle" style={{
              margin: '0 0 18px',
              fontSize: '0.92rem',
              fontWeight: 500,
            }}>
              Letters you have sealed and cast into open waters
            </p>

            {bottles.length > 0 && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                  gap: '10px',
                }}
              >
                {[
                  { label: 'Bottles Cast', val: bottles.length },
                  {
                    label: 'Active Adrift',
                    val: bottles.filter((b) => b.status === 'active').length,
                  },
                  {
                    label: 'Reactions',
                    val: bottles.reduce(
                      (sum, b) =>
                        sum +
                        Object.values(b.reactions ?? {}).reduce(
                          (a, n) => a + (typeof n === 'number' ? n : 0),
                          0
                        ),
                      0
                    ),
                  },
                  {
                    label: 'DMs Open',
                    val: bottles.filter((b) => b.dm_enabled).length,
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '10px',
                      background: 'rgba(11, 22, 34, 0.72)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(246, 239, 228, 0.16)',
                      color: '#FBF8F3',
                    }}
                  >
                    <div style={{ fontFamily: 'var(--font-heading), Georgia, serif', fontSize: '1.35rem', fontWeight: 700, color: '#9FD9D3' }}>
                      {stat.val}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'rgba(235, 227, 215, 0.75)', letterSpacing: '0.04em' }}>
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        {/* Loading */}
        {loading && (
          <div className="animate-fade-up" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#6B5440',
            fontFamily: 'var(--font-heading), Georgia, serif',
            fontWeight: 600,
            fontSize: '0.9rem',
          }}>
            <span className="animate-bob" style={{ display: 'inline-block' }}>🍾</span>
            Loading…
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="paper-card animate-fade-up" style={{
            padding: '20px 28px',
            maxWidth: '560px',
            width: '100%',
            textAlign: 'center',
            color: '#C4654A',
            fontSize: '0.88rem',
            fontWeight: 600,
            borderColor: 'rgba(196, 101, 74, 0.3)',
          }}>
            {error}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && bottles.length === 0 && (
          <div className="paper-card animate-fade-up" style={{
            padding: '40px',
            maxWidth: '560px',
            width: '100%',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '20px' }}>🌊</div>
            <p style={{
              margin: '0 0 24px',
              color: '#6B5440',
              fontSize: '0.9rem',
              fontFamily: 'var(--font-body), sans-serif',
              fontWeight: 600,
            }}>
              You haven&apos;t thrown any bottles yet.
            </p>
            <Link href="/" className="btn btn-primary" style={{ textDecoration: 'none' }}>
              Go to the sea →
            </Link>
          </div>
        )}

        {/* Bottles list */}
        <div className="stagger" style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          width: '100%',
          maxWidth: '560px',
        }}>
          {bottles.map((b) => {
            const reactionMeta: Array<{ key: string; emoji: string }> = [
              { key: 'happy', emoji: '🙂' },
              { key: 'sad', emoji: '😢' },
              { key: 'amazed', emoji: '😲' },
              { key: 'love', emoji: '❤️' },
              { key: 'laugh', emoji: '😂' },
              { key: 'hug', emoji: '🫂' },
              { key: 'grateful', emoji: '🙏' },
            ]
            const totalReactions = Object.values(b.reactions ?? {}).reduce(
              (acc, val) => acc + (typeof val === 'number' ? val : 0),
              0
            )
            return (
              <div
                key={b.id}
                className="parchment-sheet"
                style={{ padding: '24px', position: 'relative' }}
              >
                <CustomWatermark placement="sheet" />
                {/* Header row */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '14px',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="tag-badge">{b.tag}</span>
                    <StatusBadge status={b.status} />
                  </div>
                  <span style={{ fontSize: '0.78rem', color: '#8B7560', fontWeight: 500 }}>
                    {b.region_type !== 'global' ? `${b.region_value} · ` : ''}
                    {new Date(b.created_at).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>

                {/* Content */}
                <p style={{
                  margin: '0 0 20px',
                  fontSize: '0.95rem',
                  lineHeight: '1.8',
                  whiteSpace: 'pre-wrap',
                  color: '#3A2A1A',
                  fontWeight: 500,
                }}>
                  {b.content}
                </p>

                {/* Reactions + DM indicator */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}>
                  <div style={{
                    display: 'flex',
                    gap: '12px',
                    flexWrap: 'wrap',
                    fontSize: '0.88rem',
                    color: totalReactions > 0 ? '#251B14' : '#8B7560',
                    fontWeight: 600,
                  }}>
                    {reactionMeta.map((rm) => {
                      const count = (b.reactions as Record<string, number | undefined>)[rm.key] ?? 0
                      if (count === 0 && !['happy', 'sad', 'amazed'].includes(rm.key)) return null
                      return (
                        <span key={rm.key}>
                          {rm.emoji} {count}
                        </span>
                      )
                    })}
                  </div>
                  {b.dm_enabled && (
                    <span style={{
                      fontSize: '0.78rem',
                      color: '#3E7545',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontFamily: 'var(--font-heading), Georgia, serif',
                    }}>
                      ✉️ DMs open
                    </span>
                  )}
                </div>
              </div>
            )
          })}
          </div>
        </main>
        <SiteFooter />
      </div>
    </div>
  )
}