'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { fetchRadioTracks, resolveAudioPlaybackUrl } from '../../lib/festApi'
import type { FestRankedEntry, FestWeek } from '../../lib/festTypes'

type RadioContextValue = {
  tracks: FestRankedEntry[]
  week: FestWeek | null
  currentIndex: number
  currentTrack: FestRankedEntry | null
  isPlaying: boolean
  isMuted: boolean
  volume: number
  currentTime: number
  duration: number
  loading: boolean
  setupRequired: boolean
  errorMessage: string | null
  togglePlay: () => void
  playTrackById: (id: string) => void
  nextTrack: () => void
  prevTrack: () => void
  toggleMute: () => void
  setVolume: (vol: number) => void
  seekTo: (seconds: number) => void
  refreshTracks: () => Promise<void>
}

const RadioContext = createContext<RadioContextValue | null>(null)

export function useRadio(): RadioContextValue {
  const ctx = useContext(RadioContext)
  if (!ctx) {
    throw new Error('useRadio must be used inside RadioProvider')
  }
  return ctx
}

export default function RadioProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const failedIdsRef = useRef<Set<string>>(new Set())

  const [tracks, setTracks] = useState<FestRankedEntry[]>([])
  const [week, setWeek] = useState<FestWeek | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolumeState] = useState(0.85)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [loading, setLoading] = useState(true)
  const [setupRequired, setSetupRequired] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const refreshTracks = useCallback(async () => {
    const res = await fetchRadioTracks()
    setTracks(res.tracks)
    setWeek(res.week)
    setSetupRequired(res.setupRequired)
    setErrorMessage(res.errorMessage)
    setLoading(false)
    setCurrentIndex((prev) => (res.tracks.length === 0 ? 0 : Math.min(prev, res.tracks.length - 1)))
  }, [])

  useEffect(() => {
    const id = window.setTimeout(() => {
      void refreshTracks()
    }, 0)
    return () => window.clearTimeout(id)
  }, [refreshTracks])

  const currentTrack = tracks[currentIndex] ?? null
  const currentMediaUrl = currentTrack?.media_url ? resolveAudioPlaybackUrl(currentTrack.media_url) : ''

  // Sync audio element source when active track changes
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    if (!currentMediaUrl) {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      return
    }

    if (audio.src !== currentMediaUrl) {
      audio.src = currentMediaUrl
      audio.load()
    }

    if (isPlaying) {
      audio.play().catch((err: unknown) => {
        console.warn('Radio playback blocked or failed:', err)
        setIsPlaying(false)
      })
    }
  }, [currentMediaUrl, isPlaying])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.muted = isMuted
    audio.volume = volume
  }, [isMuted, volume])

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol))
    setVolumeState(clamped)
    if (clamped > 0 && isMuted) setIsMuted(false)
  }, [isMuted])

  const nextTrack = useCallback(() => {
    if (tracks.length === 0) return
    setCurrentTime(0)
    setDuration(0)
    setCurrentIndex((prev) => (prev + 1) % tracks.length)
  }, [tracks.length])

  const prevTrack = useCallback(() => {
    if (tracks.length === 0) return
    setCurrentTime(0)
    setDuration(0)
    setCurrentIndex((prev) => (prev - 1 + tracks.length) % tracks.length)
  }, [tracks.length])

  const togglePlay = useCallback(() => {
    const audio = audioRef.current
    if (!audio || !currentTrack) return

    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
    } else {
      setErrorMessage(null)
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setErrorMessage('Could not start audio stream. Check the audio format or try another track.')
          setIsPlaying(false)
        })
    }
  }, [currentTrack, isPlaying])

  const playTrackById = useCallback(
    (id: string) => {
      const idx = tracks.findIndex((t) => t.id === id)
      if (idx === -1) return
      const audio = audioRef.current
      if (idx === currentIndex && audio) {
        if (isPlaying) {
          audio.pause()
          setIsPlaying(false)
        } else {
          setErrorMessage(null)
          audio
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => {
              setErrorMessage('Could not play this audio file.')
              setIsPlaying(false)
            })
        }
        return
      }
      setErrorMessage(null)
      setCurrentTime(0)
      setDuration(0)
      setCurrentIndex(idx)
      setIsPlaying(true)
    },
    [currentIndex, isPlaying, tracks]
  )

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev)
  }, [])

  const seekTo = useCallback((seconds: number) => {
    const audio = audioRef.current
    if (!audio || !Number.isFinite(seconds)) return
    audio.currentTime = Math.max(0, seconds)
    setCurrentTime(audio.currentTime)
  }, [])

  const value = useMemo<RadioContextValue>(
    () => ({
      tracks,
      week,
      currentIndex,
      currentTrack,
      isPlaying,
      isMuted,
      volume,
      currentTime,
      duration,
      loading,
      setupRequired,
      errorMessage,
      togglePlay,
      playTrackById,
      nextTrack,
      prevTrack,
      toggleMute,
      setVolume,
      seekTo,
      refreshTracks,
    }),
    [
      tracks,
      week,
      currentIndex,
      currentTrack,
      isPlaying,
      isMuted,
      volume,
      currentTime,
      duration,
      loading,
      setupRequired,
      errorMessage,
      togglePlay,
      playTrackById,
      nextTrack,
      prevTrack,
      toggleMute,
      setVolume,
      seekTo,
      refreshTracks,
    ]
  )

  return (
    <RadioContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          const dur = e.currentTarget.duration
          setDuration(Number.isFinite(dur) ? dur : 0)
        }}
        onEnded={() => {
          if (tracks.length > 0) {
            setCurrentTime(0)
            setCurrentIndex((prev) => (prev + 1) % tracks.length)
            setIsPlaying(true)
          } else {
            setIsPlaying(false)
          }
        }}
        onError={() => {
          if (!currentMediaUrl || !currentTrack) return
          failedIdsRef.current.add(currentTrack.id)
          const nextPlayable = tracks.findIndex((t) => !failedIdsRef.current.has(t.id))
          if (nextPlayable !== -1 && tracks.length > 1) {
            setErrorMessage(`Skipped unplayable stream "${currentTrack.title}".`)
            setCurrentIndex(nextPlayable)
          } else {
            setIsPlaying(false)
            setErrorMessage('Audio stream could not be loaded.')
          }
        }}
      />
    </RadioContext.Provider>
  )
}
