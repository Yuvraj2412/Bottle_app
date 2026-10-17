'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabaseClient'
import type { User } from '@supabase/supabase-js'

export default function LoginPage() {
  const [mode, setMode] = useState('login') // 'login' or 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState<User | null>(null)

  // Check if someone's already logged in when the page loads
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })

    // Keep this in sync if login/logout happens
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) {
        setMessage(error.message)
      } else {
        setMessage('Check your email to confirm your account, then log in.')
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setMessage(error.message)
      } else {
        setMessage('Logged in!')
      }
    }

    setLoading(false)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    setMessage('Logged out.')
  }

  // If already logged in, just show that instead of the form
  if (user) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100dvh',
        padding: '24px',
        background: 'linear-gradient(180deg, #E8F1F8 0%, #F9F0E3 100%)',
      }}>
        <div className="paper-card animate-fade-up" style={{
          padding: '40px',
          textAlign: 'center',
          maxWidth: '400px',
          width: '100%',
        }}>
          <div style={{ marginBottom: '16px', fontSize: '2.5rem' }}>🍾</div>
          <p style={{
            fontFamily: '"Fredoka", sans-serif',
            fontWeight: 600,
            fontSize: '1rem',
            margin: '0 0 8px',
            color: '#6B5440',
          }}>
            Logged in as
          </p>
          <p style={{
            color: '#3E7545',
            fontSize: '0.9rem',
            margin: '0 0 32px',
            wordBreak: 'break-all',
            fontWeight: 700,
            fontFamily: '"Fredoka", sans-serif',
          }}>
            {user.email}
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link
              href="/"
              className="btn btn-primary"
              style={{ textDecoration: 'none' }}
            >
              🌊 Enter the sea →
            </Link>
            <button
              onClick={handleLogout}
              className="paper-button"
              style={{ background: '#C4654A', color: '#FDF8F0', borderColor: '#A04838' }}
            >
              Log out
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100dvh',
      padding: '24px',
      background: 'linear-gradient(180deg, #E8F1F8 0%, #F9F0E3 100%)',
    }}>
      <div className="paper-card animate-fade-up" style={{
        padding: '40px',
        width: '100%',
        maxWidth: '420px',
      }}>
        {/* Logo / branding */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>🍾</div>
          <h1 style={{
            fontFamily: '"Fredoka", sans-serif',
            fontSize: '2rem',
            fontWeight: 700,
            margin: '0 0 8px',
            color: '#3E7545',
          }}>
            Bottle
          </h1>
          <p style={{
            color: '#6B5440',
            fontSize: '0.85rem',
            margin: 0,
            fontFamily: '"Nunito", sans-serif',
            fontWeight: 600,
          }}>
            catch a story, set it free
          </p>
        </div>

        {/* Mode tabs */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '28px',
        }}>
          <button
            onClick={() => { setMode('login'); setMessage('') }}
            className="paper-button"
            style={{
              flex: 1,
              justifyContent: 'center',
              ...(mode === 'login' ? {
                background: '#3A8F85',
                color: '#FDF8F0',
                borderColor: '#2C6E68',
                boxShadow: '0 2px 0 #2C6E68',
              } : {}),
            }}
          >
            Log in
          </button>
          <button
            onClick={() => { setMode('signup'); setMessage('') }}
            className="paper-button"
            style={{
              flex: 1,
              justifyContent: 'center',
              ...(mode === 'signup' ? {
                background: '#3A8F85',
                color: '#FDF8F0',
                borderColor: '#2C6E68',
                boxShadow: '0 2px 0 #2C6E68',
              } : {}),
            }}
          >
            Sign up
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}>
          <div>
            <label style={{
              display: 'block',
              fontSize: '0.82rem',
              fontWeight: 600,
              color: '#6B5440',
              marginBottom: '8px',
              fontFamily: '"Fredoka", sans-serif',
            }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={{ width: '100%' }}
              required
            />
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '0.82rem',
              fontWeight: 600,
              color: '#6B5440',
              marginBottom: '8px',
              fontFamily: '"Fredoka", sans-serif',
            }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{ width: '100%' }}
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '8px', background: '#3E7545', borderColor: '#2D5A27' }}
          >
            {loading
              ? 'Please wait…'
              : mode === 'login'
                ? 'Log in →'
                : 'Create account →'}
          </button>
        </form>

        {/* Message */}
        {message && (
          <div className="animate-fade-up" style={{
            marginTop: '24px',
            padding: '14px 18px',
            background: message.includes('Check your email') || message.includes('Logged in') || message.includes('Log in')
              ? 'rgba(62, 117, 69, 0.08)'
              : 'rgba(196, 101, 74, 0.08)',
            border: '2px solid',
            borderColor: message.includes('Check your email') || message.includes('Logged in') || message.includes('Log in')
              ? 'rgba(62, 117, 69, 0.25)'
              : 'rgba(196, 101, 74, 0.25)',
            borderRadius: '12px',
            color: message.includes('Check your email') || message.includes('Logged in') || message.includes('Log in')
              ? '#3E7545'
              : '#C4654A',
            fontSize: '0.85rem',
            textAlign: 'center',
            fontFamily: '"Nunito", sans-serif',
            fontWeight: 600,
          }}>
            {message}
          </div>
        )}
      </div>
    </div>
  )
}