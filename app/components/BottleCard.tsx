'use client'

import { useState } from 'react'

type Bottle = {
  id: string
  author_id: string
  content: string
  tag: string
  region_type: string
  region_value: string
  dm_enabled: boolean
  created_at: string
}

type BottleCardProps = {
  bottle: Bottle
  reaction: string | null
  onReact: (type: string) => void
  onCatchAnother: () => void
  // DM
  dmMessage: string
  setDmMessage: (v: string) => void
  onSendDm: () => void
  dmStatus: string
  // Safety
  onBlock: () => void
  blockStatus: string
  reportReason: string
  setReportReason: (v: string) => void
  onReport: () => void
  reportStatus: string
}

export default function BottleCard({
  bottle,
  reaction,
  onReact,
  onCatchAnother,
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
}: BottleCardProps) {
  const [showSafety, setShowSafety] = useState(false)
  const [showDmReply, setShowDmReply] = useState(false)

  const reactions = [
    { type: 'happy', emoji: '🙂', label: 'Happy' },
    { type: 'sad', emoji: '😢', label: 'Sad' },
    { type: 'amazed', emoji: '🥺', label: 'Amazed' },
  ]

  return (
    <div className="animate-drift-in" style={{ width: '100%', maxWidth: '560px' }}>
      <div className="paper-card" style={{ padding: '32px', overflow: 'hidden' }}>
        {/* Tag badge + timestamp */}
        <div className="animate-fade-up" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '20px',
        }}>
          <span className="tag-badge">{bottle.tag}</span>
          <span style={{ fontSize: '0.78rem', color: '#8B7560', fontWeight: 500 }}>
            {bottle.region_type !== 'global' && `${bottle.region_value} · `}
            {new Date(bottle.created_at).toLocaleDateString()}
          </span>
        </div>

        {/* Content */}
        <div className="animate-fade-up" style={{
          fontSize: '1.05rem',
          lineHeight: '1.8',
          color: '#3A2A1A',
          marginBottom: '28px',
          whiteSpace: 'pre-wrap',
          fontWeight: 500,
          animationDelay: '0.1s',
        }}>
          {bottle.content}
        </div>

        {/* Reactions */}
        <div className="animate-fade-up" style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '20px',
          animationDelay: '0.2s',
        }}>
          {reactions.map((r) => (
            <button
              key={r.type}
              onClick={() => onReact(r.type)}
              className={`reaction-chip ${reaction === r.type ? 'active' : ''}`}
              disabled={reaction !== null}
            >
              <span>{r.emoji}</span>
              <span>{r.label}</span>
            </button>
          ))}
        </div>

        {/* DM toggle + reply area */}
        {bottle.dm_enabled && (
          <div className="animate-fade-up" style={{ marginBottom: '16px', animationDelay: '0.25s' }}>
            {!showDmReply ? (
              <button
                onClick={() => setShowDmReply(true)}
                className="btn btn-ghost btn-sm"
              >
                ✉️ Send a reply
              </button>
            ) : (
              <div className="animate-slide-up" style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                padding: '16px',
                borderRadius: '14px',
                background: '#F5E6D0',
                border: '2px solid #E8D5B8',
              }}>
                <textarea
                  value={dmMessage}
                  onChange={(e) => setDmMessage(e.target.value)}
                  rows={3}
                  placeholder="Write a reply (max 200 words)…"
                  style={{ resize: 'vertical', fontSize: '0.9rem' }}
                />
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <button onClick={onSendDm} className="btn btn-primary btn-sm">
                    Send
                  </button>
                  <button
                    onClick={() => setShowDmReply(false)}
                    className="btn btn-ghost btn-sm"
                  >
                    Cancel
                  </button>
                  {dmStatus && (
                    <span style={{
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      color: dmStatus === 'Sent!'
                        ? '#3E7545'
                        : '#D4956A',
                    }}>
                      {dmStatus}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <hr className="divider" />

        {/* Bottom actions */}
        <div className="animate-fade-up" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          animationDelay: '0.3s',
        }}>
          <button onClick={onCatchAnother} className="btn btn-primary btn-sm">
            🌊 Release — catch another
          </button>

          <button
            onClick={() => setShowSafety(!showSafety)}
            className="btn-icon"
            title="More options"
            style={{ fontSize: '1.1rem' }}
          >
            ⚙️
          </button>
        </div>

        {/* Safety panel (block/report) */}
        {showSafety && (
          <div className="animate-slide-up" style={{
            marginTop: '16px',
            padding: '16px',
            borderRadius: '14px',
            background: 'rgba(196, 101, 74, 0.06)',
            border: '2px solid rgba(196, 101, 74, 0.15)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button onClick={onBlock} className="btn btn-danger btn-sm">
                🚫 Block this person
              </button>
              {blockStatus && (
                <span style={{ fontSize: '0.82rem', color: '#C4654A', fontWeight: 600 }}>
                  {blockStatus}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="Why are you reporting this?"
                  style={{ flex: 1 }}
                />
                <button onClick={onReport} className="btn btn-danger btn-sm">
                  Report
                </button>
              </div>
              {reportStatus && (
                <span style={{ fontSize: '0.82rem', color: '#D4956A', fontWeight: 600 }}>
                  {reportStatus}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
