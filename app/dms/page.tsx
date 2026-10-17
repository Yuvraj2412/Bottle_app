'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabaseClient'
import NavBar from '../components/NavBar'

type DmMessage = {
  id: string
  bottle_id: string
  sender_id: string
  recipient_id: string
  body: string
  created_at: string
  bottles?: { tag: string; region_type: string; region_value: string }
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

export default function InboxPage() {
  const [user, setUser] = useState<User | null>(null)
  const [box, setBox] = useState<'received' | 'sent'>('received')
  const [messages, setMessages] = useState<DmMessage[]>([])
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

  const fetchMessages = useCallback(async (which: 'received' | 'sent') => {
    setLoading(true)
    setError('')

    const { data, error } = await supabase.functions.invoke(`list-dms?box=${which}`, {
      method: 'GET',
    })

    if (error) {
      setError(await getErrorMessage(error, 'Could not load messages.'))
      setMessages([])
    } else if (data?.error) {
      setError(data.error)
      setMessages([])
    } else {
      setMessages(data.messages || [])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    if (!user) return

    const loadMessages = () => {
      void fetchMessages(box)
    }

    queueMicrotask(loadMessages)
  }, [user, box, fetchMessages])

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
            You need to be logged in to see your messages.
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
            💬 Messages
          </h1>
          <p style={{
            margin: 0,
            color: '#6B5440',
            fontSize: '0.9rem',
            fontFamily: '"Nunito", sans-serif',
            fontWeight: 600,
          }}>
            Replies to and from the bottles you&apos;ve found
          </p>
        </div>

        {/* Tabs */}
        <div className="animate-fade-up" style={{
          display: 'flex',
          gap: '8px',
          width: '100%',
          maxWidth: '560px',
          animationDelay: '0.05s',
        }}>
          <button
            onClick={() => setBox('received')}
            className="paper-button"
            style={{
              flex: 1,
              justifyContent: 'center',
              ...(box === 'received' ? {
                background: '#3A8F85',
                color: '#FDF8F0',
                borderColor: '#2C6E68',
                boxShadow: '0 2px 0 #2C6E68',
              } : {}),
            }}
          >
            📥 Received
          </button>
          <button
            onClick={() => setBox('sent')}
            className="paper-button"
            style={{
              flex: 1,
              justifyContent: 'center',
              ...(box === 'sent' ? {
                background: '#3A8F85',
                color: '#FDF8F0',
                borderColor: '#2C6E68',
                boxShadow: '0 2px 0 #2C6E68',
              } : {}),
            }}
          >
            📤 Sent
          </button>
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
        {!loading && !error && messages.length === 0 && (
          <div className="paper-card animate-fade-up" style={{
            padding: '40px',
            maxWidth: '560px',
            width: '100%',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '20px' }}>
              {box === 'received' ? '📭' : '✉️'}
            </div>
            <p style={{
              margin: 0,
              color: '#6B5440',
              fontSize: '0.9rem',
              fontFamily: '"Nunito", sans-serif',
              fontWeight: 600,
            }}>
              {box === 'received'
                ? 'No replies yet. Throw more bottles with DMs enabled!'
                : "You haven't sent any replies yet."}
            </p>
          </div>
        )}

        {/* Messages */}
        <div className="stagger" style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          width: '100%',
          maxWidth: '560px',
        }}>
          {messages.map((m) => (
            <div
              key={m.id}
              className="paper-card"
              style={{ padding: '24px' }}
            >
              {/* Header row */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '14px',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="tag-badge">
                    {m.bottles?.tag ?? 'unknown'}
                  </span>
                  {m.bottles?.region_type !== 'global' && (
                    <span style={{ color: '#8B7560', fontSize: '0.78rem', fontWeight: 500 }}>
                      {m.bottles?.region_value}
                    </span>
                  )}
                </div>
                <span style={{ color: '#8B7560', fontSize: '0.78rem', fontWeight: 500 }}>
                  {new Date(m.created_at).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>

              {/* Message body */}
              <p style={{
                margin: 0,
                fontSize: '0.95rem',
                lineHeight: '1.8',
                whiteSpace: 'pre-wrap',
                color: '#3A2A1A',
                fontWeight: 500,
              }}>
                {m.body}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}