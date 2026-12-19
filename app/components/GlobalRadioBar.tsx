'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import CoverArt from './CoverArt'
import { useRadio } from './RadioProvider'

export default function GlobalRadioBar() {
  const pathname = usePathname()
  const {
    tracks,
    currentTrack,
    currentIndex,
    isPlaying,
    isMuted,
    currentTime,
    duration,
    loading,
    togglePlay,
    nextTrack,
    prevTrack,
    toggleMute,
    seekTo,
  } = useRadio()

  const [collapsed, setCollapsed] = useState(false)

  if (pathname === '/auth/callback') {
    return null
  }

  const isHome = pathname === '/'
  const isOnRadioPage = pathname === '/radio'
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0

  if (collapsed) {
    if (isHome) {
      return (
        <div className="home-radio-dock collapsed">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '7px 14px',
              borderRadius: '999px',
              border: '1px solid rgba(255, 255, 255, 0.26)',
              background: 'rgba(34, 58, 88, 0.48)',
              backdropFilter: 'blur(18px)',
              color: '#FFFFFF',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 8px 24px rgba(5, 14, 28, 0.28)',
            }}
          >
            <span style={{ color: isPlaying ? '#7AB4AE' : '#D4B68C' }}>
              {isPlaying ? '●' : '♫'}
            </span>
            <span style={{ maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {currentTrack ? `${currentTrack.title} — ${currentTrack.artist_name}` : 'Bottle Radio'}
            </span>
          </button>
        </div>
      )
    }

    return (
      <div
        role="region"
        aria-label="Bottle Indie Radio Bar"
        style={{
          position: 'relative',
          zIndex: 55,
          width: '100%',
          background: '#111D28',
          borderBottom: '1px solid rgba(246, 239, 228, 0.12)',
          padding: '5px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: '#E6DFD3',
          fontSize: '0.76rem',
        }}
      >
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          style={{
            border: 'none',
            background: 'transparent',
            color: '#F6EFE4',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '0.76rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: 0,
          }}
        >
          <span style={{ color: isPlaying ? '#7AB4AE' : '#C98253' }}>●</span>
          <span>
            {currentTrack
              ? `${currentTrack.title} — ${currentTrack.artist_name} (${isPlaying ? 'On Air' : 'Paused'})`
              : 'Bottle Indie Radio — Click to expand'}
          </span>
        </button>
        <Link
          href="/radio"
          style={{
            color: '#9ED1CB',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '0.74rem',
          }}
        >
          Top 10 Fest →
        </Link>
      </div>
    )
  }

  return (
    <div
      role="region"
      aria-label="Bottle Indie Radio Player"
      className={isHome ? 'home-radio-dock' : undefined}
      style={
        isHome
          ? {
              background: 'rgba(34, 58, 88, 0.46)',
              backdropFilter: 'blur(18px)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              borderRadius: '15px',
              padding: '7px 11px 8px',
              boxShadow: '0 8px 26px rgba(5, 14, 28, 0.28)',
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              overflow: 'hidden',
              color: '#F8FAFC',
            }
          : {
              position: 'relative',
              zIndex: 55,
              width: '100%',
              background: 'linear-gradient(90deg, #101A24 0%, #172736 50%, #101A24 100%)',
              borderBottom: '1px solid rgba(246, 239, 228, 0.12)',
              padding: '7px 20px 8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#F6EFE4',
            }
      }
    >
      <div
        style={{
          position: 'relative',
          width: isHome ? '100%' : 'min(1080px, 100%)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          minWidth: 0,
        }}
      >
        <CoverArt
          key={currentTrack?.id ?? 'empty'}
          src={currentTrack?.cover_url}
          alt={currentTrack ? `${currentTrack.title} cover art` : 'Bottle Radio'}
          size={isHome ? 34 : 36}
          radius={8}
          fallbackEmoji="📻"
          highlight={isPlaying}
        />

        {/* Song + Artist details */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: '#FBF8F3',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {currentTrack
                ? currentTrack.title
                : loading
                  ? 'Tuning Bottle Radio…'
                  : 'Bottle Indie Radio'}
            </span>
            {currentTrack && (
              <span
                style={{
                  flexShrink: 0,
                  fontSize: '0.6rem',
                  padding: '1px 6px',
                  borderRadius: '4px',
                  background: isPlaying ? 'rgba(122, 180, 174, 0.22)' : 'rgba(246, 239, 228, 0.1)',
                  border: `1px solid ${isPlaying ? 'rgba(122, 180, 174, 0.45)' : 'rgba(246, 239, 228, 0.15)'}`,
                  color: isPlaying ? '#9FD9D3' : '#C8BEB0',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                }}
              >
                {isPlaying ? 'ON AIR' : `${currentIndex + 1}/${tracks.length}`}
              </span>
            )}
          </div>
          <div
            style={{
              fontSize: '0.7rem',
              fontWeight: 500,
              color: 'rgba(235, 227, 215, 0.72)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {currentTrack
              ? `${currentTrack.artist_name} · Free Indie Radio`
              : 'Free weekly indie rotation · Submit any track'}
          </div>
        </div>

        {/* Transport Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
          <button
            type="button"
            onClick={prevTrack}
            disabled={tracks.length < 2}
            aria-label="Previous track"
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '6px',
              border: '1px solid rgba(246, 239, 228, 0.16)',
              background: 'rgba(246, 239, 228, 0.06)',
              color: '#F6EFE4',
              fontSize: '0.68rem',
              cursor: tracks.length < 2 ? 'default' : 'pointer',
              opacity: tracks.length < 2 ? 0.4 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ⏮
          </button>

          <button
            type="button"
            onClick={togglePlay}
            disabled={!currentTrack}
            aria-label={isPlaying ? 'Pause radio' : 'Play radio'}
            style={{
              width: '30px',
              height: '30px',
              borderRadius: isHome ? '50%' : '8px',
              border: isHome ? '1.5px solid rgba(255, 255, 255, 0.85)' : '1px solid rgba(122, 180, 174, 0.65)',
              background: isHome ? 'rgba(255, 255, 255, 0.92)' : '#2B706B',
              color: isHome ? '#102238' : '#FBF8F3',
              fontSize: '0.75rem',
              cursor: !currentTrack ? 'default' : 'pointer',
              opacity: !currentTrack ? 0.45 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {isPlaying ? '⏸' : '▶'}
          </button>

          <button
            type="button"
            onClick={nextTrack}
            disabled={tracks.length < 2}
            aria-label="Next track"
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '6px',
              border: '1px solid rgba(246, 239, 228, 0.16)',
              background: 'rgba(246, 239, 228, 0.06)',
              color: '#F6EFE4',
              fontSize: '0.68rem',
              cursor: tracks.length < 2 ? 'default' : 'pointer',
              opacity: tracks.length < 2 ? 0.4 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ⏭
          </button>

          <button
            type="button"
            onClick={toggleMute}
            disabled={!currentTrack}
            aria-label={isMuted ? 'Unmute radio' : 'Mute radio'}
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '6px',
              border: 'none',
              background: 'transparent',
              color: 'rgba(246, 239, 228, 0.78)',
              fontSize: '0.74rem',
              cursor: !currentTrack ? 'default' : 'pointer',
              opacity: !currentTrack ? 0.35 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {isMuted ? '🔇' : '🔊'}
          </button>
        </div>

        {/* Link to Fest Billboard & Submissions */}
        <Link
          href={isOnRadioPage ? '/' : '/radio'}
          style={{
            textDecoration: 'none',
            padding: '5px 11px',
            borderRadius: isHome ? '999px' : '6px',
            background: isOnRadioPage
              ? 'rgba(246, 239, 228, 0.12)'
              : isHome
                ? 'rgba(255, 255, 255, 0.16)'
                : 'rgba(201, 130, 83, 0.22)',
            color: isOnRadioPage ? '#F6EFE4' : isHome ? '#FFFFFF' : '#F6C9A0',
            border: `1px solid ${
              isOnRadioPage
                ? 'rgba(246, 239, 228, 0.25)'
                : isHome
                  ? 'rgba(255, 255, 255, 0.34)'
                  : 'rgba(201, 130, 83, 0.45)'
            }`,
            fontSize: '0.72rem',
            fontWeight: 700,
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          {isOnRadioPage ? 'Sea' : 'Top 10 Fest'}
        </Link>

        {/* Minimize */}
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label="Minimize radio player"
          title="Collapse player"
          style={{
            border: 'none',
            background: 'transparent',
            color: 'rgba(246, 239, 228, 0.55)',
            cursor: 'pointer',
            fontSize: '0.82rem',
            padding: '2px 4px',
            flexShrink: 0,
          }}
        >
          ▴
        </button>
      </div>

      {/* Seek hairline along bottom of bar */}
      {duration > 0 && (
        <div
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
            seekTo(ratio * duration)
          }}
          title="Click to seek"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '3px',
            cursor: 'pointer',
            background: 'rgba(246, 239, 228, 0.1)',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progressPct}%`,
              background: 'linear-gradient(90deg, #7AB4AE, #C98253)',
              transition: 'width 0.25s linear',
            }}
          />
        </div>
      )}
    </div>
  )
}
