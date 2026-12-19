'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '../../../lib/supabaseClient'

function sanitizeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/'
  return raw
}

function AuthCallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [statusMessage, setStatusMessage] = useState('Completing sign-in…')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let active = true
    const nextPath = sanitizeNextPath(searchParams.get('next'))
    const errParam = searchParams.get('error_description') || searchParams.get('error')

    if (errParam) {
      const id = window.setTimeout(() => {
        if (!active) return
        setErrorMessage(decodeURIComponent(errParam.replace(/\+/g, ' ')))
      }, 0)
      return () => {
        active = false
        window.clearTimeout(id)
      }
    }

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return
      if (event === 'PASSWORD_RECOVERY') {
        router.replace('/login?recovery=1')
        return
      }
      if (session?.user) {
        setStatusMessage('Signed in! Returning to the sea…')
        router.replace(nextPath)
      }
    })

    const verify = async () => {
      // Give Supabase detectSessionInUrl a brief moment to finish PKCE exchange
      await new Promise((r) => setTimeout(r, 350))
      const { data, error } = await supabase.auth.getSession()
      if (!active) return
      if (error) {
        setErrorMessage(error.message)
      } else if (data.session?.user) {
        router.replace(nextPath)
      } else {
        setErrorMessage('Sign-in session did not complete. Please try again.')
      }
    }

    void verify()

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [router, searchParams])

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: 'linear-gradient(180deg, #E8F1F8 0%, #F9F0E3 100%)',
      }}
    >
      <div className="paper-card animate-fade-up" style={{ padding: '40px', maxWidth: '420px', width: '100%', textAlign: 'center' }}>
        <div className="animate-bob" style={{ fontSize: '2.5rem', marginBottom: '14px' }}>
          🍾
        </div>
        {errorMessage ? (
          <>
            <p style={{ margin: '0 0 18px', color: '#C4654A', fontWeight: 700, fontSize: '0.92rem' }}>
              {errorMessage}
            </p>
            <Link href="/login" className="btn btn-primary" style={{ textDecoration: 'none' }}>
              Back to Log in →
            </Link>
          </>
        ) : (
          <p style={{ margin: 0, color: '#6B5440', fontFamily: 'var(--font-heading), Georgia, serif', fontWeight: 600 }}>
            {statusMessage}
          </p>
        )}
      </div>
    </div>
  )
}

export default function AuthCallbackPage() {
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
          Completing sign-in…
        </div>
      }
    >
      <AuthCallbackContent />
    </Suspense>
  )
}
