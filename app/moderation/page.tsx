'use client'

import { useState, useEffect, useCallback } from 'react'
import type { User } from '@supabase/supabase-js'
import Link from 'next/link'
import { supabase } from '../../lib/supabaseClient'
import NavBar from '../components/NavBar'

type Report = {
  id: string
  target_type: string
  target_id: string
  reporter_id: string
  reason: string | null
  status: string
  created_at: string
  bottle_preview: {
    id: string
    content: string
    tag: string
    author_id: string
    status: string
  } | null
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

export default function ModerationPage() {
  const [user, setUser] = useState<User | null>(null)
  const [isModerator, setIsModerator] = useState<boolean | null>(null)
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [actionStatus, setActionStatus] = useState<Record<string, string>>({})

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

  const fetchReports = useCallback(async () => {
    setLoading(true)
    setError('')

    const { data, error } = await supabase.functions.invoke('list-reports?status=pending', {
      method: 'GET',
    })

    if (error) {
      setError(await getErrorMessage(error, 'Could not load reports.'))
      setReports([])
    } else if (data?.error) {
      setError(data.error)
      setReports([])
    } else {
      setReports(data.reports || [])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    if (isModerator) {
      Promise.resolve().then(() => fetchReports())
    }
  }, [isModerator, fetchReports])

  async function handleResolve(reportId: string, action: string, removeBottle: boolean) {
    setActionStatus((prev) => ({ ...prev, [reportId]: 'Working...' }))

    const { data, error } = await supabase.functions.invoke('resolve-report', {
      body: { report_id: reportId, action, remove_bottle: removeBottle },
    })

    if (error) {
      const msg = await getErrorMessage(error, 'Could not resolve.')
      setActionStatus((prev) => ({ ...prev, [reportId]: msg }))
    } else if (data?.error) {
      setActionStatus((prev) => ({ ...prev, [reportId]: data.error }))
    } else {
      // Report resolved — remove it from the pending list
      setReports((prev) => prev.filter((r) => r.id !== reportId))
    }
  }

  async function handleResolveWithBan(reportId: string) {
    setActionStatus((prev) => ({ ...prev, [reportId]: 'Working...' }))

    const { data, error } = await supabase.functions.invoke('resolve-report', {
      body: { report_id: reportId, action: 'actioned', remove_bottle: true, ban_author: true },
    })

    if (error) {
      const msg = await getErrorMessage(error, 'Could not resolve.')
      setActionStatus((prev) => ({ ...prev, [reportId]: msg }))
    } else if (data?.error) {
      setActionStatus((prev) => ({ ...prev, [reportId]: data.error }))
    } else {
      setReports((prev) => prev.filter((r) => r.id !== reportId))
    }
  }

  // ── Not logged in ──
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
            You need to be logged in.
          </p>
          <Link href="/login" className="btn btn-primary" style={{ textDecoration: 'none' }}>
            Log in →
          </Link>
        </div>
      </div>
    )
  }

  // ── Checking access ──
  if (isModerator === null) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100dvh',
        padding: '24px',
        background: '#F9F0E3',
      }}>
        <div className="animate-fade-up" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          color: '#6B5440',
          fontFamily: '"Fredoka", sans-serif',
          fontWeight: 600,
          fontSize: '0.9rem',
        }}>
          <span className="animate-bob" style={{ display: 'inline-block' }}>🛡️</span>
          Checking access…
        </div>
      </div>
    )
  }

  // ── Not a mod ──
  if (!isModerator) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100dvh',
        padding: '24px',
        textAlign: 'center',
        background: '#F9F0E3',
      }}>
        <div className="paper-card animate-fade-up" style={{ padding: '40px' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '20px' }}>🔒</div>
          <p style={{
            margin: '0 0 24px',
            color: '#6B5440',
            fontSize: '0.9rem',
            fontFamily: '"Nunito", sans-serif',
            fontWeight: 600,
          }}>
            This page is for moderators only.
          </p>
          <Link href="/" className="btn btn-ghost" style={{ textDecoration: 'none' }}>
            ← Back to sea
          </Link>
        </div>
      </div>
    )
  }

  // ── Mod dashboard ──
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh', background: '#F9F0E3' }}>
      <NavBar userEmail={user.email} onLogout={handleLogout} isModerator />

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
            🛡️ Moderation Queue
          </h1>
          <p style={{
            margin: 0,
            color: '#6B5440',
            fontSize: '0.9rem',
            fontFamily: '"Nunito", sans-serif',
            fontWeight: 600,
          }}>
            {reports.length > 0
              ? `${reports.length} pending report${reports.length === 1 ? '' : 's'}`
              : 'Review reported bottles'}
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
            <span className="animate-bob" style={{ display: 'inline-block' }}>🛡️</span>
            Loading reports…
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="paper-card animate-fade-up" style={{
            padding: '20px 28px',
            maxWidth: '640px',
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

        {/* All clear */}
        {!loading && !error && reports.length === 0 && (
          <div className="paper-card animate-fade-up" style={{
            padding: '40px',
            maxWidth: '640px',
            width: '100%',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '20px' }}>✅</div>
            <p style={{
              margin: 0,
              color: '#3E7545',
              fontSize: '1rem',
              fontFamily: '"Fredoka", sans-serif',
              fontWeight: 600,
            }}>
              No pending reports. All clear!
            </p>
          </div>
        )}

        {/* Reports list */}
        <div className="stagger" style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          width: '100%',
          maxWidth: '640px',
        }}>
          {reports.map((r) => (
            <div
              key={r.id}
              className="paper-card"
              style={{
                padding: '24px',
                borderColor: 'rgba(196, 101, 74, 0.3)',
              }}
            >
              {/* Report header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '14px',
                flexWrap: 'wrap',
                gap: '8px',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '3px 10px',
                    fontSize: '0.7rem',
                    fontFamily: '"Fredoka", sans-serif',
                    fontWeight: 600,
                    background: 'rgba(196, 101, 74, 0.1)',
                    border: '2px solid rgba(196, 101, 74, 0.3)',
                    borderRadius: '12px',
                    color: '#C4654A',
                    textTransform: 'capitalize',
                  }}>
                    {r.target_type}
                  </span>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '3px 10px',
                    fontSize: '0.7rem',
                    fontFamily: '"Fredoka", sans-serif',
                    fontWeight: 600,
                    background: 'rgba(212, 149, 106, 0.15)',
                    border: '2px solid rgba(212, 149, 106, 0.3)',
                    borderRadius: '12px',
                    color: '#A67B52',
                  }}>
                    Pending
                  </span>
                </div>
                <span style={{ fontSize: '0.78rem', color: '#8B7560', fontWeight: 500 }}>
                  {new Date(r.created_at).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>

              {/* Reason */}
              {r.reason && (
                <div style={{
                  marginBottom: '14px',
                  padding: '12px 16px',
                  background: 'rgba(212, 149, 106, 0.08)',
                  border: '2px solid rgba(212, 149, 106, 0.2)',
                  borderRadius: '12px',
                  fontSize: '0.85rem',
                  color: '#6B5440',
                  fontWeight: 600,
                }}>
                  <span style={{ color: '#A67B52' }}>Reason: </span>{r.reason}
                </div>
              )}

              {/* Bottle preview */}
              {r.bottle_preview && (
                <div style={{
                  marginBottom: '20px',
                  padding: '16px',
                  background: '#F5E6D0',
                  border: '2px solid #E8D5B8',
                  borderRadius: '12px',
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '12px',
                  }}>
                    <span className="tag-badge">{r.bottle_preview.tag}</span>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '2px 8px',
                      fontSize: '0.68rem',
                      fontFamily: '"Fredoka", sans-serif',
                      fontWeight: 600,
                      background: r.bottle_preview.status === 'active'
                        ? 'rgba(62, 117, 69, 0.1)'
                        : 'rgba(196, 101, 74, 0.1)',
                      color: r.bottle_preview.status === 'active' ? '#3E7545' : '#C4654A',
                      border: `2px solid ${r.bottle_preview.status === 'active' ? 'rgba(62, 117, 69, 0.3)' : 'rgba(196, 101, 74, 0.3)'}`,
                      borderRadius: '10px',
                      textTransform: 'capitalize',
                    }}>
                      {r.bottle_preview.status}
                    </span>
                  </div>
                  <p style={{
                    margin: 0,
                    fontSize: '0.9rem',
                    lineHeight: '1.8',
                    whiteSpace: 'pre-wrap',
                    color: '#3A2A1A',
                  }}>
                    {r.bottle_preview.content}
                  </p>
                </div>
              )}

              {/* Action buttons */}
              <div style={{
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap',
              }}>
                <button
                  onClick={() => handleResolve(r.id, 'dismissed', false)}
                  className="paper-button"
                  style={{ fontSize: '0.75rem', padding: '7px 12px' }}
                >
                  ✓ Dismiss
                </button>
                <button
                  onClick={() => handleResolve(r.id, 'reviewed', false)}
                  className="paper-button"
                  style={{
                    fontSize: '0.75rem', padding: '7px 12px',
                    background: '#3A8F85', color: '#FDF8F0', borderColor: '#2C6E68', boxShadow: '0 2px 0 #2C6E68',
                  }}
                >
                  👁️ Reviewed
                </button>
                <button
                  onClick={() => handleResolve(r.id, 'actioned', true)}
                  className="paper-button"
                  style={{
                    fontSize: '0.75rem', padding: '7px 12px',
                    background: '#C4654A', color: '#FDF8F0', borderColor: '#A04838', boxShadow: '0 2px 0 #A04838',
                  }}
                >
                  🗑️ Remove
                </button>
                <button
                  onClick={() => handleResolveWithBan(r.id)}
                  className="paper-button"
                  style={{
                    fontSize: '0.75rem', padding: '7px 12px',
                    background: '#8B3030', color: '#FDF8F0', borderColor: '#6A2020', boxShadow: '0 2px 0 #6A2020',
                  }}
                >
                  ⛔ Remove & Ban
                </button>
              </div>

              {/* Action status */}
              {actionStatus[r.id] && (
                <p style={{
                  margin: '12px 0 0',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: actionStatus[r.id] === 'Working...' ? '#6B5440' : '#C4654A',
                }}>
                  {actionStatus[r.id]}
                </p>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}