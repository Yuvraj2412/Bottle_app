'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabaseClient'
import NavBar from '../components/NavBar'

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
      fontFamily: '"Fredoka", sans-serif',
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
  const [isModerator, setIsModerator] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })
  }, [])

  async function handleLogout() {
    await supabase.auth.signOut()
    setUser(null)
  }

  useEffect(() => {
    if (!user) return
    supabase
      .from('profiles')
      .select('is_moderator')
      .eq('id', user.id)
      .single()
      .then(({ data }) => setIsModerator(!!data?.is_moderator))
  }, [user])

  const fetchMyBottles = useCallback(async () => {
    setLoading(true)
    setError('')

    const { data, error } = await supabase.functions.invoke('list-my-bottles', {
      method: 'GET',
    })

    if (error) {
      setError(await getErrorMessage(error, 'Could not load your bottles.'))
      setBottles([])
    } else if (data?.error) {
      setError(data.error)
      setBottles([])
    } else {
      setBottles(data.bottles || [])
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
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100dvh',
        padding: '24px',
        textAlign: 'center',
        background: 'linear-gradient(180deg, #E8F1F8 0%, #F9F0E3 100%)',
      }}>
        <div className="paper-card animate-fade-up" style={{ padding: '40px' }}>
          <p style={{ margin: '0 0 16px', color: '#6B5440', fontFamily: '"Fredoka", sans-serif', fontWeight: 600 }}>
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
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh', background: '#F9F0E3' }}>
      <NavBar userEmail={user.email} onLogout={handleLogout} isModerator={isModerator} />

      <main style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '40px 20px 60px',
        gap: '24px',
      }}>
        {/* Header */}
        <div className="animate-fade-up" style={{ textAlign: 'center' }}>
          <h1 style={{
            fontSize: '1.8rem',
            margin: '0 0 8px',
            color: '#3E7545',
            fontFamily: '"Fredoka", sans-serif',
            fontWeight: 700,
          }}>
            🍾 Your Bottles
          </h1>
          <p style={{
            margin: 0,
            color: '#6B5440',
            fontSize: '0.9rem',
            fontFamily: '"Nunito", sans-serif',
            fontWeight: 600,
          }}>
            Everything you&apos;ve thrown into the sea
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="animate-fade-up" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#6B5440',
            fontFamily: '"Fredoka", sans-serif',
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
              fontFamily: '"Nunito", sans-serif',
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
            const totalReactions = (b.reactions.happy ?? 0) + (b.reactions.sad ?? 0) + (b.reactions.amazed ?? 0)
            return (
              <div
                key={b.id}
                className="paper-card"
                style={{ padding: '24px' }}
              >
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
                    gap: '14px',
                    fontSize: '0.85rem',
                    color: totalReactions > 0 ? '#3A2A1A' : '#8B7560',
                    fontWeight: 600,
                  }}>
                    <span title="Happy">🙂 {b.reactions.happy ?? 0}</span>
                    <span title="Sad">😢 {b.reactions.sad ?? 0}</span>
                    <span title="Amazed">😲 {b.reactions.amazed ?? 0}</span>
                  </div>
                  {b.dm_enabled && (
                    <span style={{
                      fontSize: '0.78rem',
                      color: '#3E7545',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontFamily: '"Fredoka", sans-serif',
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
    </div>
  )
}