'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import { supabase, getSupabaseErrorMessage } from '../../lib/supabaseClient'
import NavBar from '../components/NavBar'
import SiteFooter from '../components/SiteFooter'
import HarborBackdrop from '../components/HarborBackdrop'
import CustomWatermark from '../components/CustomWatermark'

type DmMessage = {
  id: string
  bottle_id: string
  sender_id: string
  recipient_id: string
  body: string
  created_at: string
  bottles?: { tag: string; region_type: string; region_value: string }
}

export default function InboxPage() {
  const [user, setUser] = useState<User | null>(null)
  const [box, setBox] = useState<'received' | 'sent'>('received')
  const [messages, setMessages] = useState<DmMessage[]>([])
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

  const fetchMessages = useCallback(async (which: 'received' | 'sent') => {
    setLoading(true)
    setError('')

    const { data, error } = await supabase.functions.invoke(`list-dms?box=${which}`, {
      method: 'GET',
    })

    if (error) {
      setError(await getSupabaseErrorMessage(error, 'Could not load messages.'))
      setMessages([])
    } else if (data?.error) {
      setError(data.error)
      setMessages([])
    } else {
      setMessages(data?.messages || [])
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
      <div className="harbor-page" style={{ alignItems: 'center', justifyContent: 'center', padding: '24px', textAlign: 'center' }}>
        <HarborBackdrop />
        <div className="paper-card animate-fade-up" style={{ position: 'relative', zIndex: 1, padding: '40px' }}>
          <p style={{ margin: '0 0 16px', color: '#594738', fontFamily: 'var(--font-heading), Georgia, serif', fontWeight: 600 }}>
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
          {/* Header + Dispatch Ledger Strip */}
          <div className="animate-fade-up" style={{ textAlign: 'center', width: '100%', maxWidth: '560px' }}>
            <h1 className="harbor-title" style={{
              fontSize: '2.15rem',
              margin: '0 0 6px',
              fontFamily: 'var(--font-heading), Georgia, serif',
              fontWeight: 700,
            }}>
              Harbor Post · Messages
            </h1>
            <p className="harbor-subtitle" style={{
              margin: '0 0 14px',
              fontSize: '0.92rem',
              fontWeight: 500,
            }}>
              Anonymous replies washing ashore across the tide
            </p>
            {!loading && !error && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '6px 14px',
                  borderRadius: '999px',
                  background: 'rgba(11, 22, 34, 0.72)',
                  border: '1px solid rgba(246, 239, 228, 0.16)',
                  fontSize: '0.76rem',
                  color: '#9FD9D3',
                  fontWeight: 600,
                }}
              >
                <span>{box === 'received' ? '📥 Incoming Bottle Replies' : '📤 Sent Ocean Replies'}</span>
                <span style={{ opacity: 0.45 }}>•</span>
                <span>{messages.length} {messages.length === 1 ? 'letter' : 'letters'}</span>
              </div>
            )}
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
                  background: '#1D4F4B',
                  color: '#FBF8F3',
                  borderColor: '#102B2E',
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
                  background: '#1D4F4B',
                  color: '#FBF8F3',
                  borderColor: '#102B2E',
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
        {!loading && !error && messages.length === 0 && (
          <div className="parchment-sheet animate-fade-up" style={{
            position: 'relative',
            padding: '40px 28px',
            maxWidth: '560px',
            width: '100%',
            textAlign: 'center',
          }}>
            <CustomWatermark placement="sheet" />
            <div style={{ fontSize: '2.4rem', marginBottom: '14px' }}>
              {box === 'received' ? '📭' : '✉️'}
            </div>
            <p style={{
              margin: '0 0 18px',
              color: '#594738',
              fontSize: '0.92rem',
              fontFamily: 'var(--font-body), sans-serif',
              fontWeight: 600,
            }}>
              {box === 'received'
                ? 'No replies yet. Cast more bottles with anonymous DM replies enabled!'
                : "You haven't answered a drifting bottle yet."}
            </p>
            <Link href="/" className="btn btn-primary btn-sm" style={{ textDecoration: 'none' }}>
              Return to the Ocean →
            </Link>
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
              className="parchment-sheet"
              style={{ padding: '24px', position: 'relative' }}
            >
              <CustomWatermark placement="sheet" />
              {/* Header row */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '12px',
                gap: '8px',
                flexWrap: 'wrap',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span className="tag-badge">
                    {m.bottles?.tag ?? 'dispatch'}
                  </span>
                  <span style={{
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    color: '#2B706B',
                    padding: '2px 8px',
                    borderRadius: '6px',
                    background: 'rgba(43, 112, 107, 0.09)',
                    border: '1px solid rgba(43, 112, 107, 0.2)',
                  }}>
                    {box === 'received' ? '✉️ Reply to your bottle' : '🧭 Your note cast back'}
                  </span>
                  {m.bottles?.region_type && m.bottles?.region_type !== 'global' && (
                    <span style={{ color: '#7D6A59', fontSize: '0.76rem', fontWeight: 600 }}>
                      {m.bottles?.region_value}
                    </span>
                  )}
                </div>
                <span style={{ color: '#7D6A59', fontSize: '0.76rem', fontWeight: 600 }}>
                  {new Date(m.created_at).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>

              <div style={{ height: '1px', background: 'linear-gradient(90deg, rgba(181,148,106,0.45), transparent)', marginBottom: '12px' }} />

              {/* Message body */}
              <p style={{
                margin: 0,
                fontSize: '0.98rem',
                lineHeight: '1.8',
                whiteSpace: 'pre-wrap',
                color: '#251B14',
                fontWeight: 500,
              }}>
                {m.body}
              </p>
            </div>
          ))}
          </div>
        </main>
        <SiteFooter />
      </div>
    </div>
  )
}