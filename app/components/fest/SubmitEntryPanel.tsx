'use client'

import Link from 'next/link'
import { useState } from 'react'
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_UPLOAD_BYTES,
  extractGoogleDriveFileId,
  isGoogleDriveFolderUrl,
  isValidHttpUrl,
  parseVideoEmbedUrl,
  submitFestEntry,
  uploadFestMediaFile,
  validateDirectAudioUrl,
  withdrawPendingSubmission,
} from '../../../lib/festApi'
import type { FestCategory, FestSubmission, FestWeek, MediaSource } from '../../../lib/festTypes'

type SubmitEntryPanelProps = {
  week: FestWeek | null
  userId: string | null
  approvedMusicCount: number
  approvedVideoCount: number
  mySubmissions: FestSubmission[]
  onSubmitted: () => Promise<void>
}

export default function SubmitEntryPanel({
  week,
  userId,
  approvedMusicCount,
  approvedVideoCount,
  mySubmissions,
  onSubmitted,
}: SubmitEntryPanelProps) {
  const [category, setCategory] = useState<FestCategory>('music')
  const [artistName, setArtistName] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const [mediaUrlInput, setMediaUrlInput] = useState('')

  const [coverMode, setCoverMode] = useState<'upload' | 'link'>('upload')
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [coverUrlInput, setCoverUrlInput] = useState('')

  const [indiePledge, setIndiePledge] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [isError, setIsError] = useState(false)

  const existingInCategory = mySubmissions.find((s) => s.category === category)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!userId || !week) return

    setStatusMessage('')
    setIsError(false)

    if (!indiePledge) {
      setIsError(true)
      setStatusMessage('Please confirm the Free Indie & Zero-Production-House pledge.')
      return
    }

    let finalMediaUrl = ''
    let finalMediaSource: MediaSource = 'direct_url'

    const raw = mediaUrlInput.trim()
    if (!raw) {
      setIsError(true)
      setStatusMessage(
        category === 'music'
          ? 'Please paste your song link (Google Drive share link, Dropbox, or direct audio URL).'
          : 'Please paste your short film link (Google Drive share link, YouTube, Vimeo, or video URL).'
      )
      return
    }
    if (isGoogleDriveFolderUrl(raw)) {
      setIsError(true)
      setStatusMessage('Please share the specific Google Drive file link ("Anyone with the link"), not a folder URL.')
      return
    }

    if (category === 'video') {
      const embed = parseVideoEmbedUrl(raw)
      if (embed) {
        finalMediaUrl = embed.embedUrl
        finalMediaSource = embed.source
      } else if (isValidHttpUrl(raw)) {
        finalMediaUrl = raw
        finalMediaSource = 'direct_url'
      } else {
        setIsError(true)
        setStatusMessage('Please enter a valid Google Drive, YouTube, Vimeo, or http(s) video URL.')
        return
      }
    } else {
      const audioErr = validateDirectAudioUrl(raw)
      if (audioErr) {
        setIsError(true)
        setStatusMessage(audioErr)
        return
      }
      finalMediaUrl = raw
      finalMediaSource = 'direct_url'
    }

    let finalCoverUrl = ''
    if (coverMode === 'upload') {
      if (coverFile) {
        if (!ALLOWED_IMAGE_MIME_TYPES.has(coverFile.type.toLowerCase())) {
          setIsError(true)
          setStatusMessage('Cover image or logo must be a PNG, JPG, or WebP file.')
          return
        }
        if (coverFile.size > MAX_IMAGE_UPLOAD_BYTES) {
          setIsError(true)
          setStatusMessage('Cover art / logo image stored in Supabase must be 1 MB or smaller.')
          return
        }
      } else if (category === 'music') {
        setIsError(true)
        setStatusMessage('Please upload your cover art or artist logo (max 1 MB) for Bottle Radio.')
        return
      }
    } else {
      const rawCover = coverUrlInput.trim()
      if (!rawCover && category === 'music') {
        setIsError(true)
        setStatusMessage('Cover art / logo is required for Music submissions.')
        return
      }
      if (rawCover && !isValidHttpUrl(rawCover)) {
        setIsError(true)
        setStatusMessage('Please enter a valid http(s) cover art image URL.')
        return
      }
      if (rawCover && rawCover.includes('drive.google.com') && !extractGoogleDriveFileId(rawCover)) {
        setIsError(true)
        setStatusMessage('Please paste a valid Google Drive image file link.')
        return
      }
      finalCoverUrl = rawCover
    }

    setSubmitting(true)
    try {
      if (coverMode === 'upload' && coverFile) {
        finalCoverUrl = await uploadFestMediaFile(userId, 'cover', coverFile)
      }

      const { error } = await submitFestEntry({
        week_id: week.id,
        artist_id: userId,
        category,
        artist_name: artistName,
        title,
        description,
        media_source: finalMediaSource,
        media_url: finalMediaUrl,
        cover_url: finalCoverUrl,
        indie_pledge: indiePledge,
      })

      if (error) {
        setIsError(true)
        setStatusMessage(error)
      } else {
        setIsError(false)
        setStatusMessage(
          'Submitted for moderator review! Once approved, it enters the Weekly Billboard (and Bottle Radio for music).'
        )
        setTitle('')
        setDescription('')
        setMediaUrlInput('')
        setCoverFile(null)
        setCoverUrlInput('')
        setIndiePledge(false)
        await onSubmitted()
      }
    } catch (err: unknown) {
      setIsError(true)
      setStatusMessage(err instanceof Error ? err.message : 'Upload failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleWithdraw(id: string) {
    const { error } = await withdrawPendingSubmission(id)
    if (error) {
      setIsError(true)
      setStatusMessage(error)
    } else {
      setIsError(false)
      setStatusMessage('Pending submission withdrawn.')
      await onSubmitted()
    }
  }

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Rules Card */}
      <div className="paper-card" style={{ padding: '20px 22px' }}>
        <h2 style={{ margin: '0 0 8px', fontSize: '1.25rem', color: '#251B14' }}>
          Submit Your Art — Unlimited Free Indie Entry
        </h2>
        <p style={{ margin: '0 0 12px', fontSize: '0.86rem', color: '#594738', lineHeight: 1.55 }}>
          Any independent artist can submit for free — there is no cap on entries. Every approved
          song automatically joins the live <strong>Bottle Radio</strong> playlist with your cover art
          and artist name, and the community votes to rank the <strong>Top 10 Weekly Billboard</strong>.
          No production-house deals, no entry fees, no view-count gaming.
        </p>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', fontSize: '0.78rem' }}>
          <span
            className="paper-button"
            style={{ cursor: 'default', padding: '5px 11px', fontSize: '0.75rem' }}
          >
            🎵 Music Approved: {approvedMusicCount} (Unlimited · Top 10 Chart)
          </span>
          <span
            className="paper-button"
            style={{ cursor: 'default', padding: '5px 11px', fontSize: '0.75rem' }}
          >
            🎬 Short Films Approved: {approvedVideoCount} (Unlimited · Top 10 Chart)
          </span>
        </div>
      </div>

      {/* Existing user submissions for this week */}
      {mySubmissions.length > 0 && (
        <div className="paper-card" style={{ padding: '18px 20px' }}>
          <h3 style={{ margin: '0 0 10px', fontSize: '0.96rem', color: '#3A2A1A' }}>
            Your Submissions This Week
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {mySubmissions.map((sub) => (
              <div
                key={sub.id}
                style={{
                  padding: '10px 12px',
                  borderRadius: '10px',
                  background: '#FDF8F0',
                  border: '1.5px solid #D4BC9C',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#221A13' }}>
                    {sub.category === 'music' ? '🎵' : '🎬'} {sub.title} — {sub.artist_name}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#6B5440', marginTop: '2px' }}>
                    Status:{' '}
                    <strong
                      style={{
                        color:
                          sub.status === 'approved'
                            ? '#3E7545'
                            : sub.status === 'rejected'
                              ? '#C4654A'
                              : '#A67B52',
                      }}
                    >
                      {sub.status.toUpperCase()}
                    </strong>
                    {sub.review_note ? ` • ${sub.review_note}` : ''}
                  </div>
                </div>
                {sub.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => void handleWithdraw(sub.id)}
                    className="btn btn-danger btn-sm"
                  >
                    Withdraw
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {!userId ? (
        <div className="paper-card" style={{ padding: '32px 24px', textAlign: 'center' }}>
          <p style={{ margin: '0 0 14px', fontSize: '0.95rem', color: '#6B5440', fontWeight: 600 }}>
            Log in with your Bottle account to upload your track or short film.
          </p>
          <Link href="/login" className="btn btn-primary" style={{ textDecoration: 'none' }}>
            Log in / Sign up →
          </Link>
        </div>
      ) : !week ? (
        <div className="paper-card" style={{ padding: '24px', color: '#6B5440' }}>
          No active fest week is open right now.
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="paper-card"
          style={{
            padding: '22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          {/* Category Picker */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '0.82rem',
                fontWeight: 700,
                color: '#6B5440',
                marginBottom: '8px',
                fontFamily: 'var(--font-heading), Georgia, serif',
              }}
            >
              Category
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {(['music', 'video'] as FestCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat)
                    setMediaUrlInput('')
                    setStatusMessage('')
                  }}
                  className="paper-button"
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    ...(category === cat
                      ? {
                          background: '#3A8F85',
                          color: '#FDF8F0',
                          borderColor: '#2C6E68',
                          boxShadow: '0 2px 0 #2C6E68',
                        }
                      : {}),
                  }}
                >
                  {cat === 'music' ? '🎵 Music (Radio + Billboard)' : '🎬 Short Film (Video Billboard)'}
                </button>
              ))}
            </div>
          </div>

          {existingInCategory && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '10px',
                background: '#FDF3D7',
                border: '1.5px solid #D4956A',
                fontSize: '0.82rem',
                color: '#8C5319',
                fontWeight: 600,
              }}
            >
              You already have a <strong>{existingInCategory.status}</strong> entry in{' '}
              {category === 'music' ? 'Music' : 'Short Films'} this week (1 submission per artist
              per category/week).
            </div>
          )}

          {/* Artist & Title */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '12px',
            }}
          >
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: '#6B5440',
                  marginBottom: '6px',
                  fontFamily: 'var(--font-heading), Georgia, serif',
                }}
              >
                Indie Artist / Filmmaker Name
              </label>
              <input
                type="text"
                value={artistName}
                onChange={(e) => setArtistName(e.target.value)}
                placeholder="e.g. River & Pine"
                maxLength={80}
                required
              />
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: '#6B5440',
                  marginBottom: '6px',
                  fontFamily: 'var(--font-heading), Georgia, serif',
                }}
              >
                {category === 'music' ? 'Song Title' : 'Short Film Title'}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={category === 'music' ? 'e.g. Midnight Harbor' : 'e.g. Paper Boat'}
                maxLength={120}
                required
              />
            </div>
          </div>

          {/* Media External / Drive Link (Songs & Short Films stay externally hosted) */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '0.82rem',
                fontWeight: 700,
                color: '#6B5440',
                fontFamily: 'var(--font-heading), Georgia, serif',
                marginBottom: '6px',
              }}
            >
              {category === 'music'
                ? 'Song File Link (Google Drive / Dropbox / Direct Audio URL)'
                : 'Short Film Link (Google Drive / YouTube / Vimeo / Video URL)'}
            </label>
            <input
              type="url"
              value={mediaUrlInput}
              onChange={(e) => setMediaUrlInput(e.target.value)}
              placeholder={
                category === 'music'
                  ? 'https://drive.google.com/file/d/.../view?usp=sharing'
                  : 'https://drive.google.com/file/d/.../view?usp=sharing or YouTube/Vimeo URL'
              }
              required
            />
            <p style={{ margin: '5px 0 0', fontSize: '0.73rem', color: '#7D6A59', lineHeight: 1.4 }}>
              Host your {category === 'music' ? 'song (MP3/WAV/M4A)' : 'short film video'} on Google
              Drive (set sharing to <strong>&ldquo;Anyone with the link&rdquo;</strong>) or paste a
              playable file/video link. Only cover images &amp; logos are stored in Supabase.
            </p>
          </div>

          {/* Cover Art / Artist Logo / Film Poster (Supabase 1 MB limit) */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                marginBottom: '8px',
                flexWrap: 'wrap',
              }}
            >
              <label
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: '#6B5440',
                  fontFamily: 'var(--font-heading), Georgia, serif',
                }}
              >
                {category === 'music'
                  ? 'Cover Art / Logo (Required — Max 1 MB)'
                  : 'Film Poster / Creator Logo (Optional — Max 1 MB)'}
              </label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() => setCoverMode('upload')}
                  className="paper-button"
                  style={{
                    padding: '4px 10px',
                    fontSize: '0.72rem',
                    ...(coverMode === 'upload'
                      ? { background: '#3A8F85', color: '#FDF8F0', borderColor: '#2C6E68' }
                      : {}),
                  }}
                >
                  Upload Image / Logo (≤ 1 MB)
                </button>
                <button
                  type="button"
                  onClick={() => setCoverMode('link')}
                  className="paper-button"
                  style={{
                    padding: '4px 10px',
                    fontSize: '0.72rem',
                    ...(coverMode === 'link'
                      ? { background: '#3A8F85', color: '#FDF8F0', borderColor: '#2C6E68' }
                      : {}),
                  }}
                >
                  Image URL
                </button>
              </div>
            </div>

            {coverMode === 'upload' ? (
              <div>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    const picked = e.target.files?.[0] ?? null
                    if (picked && picked.size > MAX_IMAGE_UPLOAD_BYTES) {
                      setIsError(true)
                      setStatusMessage('Cover image or logo must be 1 MB or smaller.')
                      setCoverFile(null)
                      e.target.value = ''
                      return
                    }
                    setIsError(false)
                    if (statusMessage.includes('1 MB')) setStatusMessage('')
                    setCoverFile(picked)
                  }}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '12px',
                    border: '2px dashed #C4A67A',
                    background: '#F9F0E3',
                    fontSize: '0.84rem',
                  }}
                />
                <p style={{ margin: '5px 0 0', fontSize: '0.72rem', color: '#7D6A59' }}>
                  PNG, JPG, or WebP stored in Supabase (strictly 1 MB max).
                </p>
              </div>
            ) : (
              <input
                type="text"
                value={coverUrlInput}
                onChange={(e) => setCoverUrlInput(e.target.value)}
                placeholder="https://.../cover-or-logo.png"
              />
            )}
          </div>

          {/* Description */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '0.82rem',
                fontWeight: 700,
                color: '#6B5440',
                marginBottom: '6px',
                fontFamily: 'var(--font-heading), Georgia, serif',
              }}
            >
              Story Behind This {category === 'music' ? 'Track' : 'Short Film'}
            </label>
            <textarea
              rows={3}
              maxLength={600}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell listeners about your indie creation…"
            />
          </div>

          {/* Anti-Cheat & Free Indie Pledge */}
          <label
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              padding: '12px',
              borderRadius: '12px',
              background: '#F9F0E3',
              border: '1.5px solid #D4BC9C',
              cursor: 'pointer',
              fontSize: '0.82rem',
              color: '#3A2A1A',
              lineHeight: 1.45,
            }}
          >
            <input
              type="checkbox"
              checked={indiePledge}
              onChange={(e) => setIndiePledge(e.target.checked)}
              style={{ marginTop: '3px', width: '16px', height: '16px', flexShrink: 0 }}
            />
            <span>
              <strong>Indie &amp; Fair Play Pledge:</strong> I created this work independently
              (no commercial production-house backing, no paid promotion or vote manipulation), and I
              agree to stream it for free on Bottle&apos;s community fest &amp; radio.
            </span>
          </label>

          {statusMessage && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '10px',
                fontSize: '0.84rem',
                fontWeight: 700,
                background: isError ? '#FCECE8' : '#EBF5EC',
                color: isError ? '#C4654A' : '#3E7545',
                border: `1.5px solid ${isError ? '#E6B3A8' : '#9FD1A5'}`,
              }}
            >
              {statusMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !!existingInCategory}
            className="btn btn-primary"
          >
            {submitting ? 'Uploading & Submitting…' : 'Submit Free Entry →'}
          </button>
        </form>
      )}
    </section>
  )
}
