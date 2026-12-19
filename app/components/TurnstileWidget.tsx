'use client'

import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string
          callback: (token: string) => void
          'expired-callback'?: () => void
          theme?: 'light' | 'dark' | 'auto'
        }
      ) => string
      remove?: (widgetId: string) => void
    }
  }
}

type TurnstileWidgetProps = {
  onToken: (token: string | null) => void
}

const TURNSTILE_SITE_KEY = (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '').trim()

export default function TurnstileWidget({ onToken }: TurnstileWidgetProps) {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const widgetIdRef = useRef<string | null>(null)

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return
    let active = true

    function renderTurnstile() {
      if (!active || !hostRef.current || !window.turnstile || widgetIdRef.current) return
      widgetIdRef.current = window.turnstile.render(hostRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: 'light',
        callback: (token) => onToken(token),
        'expired-callback': () => onToken(null),
      })
    }

    if (window.turnstile) {
      renderTurnstile()
    } else {
      const existing = document.getElementById('cf-turnstile-script') as HTMLScriptElement | null
      if (!existing) {
        const script = document.createElement('script')
        script.id = 'cf-turnstile-script'
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        script.async = true
        script.defer = true
        script.onload = renderTurnstile
        document.head.appendChild(script)
      } else {
        existing.addEventListener('load', renderTurnstile)
      }
    }

    return () => {
      active = false
      if (widgetIdRef.current && window.turnstile?.remove) {
        window.turnstile.remove(widgetIdRef.current)
        widgetIdRef.current = null
      }
    }
  }, [onToken])

  if (!TURNSTILE_SITE_KEY) {
    return null
  }

  return <div ref={hostRef} style={{ display: 'flex', justifyContent: 'center', margin: '4px 0' }} />
}
