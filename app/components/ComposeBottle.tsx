'use client'

import { useState } from 'react'
import RegionPicker from './RegionPicker'

type ComposeBottleProps = {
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
}

export default function ComposeBottle({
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
  onPost,
  postLoading,
  postStatus,
}: ComposeBottleProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [splashAnim, setSplashAnim] = useState(false)

  const tags = [
    { value: 'joke', label: '😄 Joke' },
    { value: 'story', label: '📖 Story' },
    { value: 'poem', label: '✨ Poem' },
    { value: 'confession', label: '🤫 Confession' },
    { value: 'other', label: '💭 Other' },
  ]

  function handlePost() {
    setSplashAnim(true)
    onPost()
    setTimeout(() => setSplashAnim(false), 600)
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="btn btn-ghost"
        style={{
          padding: '14px 28px',
          fontSize: '0.95rem',
          borderStyle: 'dashed',
          borderColor: 'rgba(62, 117, 69, 0.3)',
          color: '#3E7545',
        }}
      >
        ✍️ Write your own
      </button>
    )
  }

  return (
    <div className="paper-card animate-slide-up" style={{
      width: '100%',
      maxWidth: '560px',
      padding: '28px',
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '20px',
      }}>
        <h2 className="text-gradient" style={{
          margin: 0,
          fontSize: '1.15rem',
          fontWeight: 700,
          fontFamily: '"Fredoka", sans-serif',
        }}>
          ✍️ Write your own
        </h2>
        <button
          onClick={() => setIsOpen(false)}
          className="btn-icon"
          style={{ fontSize: '1.2rem' }}
        >
          ✕
        </button>
      </div>

      {/* Text area */}
      <textarea
        value={postContent}
        onChange={(e) => setPostContent(e.target.value)}
        rows={5}
        placeholder="Write your piece here…"
        style={{
          resize: 'vertical',
          fontSize: '1.05rem',
          lineHeight: '1.7',
          marginBottom: '20px',
          backgroundImage: 'repeating-linear-gradient(transparent, transparent 27px, #E8D5B8 27px, #E8D5B8 28px)',
          backgroundPositionY: '14px',
        }}
      />

      {/* Tag picker */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{
          display: 'block',
          fontSize: '0.82rem',
          fontWeight: 600,
          color: '#6B5440',
          marginBottom: '8px',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          fontFamily: '"Fredoka", sans-serif',
        }}>
          Category
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {tags.map((t) => (
            <button
              key={t.value}
              onClick={() => setPostTag(t.value)}
              className="paper-button"
              style={{
                padding: '6px 14px',
                fontSize: '0.82rem',
                ...(postTag === t.value ? {
                  background: '#3E7545',
                  color: '#FDF8F0',
                  borderColor: '#2D5A27',
                  boxShadow: '0 2px 0 #2D5A27',
                } : {}),
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Region picker */}
      <RegionPicker
        regionType={postRegionType}
        setRegionType={setPostRegionType}
        regionValue={postRegionValue}
        setRegionValue={setPostRegionValue}
        showTagFilter={false}
      />

      {/* DM toggle */}
      <label style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        marginTop: '16px',
        fontSize: '0.9rem',
        color: '#6B5440',
        cursor: 'pointer',
        userSelect: 'none',
        fontWeight: 500,
      }}>
        <input
          type="checkbox"
          checked={postDmEnabled}
          onChange={(e) => setPostDmEnabled(e.target.checked)}
          style={{
            width: '18px',
            height: '18px',
            accentColor: '#3A8F85',
            cursor: 'pointer',
          }}
        />
        Allow readers to DM me about this
      </label>

      <hr className="divider" />

      {/* Submit */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          onClick={handlePost}
          disabled={postLoading || !postContent.trim()}
          className={`btn btn-primary ${splashAnim ? 'animate-splash' : ''}`}
          style={{ flex: 'none' }}
        >
          {postLoading ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <span className="animate-bob" style={{ display: 'inline-block' }}>🍾</span>
              Sending…
            </span>
          ) : (
            '🌊 Throw it in the sea'
          )}
        </button>

        {postStatus && (
          <span style={{
            fontSize: '0.85rem',
            fontWeight: 600,
            color: postStatus.includes('sea')
              ? '#3E7545'
              : '#D4956A',
          }}>
            {postStatus}
          </span>
        )}
      </div>
    </div>
  )
}
