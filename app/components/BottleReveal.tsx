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

type BottleRevealProps = {
  bottle: Bottle
  reaction: string | null
  onReact: (type: string) => void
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

export default function BottleReveal({
  bottle, reaction, onReact, onRelease,
  dmMessage, setDmMessage, onSendDm, dmStatus,
  onBlock, blockStatus, reportReason, setReportReason, onReport, reportStatus,
}: BottleRevealProps) {
  const [showDmReply, setShowDmReply] = useState(false)
  const [showSafety, setShowSafety] = useState(false)

  const reactions = [
    { type: 'happy', emoji: '🙂', label: 'Happy' },
    { type: 'sad', emoji: '😢', label: 'Sad' },
    { type: 'amazed', emoji: '😲', label: 'Amazed' },
  ]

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
        onClick={onRelease}
      />

      {/* Paper scroll card */}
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
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <span style={{
            padding: '4px 14px',
            borderRadius: '20px',
            fontSize: '0.78rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            background: 'rgba(62, 117, 69, 0.12)',
            color: '#3E7545',
            border: '2px solid rgba(62, 117, 69, 0.25)',
            fontFamily: '"Fredoka", sans-serif',
          }}>
            {bottle.tag}
          </span>
          <span style={{ fontSize: '0.82rem', color: '#8B7560' }}>
            {bottle.region_type !== 'global' && `${bottle.region_value} · `}
            {new Date(bottle.created_at).toLocaleDateString()}
          </span>
        </div>

        {/* Content */}
        <div style={{
          fontSize: '1.05rem',
          lineHeight: '1.85',
          marginBottom: '28px',
          whiteSpace: 'pre-wrap',
          color: '#3A2A1A',
          fontWeight: 500,
        }}>
          {bottle.content}
        </div>

        {/* Reactions */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
          {reactions.map((r) => (
            <button
              key={r.type}
              onClick={() => onReact(r.type)}
              disabled={reaction !== null}
              className="reaction-chip"
              style={{
                background: reaction === r.type ? 'rgba(58, 143, 133, 0.12)' : undefined,
                borderColor: reaction === r.type ? '#3A8F85' : undefined,
                color: reaction === r.type ? '#2C6E68' : undefined,
                fontWeight: reaction === r.type ? 700 : undefined,
                opacity: (reaction !== null && reaction !== r.type) ? 0.45 : 1,
              }}
            >
              {r.emoji} {r.label}
            </button>
          ))}
        </div>

        {/* DM reply */}
        {bottle.dm_enabled && (
          <div style={{ marginBottom: '24px' }}>
            {!showDmReply ? (
              <button
                onClick={() => setShowDmReply(true)}
                className="btn btn-ghost btn-sm"
              >
                ✉️ Send a reply
              </button>
            ) : (
              <div style={{
                padding: '16px',
                borderRadius: '14px',
                background: '#F5E6D0',
                border: '2px solid #E8D5B8',
              }}>
                <textarea
                  value={dmMessage}
                  onChange={(e) => setDmMessage(e.target.value)}
                  rows={3}
                  placeholder="Write a reply…"
                  style={{
                    width: '100%',
                    background: '#FDF8F0',
                    border: '2px solid #E8D5B8',
                    borderRadius: '10px',
                    color: '#3A2A1A',
                    fontFamily: '"Nunito", sans-serif',
                    fontSize: '0.9rem',
                    padding: '10px',
                    marginBottom: '12px',
                    resize: 'vertical',
                  }}
                />
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <button onClick={onSendDm} className="btn btn-primary btn-sm">Send</button>
                  <button onClick={() => setShowDmReply(false)} className="btn btn-ghost btn-sm">Cancel</button>
                  {dmStatus && <span style={{ fontSize: '0.82rem', color: dmStatus === 'Sent!' ? '#3E7545' : '#D4956A', fontWeight: 600 }}>{dmStatus}</span>}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Divider */}
        <div style={{ height: '2px', background: 'linear-gradient(90deg, transparent, #E8D5B8, transparent)', margin: '20px 0' }} />

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button onClick={onRelease} className="btn btn-primary btn-sm" style={{ background: '#3A8F85', borderColor: '#2C6E68' }}>
            🌊 Release
          </button>
          <button
            onClick={() => setShowSafety(!showSafety)}
            className="btn-icon"
            title="Options"
            style={{ fontSize: '1.1rem' }}
          >
            ⚙️
          </button>
        </div>

        {/* Safety */}
        {showSafety && (
          <div style={{
            marginTop: '16px',
            padding: '16px',
            borderRadius: '14px',
            background: 'rgba(196, 101, 74, 0.06)',
            border: '2px solid rgba(196, 101, 74, 0.15)',
          }}>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button onClick={onBlock} className="btn btn-danger btn-sm">🚫 Block</button>
              {blockStatus && <span style={{ fontSize: '0.8rem', color: '#C4654A', fontWeight: 600 }}>{blockStatus}</span>}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Reason…"
                style={{ flex: 1, borderRadius: '10px', fontSize: '0.85rem', padding: '8px 12px' }}
              />
              <button onClick={onReport} className="btn btn-danger btn-sm">Report</button>
            </div>
            {reportStatus && <span style={{ fontSize: '0.8rem', color: '#D4956A', marginTop: '8px', display: 'block', fontWeight: 600 }}>{reportStatus}</span>}
          </div>
        )}
      </div>
    </div>
  )
}
