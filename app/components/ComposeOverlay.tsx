'use client'

import { useState } from 'react'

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
  onPost: () => void
  postLoading: boolean
  postStatus: string
  onClose: () => void
}

const TAGS = ['story', 'poem', 'joke', 'confession', 'thought', 'question', 'other']
const REGIONS = [
  { value: 'global', label: '🌍 Global' },
  { value: 'country', label: '🏴 Country' },
  { value: 'state', label: '📍 State' },
  { value: 'locality', label: '🏘️ Local' },
]

export default function ComposeOverlay({
  postContent, setPostContent,
  postTag, setPostTag,
  postRegionType, setPostRegionType,
  postRegionValue, setPostRegionValue,
  postDmEnabled, setPostDmEnabled,
  onPost, postLoading, postStatus, onClose,
}: ComposeOverlayProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)
  const isLocality = postRegionType === 'locality'

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      zIndex: 20,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }}>
      {/* Backdrop */}
      <div
        style={{ position: 'absolute', inset: 0, background: 'rgba(58, 42, 26, 0.5)', backdropFilter: 'blur(4px)' }}
        onClick={onClose}
      />

      {/* Paper compose card */}
      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: '520px',
        maxHeight: '85vh',
        overflowY: 'auto',
        background: '#FDF8F0',
        border: '2px solid #C4A67A',
        borderRadius: '20px',
        padding: '28px',
        color: '#3A2A1A',
        fontFamily: '"Nunito", sans-serif',
        boxShadow: '0 3px 0 #C4A67A, 0 6px 0 rgba(166, 123, 82, 0.3), 0 12px 30px rgba(58, 42, 26, 0.2)',
      }}>
        <h2 style={{
          fontSize: '1.2rem',
          marginBottom: '20px',
          fontFamily: '"Fredoka", sans-serif',
          fontWeight: 700,
          color: '#3E7545',
          margin: '0 0 20px',
        }}>
          ✍️ Write your message
        </h2>

        {/* Textarea with subtle ruled lines */}
        <textarea
          value={postContent}
          onChange={(e) => setPostContent(e.target.value)}
          rows={5}
          placeholder="What would you like to say?…"
          style={{
            width: '100%',
            background: '#F9F0E3',
            border: '2px solid #E8D5B8',
            borderRadius: '14px',
            color: '#3A2A1A',
            fontFamily: '"Nunito", sans-serif',
            fontSize: '0.95rem',
            padding: '14px',
            marginBottom: '20px',
            resize: 'vertical',
            lineHeight: '1.8',
            backgroundImage: 'repeating-linear-gradient(transparent, transparent 27px, #E8D5B8 27px, #E8D5B8 28px)',
            backgroundPositionY: '14px',
          }}
        />

        {/* Tags */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
          {TAGS.map((t) => (
            <button
              key={t}
              onClick={() => setPostTag(t)}
              className="paper-button"
              style={{
                padding: '6px 14px',
                fontSize: '0.8rem',
                textTransform: 'capitalize',
                ...(postTag === t ? {
                  background: '#3E7545',
                  color: '#FDF8F0',
                  borderColor: '#2D5A27',
                  boxShadow: '0 2px 0 #2D5A27',
                } : {}),
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Options Toggle */}
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="paper-button"
          style={{ marginBottom: '20px', fontSize: '0.82rem' }}
        >
          {showAdvanced ? '▾ Hide options' : '▸ More options'}
        </button>

        {/* Options Panel */}
        {showAdvanced && (
          <div style={{
            background: '#F5E6D0',
            padding: '18px',
            border: '2px solid #E8D5B8',
            borderRadius: '14px',
            marginBottom: '20px',
          }}>
            <div style={{ fontSize: '0.82rem', marginBottom: '12px', color: '#6B5440', fontWeight: 600, fontFamily: '"Fredoka", sans-serif' }}>
              Region
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
              {REGIONS.map((r) => (
                <button
                  key={r.value}
                  onClick={() => {
                    setPostRegionType(r.value)
                    if (r.value === 'global') setPostRegionValue('global')
                  }}
                  className="paper-button"
                  style={{
                    padding: '6px 12px',
                    fontSize: '0.78rem',
                    ...(postRegionType === r.value ? {
                      background: '#3A8F85',
                      color: '#FDF8F0',
                      borderColor: '#2C6E68',
                      boxShadow: '0 2px 0 #2C6E68',
                    } : {}),
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>

            {postRegionType !== 'global' && (
              <input
                type="text"
                value={postRegionValue}
                onChange={(e) => setPostRegionValue(e.target.value)}
                placeholder={`${postRegionType} name…`}
                style={{
                  width: '100%',
                  marginBottom: '16px',
                  borderRadius: '10px',
                  fontSize: '0.88rem',
                  textTransform: 'capitalize',
                }}
              />
            )}

            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '0.88rem',
              cursor: isLocality ? 'not-allowed' : 'pointer',
              color: isLocality ? '#B0A090' : '#3A2A1A',
              fontWeight: 500,
            }}>
              <div style={{
                width: '20px', height: '20px',
                border: '2px solid',
                borderColor: isLocality ? '#D0C0B0' : '#C4A67A',
                borderRadius: '6px',
                background: (isLocality ? false : postDmEnabled) ? '#3E7545' : '#FDF8F0',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.2s ease',
              }}>
                {(isLocality ? false : postDmEnabled) && (
                  <svg width="12" height="12" viewBox="0 0 12 12">
                    <path d="M 2 6 L 5 9 L 10 3" fill="none" stroke="#FDF8F0" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                )}
              </div>
              <input
                type="checkbox"
                checked={isLocality ? false : postDmEnabled}
                onChange={(e) => setPostDmEnabled(e.target.checked)}
                disabled={isLocality}
                style={{ display: 'none' }}
              />
              Allow DM replies
              {isLocality && <span style={{ color: '#C4654A', fontSize: '0.75rem', fontWeight: 600 }}>(disabled for local)</span>}
            </label>
          </div>
        )}

        {/* Status */}
        {postStatus && (
          <div style={{
            fontSize: '0.88rem',
            marginBottom: '16px',
            color: postStatus.includes('sea') ? '#3E7545' : '#C4654A',
            fontWeight: 600,
            fontFamily: '"Fredoka", sans-serif',
          }}>
            {postStatus}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={onPost}
            disabled={postLoading || !postContent.trim()}
            className="btn btn-primary"
            style={{
              flex: 1,
              opacity: (postLoading || !postContent.trim()) ? 0.5 : 1,
            }}
          >
            {postLoading ? '🍾 Throwing…' : '🌊 Throw bottle'}
          </button>
          <button onClick={onClose} className="btn btn-ghost" style={{ borderColor: '#C4654A', color: '#C4654A' }}>
            ✕
          </button>
        </div>
      </div>
    </div>
  )
}
