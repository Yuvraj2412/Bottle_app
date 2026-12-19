'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import SubpageShell from '../components/SubpageShell'
import CustomWatermark from '../components/CustomWatermark'
import { supabase } from '../../lib/supabaseClient'
import { checkContactRateLimit, markContactSent, validateEmailAddress } from '../../lib/securityGuards'

// Maps UI inquiry choices cleanly to database check constraint: ('general', 'fest', 'safety', 'donation', 'press')
const INQUIRY_TYPES = [
  { uiKey: 'general', dbTopic: 'general', label: 'General Question / Feedback' },
  { uiKey: 'fest', dbTopic: 'fest', label: 'Indie Radio & Short Film Fest' },
  { uiKey: 'sponsor_donate', dbTopic: 'donation', label: 'Sponsor Weekly Fest Prize Pool' },
  { uiKey: 'support_website', dbTopic: 'donation', label: 'Support Website & Server Hosting' },
  { uiKey: 'safety_privacy', dbTopic: 'safety', label: 'Privacy, Data Deletion or Verification' },
  { uiKey: 'dmca_copyright', dbTopic: 'safety', label: 'DMCA / Copyright & Moderation Appeal' },
  { uiKey: 'press', dbTopic: 'press', label: 'Press, Partnerships or Bug Report' },
] as const

const UI_KEYS = new Set<string>(INQUIRY_TYPES.map((t) => t.uiKey))

function ContactIllustration() {
  return (
    <svg
      width="240"
      height="210"
      viewBox="0 0 260 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ maxWidth: '100%', height: 'auto' }}
    >
      {/* Soft organic backdrop silhouette inspired by clean desk illustration */}
      <path
        d="M36 156C16 122 22 66 64 40C106 14 176 16 210 54C244 92 246 152 204 174C162 196 56 190 36 156Z"
        fill="#E4EFF5"
      />
      <path
        d="M50 158C38 134 52 94 84 78C116 62 174 68 194 98C214 128 192 164 150 170C108 176 62 182 50 158Z"
        fill="#D2E4F0"
      />

      {/* Coastal Potted Plant Left */}
      <path d="M48 164L53 142H69L74 164H48Z" fill="#2B706B" />
      <path d="M61 142C61 124 47 110 40 100C49 102 58 112 61 124C63 108 72 95 82 90C76 105 68 122 65 142H61Z" fill="#528A84" />
      <path d="M62 142C56 128 45 123 36 122C45 128 53 134 59 142H62Z" fill="#7AB4AE" />

      {/* Desk Chair Back */}
      <rect x="92" y="102" width="52" height="58" rx="14" fill="#1D4F4B" />

      {/* Support Agent Torso & Jacket */}
      <path d="M90 164C92 132 106 122 122 122C138 122 152 132 154 164H90Z" fill="#18364A" />
      <path d="M111 122L122 164L133 122H111Z" fill="#FBF8F3" />

      {/* Neck & Head */}
      <rect x="116" y="108" width="12" height="16" rx="5" fill="#F0BFA0" />
      <circle cx="122" cy="92" r="19" fill="#F5C9AD" />
      {/* Hair */}
      <path
        d="M103 90C103 77 113 70 124 70C135 70 142 78 142 89C135 84 128 82 117 83C110 84 106 87 103 90Z"
        fill="#1D2630"
      />
      {/* Facial details */}
      <circle cx="116" cy="92" r="1.8" fill="#1D2630" />
      <circle cx="128" cy="92" r="1.8" fill="#1D2630" />
      <path d="M118 99C120.5 101.5 124 101.5 126.5 99" stroke="#C4785B" strokeWidth="1.8" strokeLinecap="round" />

      {/* Headset + Boom Mic */}
      <path d="M102 92C102 79 111 70 122 70C133 70 142 79 142 92" stroke="#243B4E" strokeWidth="3.2" strokeLinecap="round" />
      <rect x="98" y="85" width="7" height="14" rx="3.5" fill="#2B706B" />
      <rect x="139" y="85" width="7" height="14" rx="3.5" fill="#2B706B" />
      <path d="M102 96C104 103 111 105 117 104" stroke="#243B4E" strokeWidth="2" strokeLinecap="round" />
      <circle cx="118" cy="104" r="2.2" fill="#2B706B" />

      {/* Desk & Open Laptop */}
      <rect x="30" y="164" width="200" height="8" rx="4" fill="#3B5368" />
      <path d="M134 164L142 132H186L178 164H134Z" fill="#D9E4EC" stroke="#89A4B8" strokeWidth="1.5" />
      <rect x="118" y="160" width="60" height="5" rx="2.5" fill="#6F8CA2" />
      <circle cx="161" cy="148" r="4" fill="#5D84A2" opacity="0.55" />

      {/* Floating Message Bubble Left */}
      <rect x="58" y="64" width="38" height="24" rx="8" fill="#FFFFFF" stroke="#BDD2E0" strokeWidth="1.2" />
      <circle cx="70" cy="76" r="2" fill="#4E738E" />
      <circle cx="77" cy="76" r="2" fill="#4E738E" />
      <circle cx="84" cy="76" r="2" fill="#4E738E" />

      {/* Floating Dispatch Card Top Right */}
      <rect x="152" y="40" width="62" height="44" rx="8" fill="#2B706B" />
      <rect x="162" y="51" width="38" height="3.5" rx="1.75" fill="#DCEEEB" />
      <rect x="162" y="60" width="44" height="3" rx="1.5" fill="#9FD9D3" />
      <rect x="162" y="68" width="28" height="3" rx="1.5" fill="#9FD9D3" />

      {/* Floating Envelope + Badge */}
      <rect x="192" y="114" width="34" height="24" rx="5" fill="#FFFFFF" stroke="#BDD2E0" strokeWidth="1.2" />
      <path d="M193 116L209 127L225 116" stroke="#4E738E" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="224" cy="115" r="7" fill="#C98253" />
      <text x="224" y="118" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="700">!</text>
    </svg>
  )
}

function ContactFormContent() {
  const searchParams = useSearchParams()
  const rawTopic = searchParams.get('topic') || 'general'
  const initialUiKey = UI_KEYS.has(rawTopic) ? rawTopic : 'general'

  const [userId, setUserId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [uiTopicOverride, setUiTopicOverride] = useState<string | null>(null)
  const selectedUiKey = uiTopicOverride ?? initialUiKey
  const [message, setMessage] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState('')
  const [isError, setIsError] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user
      if (u) {
        setUserId(u.id)
        setEmail((prev) => prev || u.email || '')
      }
    })
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (honeypot.trim()) {
      setIsError(false)
      setStatus('Your inquiry has been submitted. Thank you for contacting Bottle!')
      return
    }

    const cleanName = name.trim()
    if (!cleanName || cleanName.length > 80) {
      setIsError(true)
      setStatus('Please enter your full name (1–80 characters).')
      return
    }

    const emailCheck = validateEmailAddress(email)
    if (!emailCheck.ok) {
      setIsError(true)
      setStatus(emailCheck.error || 'Please provide a valid email address.')
      return
    }

    const rate = checkContactRateLimit()
    if (!rate.ok) {
      setIsError(true)
      setStatus(`Please wait ${rate.waitSeconds}s before submitting another inquiry.`)
      return
    }

    const cleanMessage = message.trim()
    if (cleanMessage.length < 5) {
      setIsError(true)
      setStatus('Please describe your question or issue in at least a few words.')
      return
    }

    const selectedEntry = INQUIRY_TYPES.find((t) => t.uiKey === selectedUiKey) ?? INQUIRY_TYPES[0]
    const formattedMessage =
      selectedEntry.uiKey === 'general'
        ? cleanMessage.slice(0, 2000)
        : `[${selectedEntry.label}] ${cleanMessage}`.slice(0, 2000)

    setSending(true)
    setStatus('')
    setIsError(false)

    const { error } = await supabase.from('contact_messages').insert({
      user_id: userId,
      name: cleanName,
      email: email.trim(),
      topic: selectedEntry.dbTopic,
      message: formattedMessage,
    })

    if (error) {
      setIsError(true)
      if (error.code === '42P01' || error.message.toLowerCase().includes('contact_messages')) {
        setStatus(
          'Database table "contact_messages" is not active yet — please run supabase/migrations/003_unlimited_fest_top10_and_launch.sql in Supabase SQL Editor.'
        )
      } else {
        setStatus(error.message || 'Could not submit inquiry right now.')
      }
    } else {
      markContactSent()
      setIsError(false)
      setStatus('Your inquiry has been saved to our database. We will respond within 48–72 hours!')
      setMessage('')
    }

    setSending(false)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Two-Column Clean Split Card matching reference design */}
      <div
        className="parchment-sheet"
        style={{
          position: 'relative',
          padding: '34px 30px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '32px',
          alignItems: 'center',
        }}
      >
        <CustomWatermark placement="sheet" />

        {/* Left Column: Illustration + Identity */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '10px 12px',
          }}
        >
          <ContactIllustration />
          <div style={{ marginTop: '14px' }}>
            <div
              style={{
                fontWeight: 700,
                fontSize: '0.92rem',
                color: '#1D4F4B',
              }}
            >
              Bottle · Harbor Support Desk
            </div>
            <div
              style={{
                fontSize: '0.8rem',
                color: '#594738',
                marginTop: '3px',
                lineHeight: 1.5,
              }}
            >
              Anonymous Ocean Letters &amp; Indie Creative Fest
              <br />
              Replies typically within 48–72 hours
              <br />
              <a
                href="mailto:bootleapp.anaonymous@gmail.com"
                style={{
                  display: 'inline-block',
                  marginTop: '6px',
                  color: '#0F4D7A',
                  fontWeight: 700,
                  textDecoration: 'none',
                  wordBreak: 'break-all',
                }}
              >
                bootleapp.anaonymous@gmail.com
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: Clean Structured Inquiry Form */}
        <form
          onSubmit={handleSubmit}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            borderLeft: '1px solid rgba(181, 148, 106, 0.28)',
            paddingLeft: 'clamp(0px, 2vw, 28px)',
          }}
        >
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            aria-hidden="true"
            style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0 }}
          />

          <div>
            <h1
              style={{
                margin: '0 0 4px',
                fontSize: '1.75rem',
                color: '#182430',
                fontFamily: 'var(--font-body), sans-serif',
                fontWeight: 700,
                letterSpacing: '-0.02em',
              }}
            >
              Send a Message
            </h1>
            <p style={{ margin: 0, fontSize: '0.86rem', color: '#594738' }}>
              Provide your contact information and query below.
            </p>
          </div>

          <div>
            <label
              htmlFor="contact-name"
              style={{
                display: 'block',
                fontSize: '0.72rem',
                fontWeight: 700,
                color: '#465462',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                marginBottom: '6px',
              }}
            >
              Full Name
            </label>
            <input
              id="contact-name"
              type="text"
              required
              minLength={1}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              style={{
                background: '#FFFFFF',
                border: '1px solid #CBD5DF',
                borderRadius: '8px',
                padding: '11px 14px',
              }}
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              style={{
                display: 'block',
                fontSize: '0.72rem',
                fontWeight: 700,
                color: '#465462',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                marginBottom: '6px',
              }}
            >
              Email Address
            </label>
            <input
              id="contact-email"
              type="email"
              required
              maxLength={160}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={{
                background: '#FFFFFF',
                border: '1px solid #CBD5DF',
                borderRadius: '8px',
                padding: '11px 14px',
              }}
            />
          </div>

          <div>
            <label
              htmlFor="contact-topic"
              style={{
                display: 'block',
                fontSize: '0.72rem',
                fontWeight: 700,
                color: '#465462',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                marginBottom: '6px',
              }}
            >
              Inquiry Category
            </label>
            <select
              id="contact-topic"
              value={selectedUiKey}
              onChange={(e) => setUiTopicOverride(e.target.value)}
              style={{
                background: '#FFFFFF',
                border: '1px solid #CBD5DF',
                borderRadius: '8px',
                padding: '11px 34px 11px 14px',
              }}
            >
              {INQUIRY_TYPES.map((t) => (
                <option key={t.uiKey} value={t.uiKey}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="contact-message"
              style={{
                display: 'block',
                fontSize: '0.72rem',
                fontWeight: 700,
                color: '#465462',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                marginBottom: '6px',
              }}
            >
              Message
            </label>
            <textarea
              id="contact-message"
              rows={4}
              required
              minLength={5}
              maxLength={1900}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your question or issue..."
              style={{
                background: '#FFFFFF',
                border: '1px solid #CBD5DF',
                borderRadius: '8px',
                padding: '11px 14px',
              }}
            />
          </div>

          {status && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '0.84rem',
                fontWeight: 600,
                background: isError ? '#FCECE8' : '#EAF6F4',
                color: isError ? '#B55440' : '#1D4F4B',
                border: `1px solid ${isError ? '#E6B3A8' : '#7AB4AE'}`,
              }}
            >
              {status}
            </div>
          )}

          <button
            type="submit"
            disabled={sending}
            className="btn btn-primary"
            style={{
              width: '100%',
              borderRadius: '8px',
              padding: '13px 20px',
              background: '#0F4D7A',
              borderColor: '#0A3658',
              fontSize: '0.92rem',
            }}
          >
            {sending ? 'Submitting Inquiry…' : 'Submit Inquiry'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default function ContactPage() {
  return (
    <SubpageShell maxWidth={960}>
      <Suspense fallback={<div className="parchment-sheet" style={{ padding: '24px' }}>Loading inquiry desk…</div>}>
        <ContactFormContent />
      </Suspense>
    </SubpageShell>
  )
}
