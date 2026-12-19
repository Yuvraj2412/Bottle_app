'use client'

import { useMemo, useState } from 'react'
import { buildVoyageMetadata } from '../../lib/voyageLog'
import { playCorkPopSound } from '../../lib/bottleAudioEffects'
import CustomWatermark from './CustomWatermark'

type Bottle = {
  id: string
  author_id?: string
  content: string
  tag: string
  region_type: string
  region_value: string
  dm_enabled: boolean
  created_at: string
  bottle_tint?: string
  wax_seal?: string
  relay_count?: number
}

type BottleRevealProps = {
  bottle: Bottle
  isGoldenCatch?: boolean
  reaction: string | null
  onReact: (type: string) => void
  onTossBack: () => void
  onRelease: () => void
  dmMessage: string
  setDmMessage: (v: string) => void
  onSendDm: () => void
  dmStatus: string
  onBlock: () => void
  blockStatus: string
  reportReason: string
  setReportReason: (v: string) => void
  onReport: () => void
  reportStatus: string
}

const EMOJI_REACTIONS = [
  { type: 'happy', emoji: '🙂', label: 'Warm smile' },
  { type: 'sad', emoji: '😢', label: 'Moved / Sad' },
  { type: 'amazed', emoji: '😲', label: 'Amazed' },
  { type: 'love', emoji: '❤️', label: 'Heartfelt' },
  { type: 'laugh', emoji: '😂', label: 'Made me laugh' },
  { type: 'hug', emoji: '🫂', label: 'Sending warmth' },
  { type: 'grateful', emoji: '🙏', label: 'Resonated' },
] as const

const SEAL_DISPLAY: Record<string, { icon: string; name: string }> = {
  compass: { icon: '🧭', name: 'Compass Wax Seal' },
  anchor: { icon: '⚓', name: 'Anchor Wax Seal' },
  crescent: { icon: '🌙', name: 'Crescent Wax Seal' },
  wildflower: { icon: '🌿', name: 'Wildflower Wax Seal' },
}

const TINT_GLASS: Record<string, { dark: string; mid: string; rim: string; label: string }> = {
  emerald: { dark: '#184231', mid: '#2D6A4F', rim: '#8FD6B8', label: 'Sea Emerald Glass' },
  amber: { dark: '#542D0F', mid: '#9B5B24', rim: '#F2C185', label: 'Drift Amber Glass' },
  cobalt: { dark: '#15314B', mid: '#2A618D', rim: '#8AC2EC', label: 'Storm Cobalt Glass' },
  frost: { dark: '#3D5E64', mid: '#75A5AB', rim: '#D4EFF2', label: 'Frost Sea Glass' },
}

export default function BottleReveal({
  bottle,
  isGoldenCatch = false,
  reaction,
  onReact,
  onTossBack,
  onRelease,
  dmMessage,
  setDmMessage,
  onSendDm,
  dmStatus,
  onBlock,
  blockStatus,
  reportReason,
  setReportReason,
  onReport,
  reportStatus,
}: BottleRevealProps) {
  const [uncorked, setUncorked] = useState(false)
  const [showDmReply, setShowDmReply] = useState(false)
  const [showSafety, setShowSafety] = useState(false)

  const voyage = useMemo(() => buildVoyageMetadata(bottle), [bottle])
  const seal = SEAL_DISPLAY[bottle?.wax_seal ?? 'compass'] ?? SEAL_DISPLAY.compass
  const glass = TINT_GLASS[bottle?.bottle_tint ?? (isGoldenCatch ? 'amber' : 'emerald')] ?? TINT_GLASS.emerald
  const relayCount = typeof bottle?.relay_count === 'number' ? bottle.relay_count : 0

  if (!bottle?.id || !bottle?.content) {
    return null
  }

  function handleUncork() {
    playCorkPopSound()
    setUncorked(true)
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 25,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      {/* Candlelit oceanic vignette backdrop */}
      <div className="bottle-modal-backdrop" onClick={onRelease} />

      {/* Interactive Uncork & Break Wax Seal Stage */}
      {!uncorked ? (
        <div
          className="parchment-sheet animate-fade-up"
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '430px',
            padding: '30px 26px',
            textAlign: 'center',
          }}
        >
          {/* Floating bobbing SVG crafted bottle with custom wax seal */}
          <div className="animate-bob" style={{ display: 'inline-block', position: 'relative', marginBottom: '12px' }}>
            <svg width="64" height="96" viewBox="0 0 64 96" fill="none" aria-hidden="true">
              <ellipse cx="32" cy="90" rx="22" ry="4" fill="rgba(29, 79, 75, 0.22)" />
              <rect x="25" y="4" width="14" height="10" rx="2" fill="#C48850" />
              <rect x="23" y="13" width="18" height="4.5" rx="1.5" fill={glass.mid} />
              <path
                d="M24.5 17.5H39.5V27C46.5 30.5 50 36 50 44V80C50 84.5 46.5 87.5 41.5 87.5H22.5C17.5 87.5 14 84.5 14 80V44C14 36 17.5 30.5 24.5 27V17.5Z"
                fill={glass.mid}
                stroke={glass.rim}
                strokeWidth="1.5"
              />
              <path
                d="M24.5 17.5H32V87.5H22.5C17.5 87.5 14 84.5 14 80V44C14 36 17.5 30.5 24.5 27V17.5Z"
                fill={glass.dark}
                fillOpacity="0.45"
              />
              <rect x="23" y="43" width="18" height="31" rx="2.5" fill="#FBF4E4" fillOpacity="0.92" />
              <line x1="23" y1="58" x2="41" y2="58" stroke="#B5653B" strokeWidth="2" />
              <line x1="18.5" y1="44" x2="18.5" y2="75" stroke="#E4FFFB" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.55" />
            </svg>
            <div
              style={{
                position: 'absolute',
                right: '-6px',
                bottom: '16px',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: '#8C3B2B',
                border: '2px solid #FBF4E4',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.95rem',
                boxShadow: '0 4px 10px rgba(0, 0, 0, 0.25)',
              }}
            >
              {seal.icon}
            </div>
          </div>

          <div
            style={{
              fontSize: '0.7rem',
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#2B706B',
              marginBottom: '6px',
            }}
          >
            {glass.label} · {seal.name}
          </div>

          <h2
            style={{
              margin: '0 0 8px',
              fontFamily: 'var(--font-heading), Georgia, serif',
              fontSize: '1.65rem',
              color: '#251B14',
            }}
          >
            Pulled from the Current
          </h2>

          <p style={{ margin: '0 0 20px', fontSize: '0.86rem', color: '#594738', lineHeight: 1.55 }}>
            {voyage.driftLabel} (~{voyage.nauticalMiles} nm via {voyage.currentName})
            {relayCount > 0
              ? ` · Re-cast by ${relayCount} ${relayCount === 1 ? 'reader' : 'readers'}`
              : ''}
            .
          </p>

          <button type="button" onClick={handleUncork} className="btn btn-primary" style={{ width: '100%' }}>
            Pop Cork &amp; Unroll Scroll →
          </button>
        </div>
      ) : (
        /* Textured Vellum Letter Reveal */
        <div
          className="parchment-sheet animate-fade-up"
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '550px',
            maxHeight: '87vh',
            overflowY: 'auto',
            padding: '28px',
            fontFamily: 'var(--font-body), sans-serif',
          }}
        >
          {/* Custom website crest sheet watermark */}
          <CustomWatermark placement="sheet" />

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px',
              gap: '8px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span className="tag-badge">{bottle.tag || 'note'}</span>
              <span
                style={{
                  padding: '3px 9px',
                  borderRadius: '6px',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  background: 'rgba(223, 208, 189, 0.55)',
                  color: '#594738',
                  border: '1px solid rgba(181, 148, 106, 0.5)',
                }}
              >
                {seal.icon} {glass.label.split(' ')[1] ?? glass.label}
              </span>
              {isGoldenCatch && (
                <span
                  style={{
                    padding: '3px 10px',
                    borderRadius: '6px',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    background: '#FDF3D7',
                    color: '#8C5319',
                    border: '1px solid #D4956A',
                  }}
                >
                  ✨ Rare Tide
                </span>
              )}
            </div>
            <span style={{ fontSize: '0.78rem', color: '#7D6A59', fontWeight: 600 }}>
              {bottle.region_type && bottle.region_type !== 'global'
                ? `${bottle.region_value || 'Regional'} · `
                : 'Global Ocean · '}
              {voyage.castDateLabel}
            </span>
          </div>

          {/* Anonymized Bottle Passport */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              marginBottom: '18px',
              borderRadius: '8px',
              background: 'rgba(223, 208, 189, 0.48)',
              border: '1px solid rgba(181, 148, 106, 0.45)',
              fontSize: '0.73rem',
              color: '#594738',
              fontWeight: 600,
            }}
          >
            <span>🧭 {voyage.currentName}</span>
            <span style={{ opacity: 0.45 }}>•</span>
            <span>~{voyage.nauticalMiles} nm</span>
            <span style={{ opacity: 0.45 }}>•</span>
            <span>{voyage.driftLabel}</span>
            {relayCount > 0 && (
              <>
                <span style={{ opacity: 0.45 }}>•</span>
                <span>🔄 Re-cast {relayCount}×</span>
              </>
            )}
            <span style={{ marginLeft: 'auto', fontFamily: 'monospace', color: '#1D4F4B', fontWeight: 700 }}>
              {voyage.stampCode}
            </span>
          </div>

          {/* Letter Content */}
          <div
            style={{
              fontSize: '1.08rem',
              lineHeight: '1.85',
              marginBottom: '22px',
              whiteSpace: 'pre-wrap',
              color: '#221811',
              fontWeight: 500,
            }}
          >
            {bottle.content}
          </div>

          {/* Emoji-only Reaction Selector */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '20px',
              flexWrap: 'wrap',
            }}
          >
            {EMOJI_REACTIONS.map((r) => {
              const active = reaction === r.type
              return (
                <button
                  key={r.type}
                  type="button"
                  onClick={() => onReact(r.type)}
                  title={r.label}
                  aria-label={r.label}
                  aria-pressed={active}
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    fontSize: '1.25rem',
                    lineHeight: 1,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    background: active ? 'rgba(43, 112, 107, 0.18)' : 'rgba(255, 250, 242, 0.72)',
                    border: active ? '2px solid #2B706B' : '1px solid #D4BC9C',
                    transform: active ? 'translateY(-2px) scale(1.06)' : 'none',
                    boxShadow: active ? '0 4px 10px rgba(29, 79, 75, 0.22)' : 'none',
                    transition: 'all 0.16s ease',
                  }}
                >
                  {r.emoji}
                </button>
              )
            })}
          </div>

          {/* DM reply */}
          {bottle.dm_enabled && (
            <div style={{ marginBottom: '20px' }}>
              {!showDmReply ? (
                <button
                  type="button"
                  onClick={() => setShowDmReply(true)}
                  className="btn btn-ghost btn-sm"
                >
                  ✉️ Send anonymous reply
                </button>
              ) : (
                <div
                  style={{
                    padding: '14px',
                    borderRadius: '10px',
                    background: 'rgba(223, 208, 189, 0.45)',
                    border: '1px solid #D4BC9C',
                  }}
                >
                  <textarea
                    value={dmMessage}
                    onChange={(e) => setDmMessage(e.target.value)}
                    rows={3}
                    placeholder="Write an anonymous note back…"
                    style={{
                      width: '100%',
                      background: '#FDF9F0',
                      border: '1px solid #D4BC9C',
                      borderRadius: '8px',
                      color: '#251B14',
                      fontSize: '0.9rem',
                      padding: '10px',
                      marginBottom: '10px',
                      resize: 'vertical',
                    }}
                  />
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <button type="button" onClick={onSendDm} className="btn btn-primary btn-sm">
                      Send
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDmReply(false)}
                      className="btn btn-ghost btn-sm"
                    >
                      Cancel
                    </button>
                    {dmStatus && (
                      <span
                        style={{
                          fontSize: '0.8rem',
                          color: dmStatus === 'Sent!' ? '#2F5C42' : '#B55440',
                          fontWeight: 600,
                        }}
                      >
                        {dmStatus}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <div
            style={{
              height: '1px',
              background: 'linear-gradient(90deg, transparent, #C4A67A, transparent)',
              margin: '16px 0',
            }}
          />

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={onTossBack}
                className="btn btn-primary btn-sm"
                title="Throw this bottle back so it stays drifting in your bay"
              >
                🌊 Toss back in sea
              </button>
              <button
                type="button"
                onClick={onRelease}
                className="btn btn-ghost btn-sm"
                title="Mark as read and archive from your bay"
              >
                ✓ Done reading
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowSafety(!showSafety)}
              className="btn-icon"
              title="Report or Block"
              style={{ fontSize: '1.05rem' }}
            >
              ⚙️
            </button>
          </div>

          {showSafety && (
            <div
              style={{
                marginTop: '14px',
                padding: '14px',
                borderRadius: '10px',
                background: 'rgba(181, 84, 64, 0.08)',
                border: '1px solid rgba(181, 84, 64, 0.25)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                  marginBottom: '10px',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                <button type="button" onClick={onBlock} className="btn btn-danger btn-sm">
                  Block author
                </button>
                {blockStatus && (
                  <span style={{ fontSize: '0.8rem', color: '#B55440', fontWeight: 600 }}>
                    {blockStatus}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="Reason…"
                  style={{ flex: 1, borderRadius: '8px', fontSize: '0.84rem', padding: '8px 12px' }}
                />
                <button type="button" onClick={onReport} className="btn btn-danger btn-sm">
                  Report
                </button>
              </div>
              {reportStatus && (
                <span
                  style={{
                    fontSize: '0.8rem',
                    color: '#8C5319',
                    marginTop: '8px',
                    display: 'block',
                    fontWeight: 600,
                  }}
                >
                  {reportStatus}
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
