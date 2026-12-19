import { supabase } from './supabaseClient'
import type {
  FestCategory,
  FestPageState,
  FestRankedEntry,
  FestSubmission,
  FestVoteMap,
  FestWeek,
  FestWeeklyWinner,
  MediaSource,
  SubmissionStatus,
} from './festTypes'

export const MAX_WEEKLY_SLOTS = 10
export const TOP_BILLBOARD_LIMIT = 10
export const FEST_MEDIA_BUCKET = 'fest-media'
export const MAX_IMAGE_UPLOAD_BYTES = 1 * 1024 * 1024 // 1 MB max for cover art / logos in Supabase Storage
export const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp'])

export function isFestSchemaMissing(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const err = error as { code?: string; message?: string; status?: number }
  return (
    err.code === 'PGRST205' ||
    err.code === '42P01' ||
    err.status === 404 ||
    (typeof err.message === 'string' &&
      (err.message.includes('schema cache') || err.message.includes('does not exist')))
  )
}

export function extractPostgrestError(error: unknown, fallback: string): string {
  if (!error || typeof error !== 'object') return fallback
  const err = error as { message?: string; details?: string; hint?: string }
  if (typeof err.message === 'string' && err.message.trim()) return err.message
  if (typeof err.details === 'string' && err.details.trim()) return err.details
  return fallback
}

export function extractGoogleDriveFileId(rawUrl: string): string | null {
  let parsed: URL
  try {
    parsed = new URL(rawUrl.trim())
  } catch {
    return null
  }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '')
  if (host !== 'drive.google.com' && host !== 'docs.google.com') return null

  const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/)
  if (fileMatch?.[1]) return fileMatch[1]

  const idParam = parsed.searchParams.get('id')
  if (idParam && /^[a-zA-Z0-9_-]{10,}$/.test(idParam)) return idParam

  return null
}

export function isGoogleDriveFolderUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim())
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '')
    return (host === 'drive.google.com' || host === 'docs.google.com') && /\/folders\//i.test(parsed.pathname)
  } catch {
    return false
  }
}

export function resolveAudioPlaybackUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim()
  if (!trimmed) return ''

  const driveId = extractGoogleDriveFileId(trimmed)
  if (driveId) {
    return `https://drive.google.com/uc?export=download&id=${driveId}`
  }

  try {
    const parsed = new URL(trimmed)
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '')
    if (host.endsWith('dropbox.com')) {
      parsed.searchParams.delete('dl')
      parsed.searchParams.set('raw', '1')
      return parsed.toString()
    }
  } catch {
    // Keep original string if malformed
  }

  return trimmed
}

export function resolveCoverImageUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim()
  if (!trimmed) return ''
  const driveId = extractGoogleDriveFileId(trimmed)
  if (driveId) {
    return `https://drive.google.com/thumbnail?id=${driveId}&sz=w800`
  }
  try {
    const parsed = new URL(trimmed)
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '')
    if (host.endsWith('dropbox.com')) {
      parsed.searchParams.delete('dl')
      parsed.searchParams.set('raw', '1')
      return parsed.toString()
    }
  } catch {
    // Keep original URL
  }
  return trimmed
}

/**
 * Validates and converts Google Drive, YouTube, or Vimeo links into safe HTTPS embed URLs.
 * Returns null if the link is a direct MP4/file URL or invalid.
 */
export function parseVideoEmbedUrl(rawUrl: string): { source: MediaSource; embedUrl: string } | null {
  let parsed: URL
  try {
    parsed = new URL(rawUrl.trim())
  } catch {
    return null
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '')

  const driveId = extractGoogleDriveFileId(rawUrl)
  if (driveId) {
    return { source: 'direct_url', embedUrl: `https://drive.google.com/file/d/${driveId}/preview` }
  }

  if (host === 'youtu.be') {
    const videoId = parsed.pathname.split('/').filter(Boolean)[0]
    if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return { source: 'youtube', embedUrl: `https://www.youtube.com/embed/${videoId}` }
    }
    return null
  }

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
    let videoId = parsed.searchParams.get('v')
    if (!videoId) {
      const parts = parsed.pathname.split('/').filter(Boolean)
      if ((parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') && parts[1]) {
        videoId = parts[1]
      }
    }
    if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return { source: 'youtube', embedUrl: `https://www.youtube.com/embed/${videoId}` }
    }
    return null
  }

  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const parts = parsed.pathname.split('/').filter(Boolean)
    const numericId = parts.reverse().find((seg) => /^\d{5,15}$/.test(seg))
    if (numericId) {
      return { source: 'vimeo', embedUrl: `https://player.vimeo.com/video/${numericId}` }
    }
    return null
  }

  return null
}

export function isValidHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim())
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

const NON_DIRECT_AUDIO_HOSTS = [
  'open.spotify.com',
  'spotify.com',
  'music.apple.com',
  'youtube.com',
  'youtu.be',
  'm.youtube.com',
  'soundcloud.com',
  'vimeo.com',
]

export function validateDirectAudioUrl(rawUrl: string): string | null {
  if (!isValidHttpUrl(rawUrl)) {
    return 'Please enter a valid http(s) Google Drive or direct audio file link.'
  }
  if (isGoogleDriveFolderUrl(rawUrl)) {
    return 'Google Drive folder links cannot be streamed. Please share the specific audio file link ("Anyone with the link").'
  }
  const host = new URL(rawUrl.trim()).hostname.toLowerCase().replace(/^www\./, '')
  if ((host === 'drive.google.com' || host === 'docs.google.com') && !extractGoogleDriveFileId(rawUrl)) {
    return 'Could not detect a Google Drive file ID. Share the specific file URL (drive.google.com/file/d/...).'
  }
  if (NON_DIRECT_AUDIO_HOSTS.includes(host)) {
    return 'Streaming-platform web pages (Spotify, Apple Music, YouTube) cannot play on Bottle Radio. Paste a Google Drive link or direct audio file URL (MP3/WAV/OGG/M4A).'
  }
  return null
}

export async function fetchRadioTracks(): Promise<{
  tracks: FestRankedEntry[]
  week: FestWeek | null
  setupRequired: boolean
  errorMessage: string | null
}> {
  const { data: week, error: weekError } = await supabase
    .from('fest_weeks')
    .select('*')
    .eq('is_active', true)
    .order('week_number', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (weekError) {
    if (isFestSchemaMissing(weekError)) {
      return { tracks: [], week: null, setupRequired: true, errorMessage: null }
    }
    return {
      tracks: [],
      week: null,
      setupRequired: false,
      errorMessage: extractPostgrestError(weekError, 'Could not load Bottle Radio.'),
    }
  }

  if (!week) {
    return { tracks: [], week: null, setupRequired: false, errorMessage: null }
  }

  const { data: subs, error: subsError } = await supabase
    .from('fest_submissions')
    .select('*')
    .eq('week_id', week.id)
    .eq('category', 'music')
    .eq('status', 'approved')
    .order('created_at', { ascending: true })

  if (subsError) {
    if (isFestSchemaMissing(subsError)) {
      return { tracks: [], week: week as FestWeek, setupRequired: true, errorMessage: null }
    }
    return {
      tracks: [],
      week: week as FestWeek,
      setupRequired: false,
      errorMessage: extractPostgrestError(subsError, 'Could not load radio tracks.'),
    }
  }

  const tracks: FestRankedEntry[] = ((subs ?? []) as FestSubmission[]).map((sub, idx) => ({
    ...sub,
    vote_count: 0,
    rank_position: idx + 1,
  }))

  return { tracks, week: week as FestWeek, setupRequired: false, errorMessage: null }
}

export async function fetchFestPageState(
  userId: string | null,
  isModerator: boolean
): Promise<FestPageState> {
  const empty: FestPageState = {
    setupRequired: false,
    week: null,
    approvedMusic: [],
    approvedVideo: [],
    mySubmissions: [],
    myVotes: {},
    moderationQueue: [],
    winners: [],
    errorMessage: null,
  }

  const { data: weekData, error: weekError } = await supabase
    .from('fest_weeks')
    .select('*')
    .eq('is_active', true)
    .order('week_number', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (weekError) {
    if (isFestSchemaMissing(weekError)) {
      return { ...empty, setupRequired: true }
    }
    return {
      ...empty,
      errorMessage: extractPostgrestError(weekError, 'Could not load Indie Fest.'),
    }
  }

  const week = (weekData as FestWeek | null) ?? null
  if (!week) return empty

  const [subsResult, scoresResult, votesResult, winnersResult] = await Promise.all([
    supabase
      .from('fest_submissions')
      .select('*')
      .eq('week_id', week.id)
      .order('created_at', { ascending: true }),
    supabase.rpc('get_fest_leaderboard', { p_week_id: week.id }),
    userId
      ? supabase
          .from('fest_votes')
          .select('category, submission_id')
          .eq('week_id', week.id)
          .eq('voter_id', userId)
      : Promise.resolve({ data: [], error: null }),
    supabase
      .from('fest_weekly_winners')
      .select('*')
      .order('week_number', { ascending: false })
      .order('rank_position', { ascending: true }),
  ])

  if (subsResult.error) {
    if (isFestSchemaMissing(subsResult.error)) {
      return { ...empty, week, setupRequired: true }
    }
    return {
      ...empty,
      week,
      errorMessage: extractPostgrestError(subsResult.error, 'Could not load submissions.'),
    }
  }

  const scoreMap = new Map<string, { vote_count: number; rank_position: number }>()
  if (!scoresResult.error && Array.isArray(scoresResult.data)) {
    for (const row of scoresResult.data as Array<{
      submission_id: string
      vote_count: number | string
      rank_position: number
    }>) {
      scoreMap.set(row.submission_id, {
        vote_count: Number(row.vote_count ?? 0),
        rank_position: Number(row.rank_position ?? 999),
      })
    }
  }

  const allSubs = (subsResult.data ?? []) as FestSubmission[]

  const rankCategory = (cat: FestCategory): FestRankedEntry[] => {
    const approved = allSubs.filter((s) => s.category === cat && s.status === 'approved')
    return approved
      .map((s) => {
        const stats = scoreMap.get(s.id)
        return {
          ...s,
          vote_count: stats?.vote_count ?? 0,
          rank_position: stats?.rank_position ?? 999,
        }
      })
      .sort((a, b) => {
        if (b.vote_count !== a.vote_count) return b.vote_count - a.vote_count
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      })
      .map((entry, idx) => ({
        ...entry,
        rank_position: idx + 1,
      }))
  }

  const myVotes: FestVoteMap = {}
  if (!votesResult.error && Array.isArray(votesResult.data)) {
    for (const v of votesResult.data as Array<{ category: FestCategory; submission_id: string }>) {
      myVotes[v.category] = v.submission_id
    }
  }

  const winners =
    !winnersResult.error && Array.isArray(winnersResult.data)
      ? (winnersResult.data as FestWeeklyWinner[])
      : []

  return {
    setupRequired: false,
    week,
    approvedMusic: rankCategory('music'),
    approvedVideo: rankCategory('video'),
    mySubmissions: userId ? allSubs.filter((s) => s.artist_id === userId) : [],
    myVotes,
    moderationQueue: isModerator ? allSubs : [],
    winners,
    errorMessage: null,
  }
}

export async function uploadFestMediaFile(
  userId: string,
  folder: 'cover',
  file: File
): Promise<string> {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type.toLowerCase())) {
    throw new Error('Only PNG, JPG, or WebP image/logo files can be uploaded.')
  }
  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    throw new Error('Uploaded image or logo must be 1 MB or smaller.')
  }

  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const path = `${userId}/${folder}/${Date.now()}-${cleanName}`

  const { error } = await supabase.storage.from(FEST_MEDIA_BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  })

  if (error) {
    throw new Error(extractPostgrestError(error, 'File upload failed.'))
  }

  const { data } = supabase.storage.from(FEST_MEDIA_BUCKET).getPublicUrl(path)
  return data.publicUrl
}

export async function submitFestEntry(payload: {
  week_id: string
  artist_id: string
  category: FestCategory
  artist_name: string
  title: string
  description: string
  media_source: MediaSource
  media_url: string
  cover_url: string
  indie_pledge: boolean
}): Promise<{ error: string | null }> {
  const { error } = await supabase.from('fest_submissions').insert({
    week_id: payload.week_id,
    artist_id: payload.artist_id,
    category: payload.category,
    artist_name: payload.artist_name.trim(),
    title: payload.title.trim(),
    description: payload.description.trim(),
    media_source: payload.media_source,
    media_url: payload.media_url.trim(),
    cover_url: payload.cover_url.trim(),
    indie_pledge: payload.indie_pledge,
  })

  if (error) {
    if (error.code === '23505') {
      return { error: 'You already submitted an entry in this category for the current week.' }
    }
    return { error: extractPostgrestError(error, 'Could not submit your entry.') }
  }

  return { error: null }
}

export async function withdrawPendingSubmission(submissionId: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from('fest_submissions').delete().eq('id', submissionId)
  if (error) {
    return { error: extractPostgrestError(error, 'Could not withdraw submission.') }
  }
  return { error: null }
}

export async function castCategoryVote(params: {
  submissionId: string
}): Promise<{ error: string | null }> {
  const { error } = await supabase.rpc('cast_fest_vote', {
    p_submission_id: params.submissionId,
  })

  if (error) {
    return { error: extractPostgrestError(error, 'Could not cast vote.') }
  }

  return { error: null }
}

export async function reviewFestSubmission(params: {
  submissionId: string
  moderatorId: string
  status: SubmissionStatus
  reviewNote?: string
}): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from('fest_submissions')
    .update({
      status: params.status,
      reviewed_by: params.moderatorId,
      reviewed_at: new Date().toISOString(),
      review_note: params.reviewNote?.trim() ?? '',
    })
    .eq('id', params.submissionId)

  if (error) {
    return { error: extractPostgrestError(error, 'Could not update submission status.') }
  }

  return { error: null }
}

export async function updateFestWeekPrizes(params: {
  title: string
  prizePoolNote: string
  prize1st: string
  prize2nd: string
  prize3rd: string
}): Promise<{ error: string | null }> {
  const { error } = await supabase.rpc('update_active_fest_week_prizes', {
    p_title: params.title,
    p_prize_pool_note: params.prizePoolNote,
    p_prize_1st: params.prize1st,
    p_prize_2nd: params.prize2nd,
    p_prize_3rd: params.prize3rd,
  })

  if (error) {
    return { error: extractPostgrestError(error, 'Could not update fest prizes. Make sure SQL migration 002 has been applied.') }
  }
  return { error: null }
}

export async function rolloverFestWeek(params: {
  nextTitle?: string
  prizePoolNote?: string
  prize1st?: string
  prize2nd?: string
  prize3rd?: string
}): Promise<{ error: string | null }> {
  const { error } = await supabase.rpc('close_and_start_next_fest_week', {
    p_next_title: params.nextTitle?.trim() || null,
    p_prize_pool_note: params.prizePoolNote?.trim() || null,
    p_prize_1st: params.prize1st?.trim() || null,
    p_prize_2nd: params.prize2nd?.trim() || null,
    p_prize_3rd: params.prize3rd?.trim() || null,
  })

  if (error) {
    return { error: extractPostgrestError(error, 'Could not start next week. Make sure SQL migration 002 has been applied.') }
  }
  return { error: null }
}
