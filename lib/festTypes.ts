export type FestCategory = 'music' | 'video'

export type MediaSource = 'upload' | 'youtube' | 'vimeo' | 'direct_url'

export type SubmissionStatus = 'pending' | 'approved' | 'rejected'

export type FestWeek = {
  id: string
  week_number: number
  title: string
  starts_at: string
  ends_at: string
  is_active: boolean
  prize_pool_note: string
  prize_1st: string
  prize_2nd: string
  prize_3rd: string
  created_at: string
}

export type FestSubmission = {
  id: string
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
  status: SubmissionStatus
  reviewed_by: string | null
  reviewed_at: string | null
  review_note: string
  created_at: string
}

export type FestRankedEntry = FestSubmission & {
  vote_count: number
  rank_position: number
}

export type FestWeeklyWinner = {
  id: string
  week_id: string
  week_number: number
  week_title: string
  category: FestCategory
  rank_position: number
  submission_id: string
  artist_name: string
  title: string
  cover_url: string
  media_url: string
  media_source: MediaSource
  vote_count: number
  prize_awarded: string
  created_at: string
}

export type FestVoteMap = Partial<Record<FestCategory, string>>

export type FestPageState = {
  setupRequired: boolean
  week: FestWeek | null
  approvedMusic: FestRankedEntry[]
  approvedVideo: FestRankedEntry[]
  mySubmissions: FestSubmission[]
  myVotes: FestVoteMap
  moderationQueue: FestSubmission[]
  winners: FestWeeklyWinner[]
  errorMessage: string | null
}
