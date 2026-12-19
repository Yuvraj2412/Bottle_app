'use client'

import { useState } from 'react'
import CoverArt from '../CoverArt'
import {
  resolveAudioPlaybackUrl,
  reviewFestSubmission,
  rolloverFestWeek,
  updateFestWeekPrizes,
} from '../../../lib/festApi'
import type { FestSubmission, FestWeek, SubmissionStatus } from '../../../lib/festTypes'

type ModeratorQueuePanelProps = {
  moderatorId: string
  week: FestWeek | null
  submissions: FestSubmission[]
  approvedMusicCount: number
  approvedVideoCount: number
  onReviewed: () => Promise<void>
}

export default function ModeratorQueuePanel({
  moderatorId,
  week,
  submissions,
  approvedMusicCount,
  approvedVideoCount,
  onReviewed,
}: ModeratorQueuePanelProps) {
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [workingId, setWorkingId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState('')

  const [weekTitle, setWeekTitle] = useState(week?.title ?? '')
  const [prizeNote, setPrizeNote] = useState(week?.prize_pool_note ?? '')
  const [prize1st, setPrize1st] = useState(week?.prize_1st ?? '')
  const [prize2nd, setPrize2nd] = useState(week?.prize_2nd ?? '')
  const [prize3rd, setPrize3rd] = useState(week?.prize_3rd ?? '')
  const [nextWeekTitle, setNextWeekTitle] = useState('')
  const [managingWeek, setManagingWeek] = useState(false)

  const pending = submissions.filter((s) => s.status === 'pending')
  const reviewed = submissions.filter((s) => s.status !== 'pending')

  async function handleReview(sub: FestSubmission, status: SubmissionStatus) {
    setWorkingId(sub.id)
    setFeedback('')
    const { error } = await reviewFestSubmission({
      submissionId: sub.id,
      moderatorId,
      status,
      reviewNote: notes[sub.id],
    })

    if (error) {
      setFeedback(error)
    } else {
      setFeedback(`Updated "${sub.title}" to ${status}.`)
      await onReviewed()
    }
    setWorkingId(null)
  }

  async function handleSavePrizes(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setManagingWeek(true)
    setFeedback('')
    const { error } = await updateFestWeekPrizes({
      title: weekTitle,
      prizePoolNote: prizeNote,
      prize1st,
      prize2nd,
      prize3rd,
    })
    setFeedback(error || 'Updated active fest week & prize pool!')
    setManagingWeek(false)
    if (!error) await onReviewed()
  }

  async function handleRollover() {
    if (!week) return
    const ok = window.confirm(
      `Archive Week ${week.week_number} winners (1st/2nd/3rd) to the Hall of Fame and launch Week ${week.week_number + 1}?`
    )
    if (!ok) return

    setManagingWeek(true)
    setFeedback('')
    const { error } = await rolloverFestWeek({
      nextTitle: nextWeekTitle,
      prizePoolNote: prizeNote,
      prize1st,
      prize2nd,
      prize3rd,
    })
    setManagingWeek(false)
    if (error) {
      setFeedback(error)
    } else {
      setNextWeekTitle('')
      setFeedback(`Archived Week ${week.week_number} winners and launched Week ${week.week_number + 1}!`)
      await onReviewed()
    }
  }

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="paper-card" style={{ padding: '18px 20px' }}>
        <h2 style={{ margin: '0 0 6px', fontSize: '1.2rem', color: '#251B14' }}>
          🛡️ Moderator Review — Unlimited Indie Curation
        </h2>
        <p style={{ margin: '0 0 10px', fontSize: '0.84rem', color: '#594738' }}>
          Approve genuine indie artists (no cap on weekly approved entries — community votes decide
          the Top 10 Leaderboard) and reject spam, duplicate, or production-house entries.
        </p>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', fontSize: '0.78rem' }}>
          <span className="paper-button" style={{ cursor: 'default', padding: '5px 10px' }}>
            Music approved: {approvedMusicCount}
          </span>
          <span className="paper-button" style={{ cursor: 'default', padding: '5px 10px' }}>
            Video approved: {approvedVideoCount}
          </span>
          <span className="paper-button" style={{ cursor: 'default', padding: '5px 10px' }}>
            Pending review: {pending.length}
          </span>
        </div>
      </div>

      {feedback && (
        <div
          className="paper-card"
          style={{
            padding: '10px 14px',
            fontSize: '0.84rem',
            fontWeight: 700,
            color: '#2C6E68',
          }}
        >
          {feedback}
        </div>
      )}

      {pending.length === 0 ? (
        <div className="paper-card" style={{ padding: '24px', textAlign: 'center', color: '#6B5440' }}>
          No pending submissions right now.
        </div>
      ) : (
        pending.map((sub) => (
          <div key={sub.id} className="paper-card" style={{ padding: '18px 20px' }}>
            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <CoverArt
                src={sub.cover_url}
                alt={`${sub.title} cover`}
                size={58}
                fallbackEmoji={sub.category === 'music' ? '🎵' : '🎬'}
              />
              <div style={{ flex: 1, minWidth: '220px' }}>
                <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#3A8F85' }}>
                  {sub.category === 'music' ? 'MUSIC' : 'SHORT FILM'} • {sub.media_source.toUpperCase()}
                </div>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: '#221A13' }}>
                  {sub.title} — {sub.artist_name}
                </div>
                {sub.description && (
                  <p style={{ margin: '6px 0', fontSize: '0.82rem', color: '#6B5440' }}>
                    {sub.description}
                  </p>
                )}

                {sub.category === 'music' ? (
                  <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <audio
                      controls
                      preload="none"
                      src={resolveAudioPlaybackUrl(sub.media_url)}
                      style={{ width: '100%', height: '36px' }}
                    />
                    <a
                      href={sub.media_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#2C6E68', fontWeight: 700, fontSize: '0.78rem' }}
                    >
                      Open submitted audio link ↗
                    </a>
                  </div>
                ) : (
                  <div style={{ marginTop: '6px', fontSize: '0.8rem' }}>
                    <a
                      href={sub.media_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#2C6E68', fontWeight: 700 }}
                    >
                      Open submitted video URL ↗
                    </a>
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    gap: '8px',
                    marginTop: '12px',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                  }}
                >
                  <input
                    type="text"
                    value={notes[sub.id] ?? ''}
                    onChange={(e) => setNotes((prev) => ({ ...prev, [sub.id]: e.target.value }))}
                    placeholder="Optional moderator note…"
                    style={{ flex: 1, minWidth: '180px', padding: '8px 12px', fontSize: '0.82rem' }}
                  />
                  <button
                    type="button"
                    disabled={workingId === sub.id}
                    onClick={() => void handleReview(sub, 'approved')}
                    className="btn btn-primary btn-sm"
                  >
                    ✓ Approve
                  </button>
                  <button
                    type="button"
                    disabled={workingId === sub.id}
                    onClick={() => void handleReview(sub, 'rejected')}
                    className="btn btn-danger btn-sm"
                  >
                    ✕ Reject
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))
      )}

      {reviewed.length > 0 && (
        <div className="paper-card" style={{ padding: '16px 20px' }}>
          <h3 style={{ margin: '0 0 10px', fontSize: '0.92rem', color: '#3A2A1A' }}>
            Already Reviewed ({reviewed.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {reviewed.map((sub) => (
              <div
                key={sub.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '0.82rem',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  background: '#FDF8F0',
                  border: '1px solid #D4BC9C',
                  flexWrap: 'wrap',
                }}
              >
                <span>
                  {sub.category === 'music' ? '🎵' : '🎬'} <strong>{sub.title}</strong> by{' '}
                  {sub.artist_name} — <em>{sub.status}</em>
                </span>
                <button
                  type="button"
                  disabled={workingId === sub.id}
                  onClick={() =>
                    void handleReview(sub, sub.status === 'approved' ? 'rejected' : 'approved')
                  }
                  className="btn btn-ghost btn-sm"
                >
                  Switch to {sub.status === 'approved' ? 'Rejected' : 'Approved'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Week & Prize Pool Manager */}
      {week && (
        <form
          onSubmit={handleSavePrizes}
          className="paper-card"
          style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <h3 style={{ margin: 0, fontSize: '1rem', color: '#3A2A1A' }}>
            🏆 Week {week.week_number} Prize Pool &amp; Weekly Rollover
          </h3>
          <input
            type="text"
            value={weekTitle}
            onChange={(e) => setWeekTitle(e.target.value)}
            placeholder="Active Week Title"
          />
          <textarea
            rows={2}
            value={prizeNote}
            onChange={(e) => setPrizeNote(e.target.value)}
            placeholder="Prize pool announcement…"
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '8px' }}>
            <input type="text" value={prize1st} onChange={(e) => setPrize1st(e.target.value)} placeholder="1st Place Prize" />
            <input type="text" value={prize2nd} onChange={(e) => setPrize2nd(e.target.value)} placeholder="2nd Place Prize" />
            <input type="text" value={prize3rd} onChange={(e) => setPrize3rd(e.target.value)} placeholder="3rd Place Prize" />
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="submit" disabled={managingWeek} className="btn btn-primary btn-sm">
              Save Week &amp; Prizes
            </button>
            <input
              type="text"
              value={nextWeekTitle}
              onChange={(e) => setNextWeekTitle(e.target.value)}
              placeholder={`Optional title for Week ${week.week_number + 1}…`}
              style={{ flex: 1, minWidth: '200px', padding: '8px 12px', fontSize: '0.82rem' }}
            />
            <button
              type="button"
              disabled={managingWeek}
              onClick={handleRollover}
              className="paper-button"
              style={{ background: '#D4956A', color: '#FDF8F0', borderColor: '#A67B52' }}
            >
              Archive Winners &amp; Start Week {week.week_number + 1} →
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
