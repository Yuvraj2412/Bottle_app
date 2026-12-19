'use client'

import { useState } from 'react'
import CustomWatermark from './CustomWatermark'

type ComposeOverlayProps = {
  postContent: string
  setPostContent: (v: string) => void
  postTag: string
  setPostTag: (v: string) => void
  postRegionType: string
  setPostRegionType: (v: string) => void
  postRegionValue: string
  setPostRegionValue: (v: string) => void
  postDmEnabled: boolean
  setPostDmEnabled: (v: boolean) => void
  postBottleTint: string
  setPostBottleTint: (v: string) => void
  postWaxSeal: string
  setPostWaxSeal: (v: string) => void
  postDelayHours: number
  setPostDelayHours: (v: number) => void
  onPost: () => void
  postLoading: boolean
  postStatus: string
  onClose: () => void
}

const TAGS = ['story', 'poem', 'joke', 'confession', 'other'] as const

const WRITING_PROMPTS = [
  { label: 'Unsent letter', starter: 'I never sent this when I had the chance, so I am trusting the sea with it:\n\n' },
  { label: 'Advice for a stranger', starter: 'To whoever pulls this ashore tonight — here is one thing I wish I learned sooner:\n\n' },
  { label: 'Tonight by the water', starter: 'Looking out at the horizon right now, I keep thinking about…\n\n' },
] as const

const BOTTLE_TINTS = [
  { value: 'emerald', label: 'Sea Emerald', dark: '#1C4836', mid: '#3A7D60', rim: '#8AD0B4' },
  { value: 'amber', label: 'Drift Amber', dark: '#633714', mid: '#A8662B', rim: '#F2BF85' },
  { value: 'cobalt', label: 'Storm Cobalt', dark: '#183752', mid: '#2D6896', rim: '#8AC2EA' },
  { value: 'frost', label: 'Frost Glass', dark: '#46686E', mid: '#80ACB2', rim: '#D2EEF0' },
] as const

const WAX_SEALS = [
  { value: 'compass', label: 'Compass', icon: '🧭' },
  { value: 'anchor', label: 'Anchor', icon: '⚓' },
  { value: 'crescent', label: 'Crescent', icon: '🌙' },
  { value: 'wildflower', label: 'Wildflower', icon: '🌿' },
] as const

const TIDE_LOCKS = [
  { hours: 0, label: 'Right now' },
  { hours: 6, label: 'Next dawn (+6h)' },
  { hours: 24, label: 'Tomorrow tide (+24h)' },
  { hours: 168, label: 'Time capsule (+7d)' },
] as const

const REGIONS = [
  { value: 'global', label: 'Global' },
  { value: 'country', label: 'Country' },
  { value: 'regional_language', label: 'Language' },
  { value: 'locality', label: 'Local (18+)' },
] as const

function MiniCraftedBottle({ tintValue, sealIcon }: { tintValue: string; sealIcon: string }) {
  const palette = BOTTLE_TINTS.find((t) => t.value === tintValue) ?? BOTTLE_TINTS[0]
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', padding: '6px 11px', borderRadius: '10px', background: 'rgba(29, 79, 75, 0.08)', border: '1px solid rgba(181, 148, 106, 0.35)' }}>
      <svg width="26" height="40" viewBox="0 0 26 40" fill="none" aria-hidden="true">
        <rect x="10" y="1" width="6" height="4.5" rx="1" fill="#C48850" />
        <rect x="9" y="5" width="8" height="2.2" rx="1" fill={palette.mid} />
        <path
          d="M10 7.2H16V11.5C19 13 21 15.5 21 19V34.5C21 36.8 19.3 38.2 17 38.2H9C6.7 38.2 5 36.8 5 34.5V19C5 15.5 7 13 10 11.5V7.2Z"
          fill={palette.mid}
          stroke={palette.rim}
          strokeWidth="1"
        />
        <path
          d="M10 7.2H13V38.2H9C6.7 38.2 5 36.8 5 34.5V19C5 15.5 7 13 10 11.5V7.2Z"
          fill={palette.dark}
          fillOpacity="0.45"
        />
        <rect x="9" y="18" width="8" height="14" rx="1.5" fill="#FBF4E4" fillOpacity="0.9" />
        <line x1="9" y1="24.5" x2="17" y2="24.5" stroke="#B5653B" strokeWidth="1.2" />
      </svg>
      <div style={{ textAlign: 'left', lineHeight: 1.25 }}>
        <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#7D6A59', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Preview
        </div>
        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#251B14' }}>
          {palette.label.split(' ')[1]} · {sealIcon}
        </div>
      </div>
    </div>
  )
}

export default function ComposeOverlay({
  postContent,
  setPostContent,
  postTag,
  setPostTag,
  postRegionType,
  setPostRegionType,
  postRegionValue,
  setPostRegionValue,
  postDmEnabled,
  setPostDmEnabled,
  postBottleTint,
  setPostBottleTint,
  postWaxSeal,
  setPostWaxSeal,
  postDelayHours,
  setPostDelayHours,
  onPost,
  postLoading,
  postStatus,
  onClose,
}: ComposeOverlayProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)
  const isLocality = postRegionType === 'locality'
  const activeSeal = WAX_SEALS.find((s) => s.value === postWaxSeal) ?? WAX_SEALS[0]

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
      {/* Candlelit ocean-depth backdrop */}
      <div className="bottle-modal-backdrop" onClick={onClose} />

      {/* Textured Captain's Writing Desk Parchment Sheet */}
      <div
        className="parchment-sheet animate-fade-up"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '570px',
          maxHeight: '89vh',
          overflowY: 'auto',
          padding: '26px',
          fontFamily: 'var(--font-body), sans-serif',
        }}
      >
        {/* Custom website crest sheet watermark */}
        <CustomWatermark placement="sheet" />

        {/* Header with live bottle craft preview */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '14px',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#2B706B', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Harbor Writing Desk
            </div>
            <h2
              style={{
                fontSize: '1.5rem',
                fontFamily: 'var(--font-heading), Georgia, serif',
                fontWeight: 700,
                color: '#1D4F4B',
                margin: '2px 0 0',
              }}
            >
              Seal an Ocean Letter
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <MiniCraftedBottle tintValue={postBottleTint} sealIcon={activeSeal.icon} />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close compose"
              style={{
                border: '1px solid rgba(181, 148, 106, 0.4)',
                background: 'rgba(255, 250, 242, 0.65)',
                borderRadius: '8px',
                fontSize: '1rem',
                color: '#594738',
                cursor: 'pointer',
                width: '32px',
                height: '32px',
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Optional Writing Prompts */}
        {!postContent.trim() && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px', alignItems: 'center' }}>
            <span style={{ fontSize: '0.72rem', color: '#7D6A59', fontWeight: 600 }}>Sparks:</span>
            {WRITING_PROMPTS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setPostContent(p.starter)}
                style={{
                  border: '1px solid rgba(181, 148, 106, 0.5)',
                  background: 'rgba(255, 250, 240, 0.72)',
                  color: '#594738',
                  borderRadius: '6px',
                  padding: '3px 9px',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                + {p.label}
              </button>
            ))}
          </div>
        )}

        {/* Ruled Ink Ledger Textarea */}
        <textarea
          value={postContent}
          onChange={(e) => setPostContent(e.target.value)}
          rows={5}
          maxLength={1500}
          placeholder="Write quietly by the lantern — your words drift anonymously to an unknown shore…"
          style={{
            width: '100%',
            background: '#FDF9F0',
            border: '1.5px solid #D4BC9C',
            borderRadius: '10px',
            color: '#251B14',
            fontSize: '0.96rem',
            padding: '12px 14px',
            marginBottom: '6px',
            resize: 'vertical',
            lineHeight: '28px',
            backgroundImage: 'repeating-linear-gradient(transparent, transparent 27px, rgba(196, 166, 122, 0.28) 27px, rgba(196, 166, 122, 0.28) 28px)',
            backgroundPositionY: '11px',
          }}
        />
        <div style={{ textAlign: 'right', fontSize: '0.7rem', color: '#7D6A59', marginBottom: '14px' }}>
          {postContent.length}/1500 characters
        </div>

        {/* Category Tags */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px', marginBottom: '16px' }}>
          {TAGS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setPostTag(t)}
              className="paper-button"
              style={{
                padding: '6px 13px',
                fontSize: '0.78rem',
                textTransform: 'capitalize',
                ...(postTag === t
                  ? {
                      background: '#2F5C42',
                      color: '#FBF8F3',
                      borderColor: '#214230',
                    }
                  : {}),
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Glass Tint & Wax Seal Selector */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '12px',
            marginBottom: '16px',
            padding: '12px 14px',
            borderRadius: '10px',
            background: 'rgba(223, 208, 189, 0.36)',
            border: '1px solid rgba(181, 148, 106, 0.45)',
          }}
        >
          <div>
            <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#594738', marginBottom: '6px' }}>
              Bottle Glass
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {BOTTLE_TINTS.map((tint) => {
                const active = postBottleTint === tint.value
                return (
                  <button
                    key={tint.value}
                    type="button"
                    onClick={() => setPostBottleTint(tint.value)}
                    title={tint.label}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      background: active ? '#1D4F4B' : '#FBF8F3',
                      color: active ? '#FBF8F3' : '#4E3E30',
                      border: active ? '1px solid #102B2E' : '1px solid #D4BC9C',
                    }}
                  >
                    <span
                      style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        background: tint.mid,
                        border: '1px solid rgba(255,255,255,0.65)',
                      }}
                    />
                    {tint.label.split(' ')[1]}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#594738', marginBottom: '6px' }}>
              Wax Seal Stamp
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {WAX_SEALS.map((s) => {
                const active = postWaxSeal === s.value
                return (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setPostWaxSeal(s.value)}
                    title={s.label}
                    style={{
                      padding: '4px 9px',
                      borderRadius: '6px',
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      background: active ? '#8C5319' : '#FBF8F3',
                      color: active ? '#FBF8F3' : '#4E3E30',
                      border: active ? '1px solid #63390E' : '1px solid #D4BC9C',
                    }}
                  >
                    {s.icon} {s.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Options Toggle */}
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="paper-button"
          style={{ marginBottom: '16px', fontSize: '0.78rem', padding: '7px 13px' }}
        >
          {showAdvanced ? '▾ Hide destination, replies & time-capsule options' : '▸ Destination, DM replies & Time-Capsule lock'}
        </button>

        {/* Advanced Options Panel */}
        {showAdvanced && (
          <div
            style={{
              background: 'rgba(223, 208, 189, 0.36)',
              padding: '16px',
              border: '1px solid rgba(181, 148, 106, 0.45)',
              borderRadius: '10px',
              marginBottom: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div>
              <div style={{ fontSize: '0.78rem', marginBottom: '8px', color: '#594738', fontWeight: 700 }}>
                Target Ocean Region
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {REGIONS.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => {
                      setPostRegionType(r.value)
                      if (r.value === 'global') {
                        setPostRegionValue('global')
                      } else if (postRegionType === 'global' || postRegionValue === 'global') {
                        setPostRegionValue('')
                      }
                    }}
                    className="paper-button"
                    style={{
                      padding: '5px 11px',
                      fontSize: '0.75rem',
                      ...(postRegionType === r.value
                        ? {
                            background: '#1D4F4B',
                            color: '#FBF8F3',
                            borderColor: '#102B2E',
                          }
                        : {}),
                    }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {postRegionType !== 'global' && (
              <input
                type="text"
                value={postRegionValue}
                onChange={(e) => setPostRegionValue(e.target.value)}
                placeholder={
                  postRegionType === 'regional_language'
                    ? 'Language (e.g. Hindi, Spanish)…'
                    : postRegionType === 'country'
                      ? 'Country (e.g. India, Japan)…'
                      : 'Local city / neighborhood…'
                }
                style={{
                  width: '100%',
                  borderRadius: '8px',
                  fontSize: '0.86rem',
                }}
              />
            )}

            <div>
              <div style={{ fontSize: '0.78rem', marginBottom: '6px', color: '#594738', fontWeight: 700 }}>
                Release Tide (Time-Capsule Lock)
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {TIDE_LOCKS.map((tl) => {
                  const active = postDelayHours === tl.hours
                  return (
                    <button
                      key={tl.hours}
                      type="button"
                      onClick={() => setPostDelayHours(tl.hours)}
                      className="paper-button"
                      style={{
                        padding: '5px 10px',
                        fontSize: '0.73rem',
                        ...(active
                          ? {
                              background: '#2B706B',
                              color: '#FBF8F3',
                              borderColor: '#1D4F4B',
                            }
                          : {}),
                      }}
                    >
                      {tl.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '0.84rem',
                cursor: isLocality ? 'not-allowed' : 'pointer',
                color: isLocality ? '#9B8B7A' : '#251B14',
                fontWeight: 600,
              }}
            >
              <input
                type="checkbox"
                checked={isLocality ? false : postDmEnabled}
                onChange={(e) => setPostDmEnabled(e.target.checked)}
                disabled={isLocality}
                style={{ width: '16px', height: '16px' }}
              />
              Allow anonymous DM replies
              {isLocality && (
                <span style={{ color: '#B55440', fontSize: '0.74rem' }}>(disabled for Local)</span>
              )}
            </label>
          </div>
        )}

        {/* Status */}
        {postStatus && (
          <div
            style={{
              fontSize: '0.85rem',
              marginBottom: '14px',
              color:
                postStatus.toLowerCase().includes('sea') || postStatus.toLowerCase().includes('capsule')
                  ? '#2F5C42'
                  : '#B55440',
              fontWeight: 600,
            }}
          >
            {postStatus}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            onClick={onPost}
            disabled={postLoading || !postContent.trim() || (postRegionType !== 'global' && !postRegionValue.trim())}
            className="btn btn-primary"
            style={{ flex: 1 }}
          >
            {postLoading
              ? 'Casting bottle…'
              : postDelayHours > 0
                ? `Lock Time-Capsule (+${postDelayHours}h) →`
                : 'Cast Bottle into Sea →'}
          </button>
          <button type="button" onClick={onClose} className="btn btn-ghost">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
