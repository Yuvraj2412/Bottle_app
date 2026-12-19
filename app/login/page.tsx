'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabaseClient'
import { validateEmailAddress } from '../../lib/securityGuards'
import GoogleSignInButton from '../components/GoogleSignInButton'
import TurnstileWidget from '../components/TurnstileWidget'
import SiteFooter from '../components/SiteFooter'
import BottleLogo from '../components/BottleLogo'
import HarborBackdrop from '../components/HarborBackdrop'

type AuthMode = 'login' | 'signup' | 'forgot' | 'recovery'

function sanitizeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/'
  return raw
}

function LoginPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextPath = sanitizeNextPath(searchParams.get('next'))
  const isRecoveryParam = searchParams.get('recovery') === '1'

  const [mode, setMode] = useState<AuthMode>(isRecoveryParam ? 'recovery' : 'login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)
  const [showResend, setShowResend] = useState(false)
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setMode('recovery')
      }
      setUser(session?.user ?? null)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setIsSuccess(false)
    setShowResend(false)

    if (mode === 'signup') {
      const check = validateEmailAddress(email)
      if (!check.ok) {
        setIsSuccess(false)
        setMessage(check.error || 'Invalid email address.')
        setLoading(false)
        return
      }
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
          ...(captchaToken ? { captchaToken } : {}),
        },
      })
      if (error) {
        setIsSuccess(false)
        setMessage(error.message)
      } else if (data.session) {
        setIsSuccess(true)
        setMessage('Account created! Entering the sea…')
        router.replace(nextPath)
      } else {
        setIsSuccess(true)
        setShowResend(true)
        setMessage('Check your email inbox (or spam) to confirm your account, then log in.')
      }
    } else if (mode === 'forgot') {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/login?recovery=1`,
      })
      if (error) {
        setIsSuccess(false)
        setMessage(error.message)
      } else {
        setIsSuccess(true)
        setMessage('Password reset email sent! Open the link in your inbox to choose a new password.')
      }
    } else if (mode === 'recovery') {
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) {
        setIsSuccess(false)
        setMessage(error.message)
      } else {
        setIsSuccess(true)
        setMessage('Password updated! Entering the sea…')
        router.replace(nextPath)
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (error) {
        setIsSuccess(false)
        setMessage(error.message)
        if (/not confirmed/i.test(error.message)) {
          setShowResend(true)
        }
      } else {
        setIsSuccess(true)
        setMessage('Logged in! Entering the sea…')
        router.replace(nextPath)
      }
    }

    setLoading(false)
  }

  async function handleResendConfirmation() {
    if (!email.trim()) return
    setLoading(true)
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
      },
    })
    setLoading(false)
    if (error) {
      setIsSuccess(false)
      setMessage(error.message)
    } else {
      setIsSuccess(true)
      setMessage('Verification email re-sent! Check your inbox.')
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    setUser(null)
    setMode('login')
    setIsSuccess(true)
    setMessage('Logged out.')
  }

  if (user && mode !== 'recovery') {
    return (
      <div
        className="harbor-page"
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 24px 48px',
        }}
      >
        <HarborBackdrop />
        <div
          className="paper-card animate-fade-up"
          style={{
            position: 'relative',
            zIndex: 1,
            padding: '40px',
            textAlign: 'center',
            maxWidth: '420px',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '18px' }}>
            <BottleLogo variant="dark" size="md" showTagline />
          </div>
          <p
            style={{
              fontFamily: 'var(--font-heading), Georgia, serif',
              fontWeight: 600,
              fontSize: '1rem',
              margin: '0 0 8px',
              color: '#6B5440',
            }}
          >
            Signed in as
          </p>
          <p
            style={{
              color: '#3E7545',
              fontSize: '0.92rem',
              margin: '0 0 28px',
              wordBreak: 'break-all',
              fontWeight: 700,
              fontFamily: 'var(--font-heading), Georgia, serif',
            }}
          >
            {user.email}
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href={nextPath} className="btn btn-primary" style={{ textDecoration: 'none' }}>
              🌊 Enter the sea →
            </Link>
            <Link href="/radio" className="paper-button" style={{ textDecoration: 'none' }}>
              📻 Radio &amp; Fest
            </Link>
            <button
              type="button"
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
    <div
      className="harbor-page"
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 24px 32px',
      }}
    >
      <HarborBackdrop />
      <div
        className="paper-card animate-fade-up"
        style={{
          position: 'relative',
          zIndex: 1,
          padding: '36px 32px',
          width: '100%',
          maxWidth: '440px',
        }}
      >
        {/* Logo / branding */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '26px' }}>
          <BottleLogo variant="dark" size="lg" showTagline />
        </div>

        {/* Option 1: Google Sign-In */}
        {mode !== 'recovery' && (
          <>
            <GoogleSignInButton
              nextPath={nextPath}
              disabled={loading}
              onError={(msg) => {
                setIsSuccess(false)
                setMessage(msg)
              }}
            />

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                margin: '20px 0',
                color: '#8B7560',
                fontSize: '0.78rem',
                fontWeight: 700,
              }}
            >
              <div style={{ flex: 1, height: '1.5px', background: '#E8D5B8' }} />
              <span>or use Email</span>
              <div style={{ flex: 1, height: '1.5px', background: '#E8D5B8' }} />
            </div>
          </>
        )}

        {/* Option 2: Email Mode Tabs */}
        {mode !== 'recovery' && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '22px' }}>
            <button
              type="button"
              onClick={() => {
                setMode('login')
                setMessage('')
                setShowResend(false)
              }}
              className="paper-button"
              style={{
                flex: 1,
                justifyContent: 'center',
                padding: '8px 12px',
                ...(mode === 'login'
                  ? {
                      background: '#3A8F85',
                      color: '#FDF8F0',
                      borderColor: '#2C6E68',
                      boxShadow: '0 2px 0 #2C6E68',
                    }
                  : {}),
              }}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup')
                setMessage('')
                setShowResend(false)
              }}
              className="paper-button"
              style={{
                flex: 1,
                justifyContent: 'center',
                padding: '8px 12px',
                ...(mode === 'signup'
                  ? {
                      background: '#3A8F85',
                      color: '#FDF8F0',
                      borderColor: '#2C6E68',
                      boxShadow: '0 2px 0 #2C6E68',
                    }
                  : {}),
              }}
            >
              Sign up
            </button>
          </div>
        )}

        {/* Email / Forgot / Recovery Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {mode !== 'recovery' && (
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: '#6B5440',
                  marginBottom: '6px',
                  fontFamily: 'var(--font-heading), Georgia, serif',
                }}
              >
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
          )}

          {(mode === 'login' || mode === 'signup') && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: '#6B5440',
                    fontFamily: 'var(--font-heading), Georgia, serif',
                  }}
                >
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot')
                      setMessage('')
                      setShowResend(false)
                    }}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      color: '#3A8F85',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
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
          )}

          {mode === 'recovery' && (
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: '#6B5440',
                  marginBottom: '6px',
                  fontFamily: 'var(--font-heading), Georgia, serif',
                }}
              >
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                style={{ width: '100%' }}
                required
                minLength={6}
              />
            </div>
          )}

          <TurnstileWidget onToken={setCaptchaToken} />

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '4px', background: '#3E7545', borderColor: '#2D5A27' }}
          >
            {loading
              ? 'Please wait…'
              : mode === 'login'
                ? 'Log in with Email →'
                : mode === 'signup'
                  ? 'Create Email Account →'
                  : mode === 'forgot'
                    ? 'Send Reset Link →'
                    : 'Save New Password →'}
          </button>

          {mode === 'forgot' && (
            <button
              type="button"
              onClick={() => {
                setMode('login')
                setMessage('')
              }}
              className="btn btn-ghost btn-sm"
            >
              ← Back to Log in
            </button>
          )}
        </form>

        {/* Feedback & Resend Confirmation */}
        {message && (
          <div
            className="animate-fade-up"
            style={{
              marginTop: '20px',
              padding: '12px 16px',
              background: isSuccess ? 'rgba(62, 117, 69, 0.08)' : 'rgba(196, 101, 74, 0.08)',
              border: '2px solid',
              borderColor: isSuccess ? 'rgba(62, 117, 69, 0.25)' : 'rgba(196, 101, 74, 0.25)',
              borderRadius: '12px',
              color: isSuccess ? '#3E7545' : '#C4654A',
              fontSize: '0.84rem',
              textAlign: 'center',
              fontFamily: 'var(--font-body), sans-serif',
              fontWeight: 600,
              lineHeight: 1.45,
            }}
          >
            {message}
            {showResend && email.trim() && (
              <div style={{ marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={handleResendConfirmation}
                  disabled={loading}
                  className="paper-button"
                  style={{ fontSize: '0.76rem', padding: '6px 12px' }}
                >
                  Resend verification email
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ position: 'relative', zIndex: 1, marginTop: '24px' }}>
        <SiteFooter compact />
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            minHeight: '100dvh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(180deg, #E8F1F8 0%, #F9F0E3 100%)',
            color: '#6B5440',
            fontFamily: 'var(--font-heading), Georgia, serif',
          }}
        >
          Loading Bottle login…
        </div>
      }
    >
      <LoginPageContent />
    </Suspense>
  )
}
