'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import RealisticBayCanvas, { type SceneState } from './RealisticBayCanvas'
import SkyLayer, { useSkyTheme } from './SkySystem'
import BottleReveal from './BottleReveal'
import ComposeOverlay from './ComposeOverlay'
import CoverArt from './CoverArt'
import BottleLogo from './BottleLogo'
import SiteFooter from './SiteFooter'
import { useRadio } from './RadioProvider'

type Bottle = {
  id: string
  author_id?: string
  content: string
  tag: string
  region_type: string
  region_value: string
  dm_enabled: boolean
  created_at: string
  bottle_tint?: string
  wax_seal?: string
  relay_count?: number
}

type IslandSceneProps = {
  // Catch
  onCatch: () => Promise<void>
  currentBottle: Bottle | null
  catchMessage: string
  catchLoading: boolean
  availableBottleCount: number
  bottleCountLoading?: boolean
  // Region
  regionType: string
  setRegionType: (v: string) => void
  regionValue: string
  setRegionValue: (v: string) => void
  tagFilter: string
  setTagFilter: (v: string) => void
  // React
  reaction: string | null
  onReact: (type: string) => void
  // DM
  dmMessage: string
  setDmMessage: (v: string) => void
  onSendDm: () => void
  dmStatus: string
  // Block / Report
  onBlock: () => void
  blockStatus: string
  reportReason: string
  setReportReason: (v: string) => void
  onReport: () => void
  reportStatus: string
  // Post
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
  postBottleTint: string
  setPostBottleTint: (v: string) => void
  postWaxSeal: string
  setPostWaxSeal: (v: string) => void
  postDelayHours: number
  setPostDelayHours: (v: number) => void
  onPost: () => Promise<void>
  postLoading: boolean
  postStatus: string
  // Age verify
  needsAgeVerification: boolean
  onVerifyAge: () => void
  ageVerifyStatus: string
  // Reset & Auth/Mod
  onTossBack: () => Promise<void>
  onReset: () => void
  onClearCatchMessage?: () => void
  onClearPostStatus?: () => void
  isModerator?: boolean
  onLogout?: () => void
}

const REGION_OPTIONS = [
  { value: 'global', label: 'Global' },
  { value: 'country', label: 'Country' },
  { value: 'regional_language', label: 'Language' },
  { value: 'locality', label: 'Local (18+)' },
] as const

const TAG_FILTER_OPTIONS = [
  { value: '', label: 'All Types' },
  { value: 'story', label: 'Story' },
  { value: 'poem', label: 'Poem' },
  { value: 'joke', label: 'Joke' },
  { value: 'confession', label: 'Confession' },
  { value: 'other', label: 'Other' },
] as const

function isGoldenBottleId(id?: string): boolean {
  if (!id) return false
  let sum = 0
  for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i)
  return sum % 5 === 0
}

export default function IslandScene(props: IslandSceneProps) {
  const [sceneState, setSceneState] = useState<SceneState>('idle')
  const [showShipDispatch, setShowShipDispatch] = useState(false)
  const skyTheme = useSkyTheme()
  const { tracks, isPlaying, currentTrack, playTrackById } = useRadio()
  const isGoldenCatch = isGoldenBottleId(props.currentBottle?.id)

  // Stage 1: casting (0 -> 900ms windup, whip & splashdown) -> waiting
  useEffect(() => {
    if (sceneState !== 'casting') return
    const id = setTimeout(() => setSceneState('waiting'), 900)
    return () => clearTimeout(id)
  }, [sceneState])

  // Stage 2: waiting -> reeling (when valid bottle arrives) OR back to idle (if catch failed/empty)
  useEffect(() => {
    if (sceneState !== 'waiting') return
    if (props.currentBottle?.id) {
      const id = setTimeout(() => setSceneState('reeling'), 420)
      return () => clearTimeout(id)
    }
    if (!props.catchLoading && props.catchMessage) {
      const id = setTimeout(() => setSceneState('idle'), 650)
      return () => clearTimeout(id)
    }
    if (!props.catchLoading) {
      const id = setTimeout(() => setSceneState('idle'), 900)
      return () => clearTimeout(id)
    }
  }, [sceneState, props.currentBottle, props.catchLoading, props.catchMessage])

  // Stage 3: reeling -> caught
  useEffect(() => {
    if (sceneState !== 'reeling') return
    if (!props.currentBottle?.id) {
      const id = setTimeout(() => setSceneState('idle'), 0)
      return () => clearTimeout(id)
    }
    const id = setTimeout(() => setSceneState('caught'), 1600)
    return () => clearTimeout(id)
  }, [sceneState, props.currentBottle])

  // Recover to idle if caught bottle is cleared externally (e.g., author blocked)
  useEffect(() => {
    if (sceneState !== 'caught') return
    if (!props.currentBottle?.id) {
      const id = setTimeout(() => setSceneState('idle'), 0)
      return () => clearTimeout(id)
    }
  }, [sceneState, props.currentBottle])

  // Throwing Stage 1 -> Stage 2
  useEffect(() => {
    if (sceneState !== 'throwing') return
    const id = setTimeout(() => setSceneState('thrown'), 1450)
    return () => clearTimeout(id)
  }, [sceneState])

  // Throwing Stage 2 -> Idle
  useEffect(() => {
    if (sceneState !== 'thrown') return
    const id = setTimeout(() => setSceneState('idle'), 1850)
    return () => clearTimeout(id)
  }, [sceneState])

  // Detect successful bottle post -> start throwing animation
  const prevPostStatus = useRef(props.postStatus)
  useEffect(() => {
    const low = props.postStatus.toLowerCase()
    if (
      props.postStatus &&
      props.postStatus !== prevPostStatus.current &&
      (low.includes('sea') || low.includes('capsule'))
    ) {
      const id = setTimeout(() => setSceneState('throwing'), 0)
      prevPostStatus.current = props.postStatus
      return () => clearTimeout(id)
    }
    prevPostStatus.current = props.postStatus
  }, [props.postStatus])

  const handleBottleClick = useCallback(async () => {
    if (sceneState !== 'idle') return
    props.onClearCatchMessage?.()
    setShowShipDispatch(false)
    setSceneState('casting')
    await props.onCatch()
  }, [props, sceneState])

  const handleOpenCompose = useCallback(() => {
    if (sceneState !== 'idle') return
    props.onClearCatchMessage?.()
    props.onClearPostStatus?.()
    setShowShipDispatch(false)
    setSceneState('composing')
  }, [props, sceneState])

  const handleTossBack = useCallback(async () => {
    await props.onTossBack()
    setSceneState('throwing')
  }, [props])

  const handleRelease = useCallback(() => {
    props.onReset()
    setSceneState('idle')
  }, [props])

  const handleCloseCompose = useCallback(() => {
    props.onClearPostStatus?.()
    setSceneState('idle')
  }, [props])

  const navPillBase: React.CSSProperties = {
    textDecoration: 'none',
    fontSize: '0.76rem',
    fontWeight: 600,
    padding: '6px 12px',
    borderRadius: '999px',
    color: 'rgba(246, 250, 255, 0.9)',
    background: 'transparent',
    border: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    lineHeight: 1.1,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    transition: 'all 0.16s ease',
  }

  return (
    <div className="island-scene">
      {/* Live atmospheric sky gradient, celestial bodies, mist & lighthouses */}
      <SkyLayer theme={skyTheme} />

      {/* Realistic multi-wave ocean, left-to-right horizon ships & server-backed glass bottles */}
      <RealisticBayCanvas
        state={sceneState}
        theme={skyTheme}
        availableBottleCount={props.availableBottleCount}
        isGoldenCatch={isGoldenCatch}
        onBottleClick={() => void handleBottleClick()}
        onShipClick={() => setShowShipDispatch(true)}
      />

      {/* Brand Header & Watermark ("Anonymous ocean letters") */}
      <div
        style={{
          position: 'absolute',
          top: '12px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 12,
          textAlign: 'center',
          pointerEvents: 'none',
          opacity: sceneState === 'idle' ? 1 : 0.3,
          transition: 'opacity 0.25s ease',
        }}
      >
        <BottleLogo variant="light" size="md" showTagline />
      </div>

      {/* Top-Right Frosted Glass Pill Navigation Bar */}
      <nav
        aria-label="Home navigation"
        className="ocean-top-nav"
        style={{
          opacity: sceneState === 'idle' ? 1 : 0.3,
          pointerEvents: sceneState === 'idle' ? 'auto' : 'none',
          transition: 'opacity 0.25s ease',
        }}
      >
        <button
          type="button"
          onClick={handleRelease}
          style={{
            ...navPillBase,
            background: '#FFFFFF',
            color: '#102238',
            fontWeight: 700,
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.16)',
          }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 10.5L12 3l9 7.5" />
            <path d="M5 9.5V20h14V9.5" />
          </svg>
          Home
        </button>

        <Link href="/about" style={navPillBase}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
          About
        </Link>

        <Link href="/my-bottles" style={navPillBase}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 3h4v4l3 3v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9l3-3V3z" />
          </svg>
          My Bottles
        </Link>

        <Link href="/dms" style={navPillBase}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="M3 7l9 6 9-6" />
          </svg>
          Messages
        </Link>

        <Link href="/brochure" style={navPillBase}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <polygon points="14.5 9.5 13 13 9.5 14.5 11 11 14.5 9.5" />
          </svg>
          Explore
        </Link>

        {props.isModerator && (
          <Link
            href="/moderation"
            style={{
              ...navPillBase,
              color: '#9FD9D3',
            }}
          >
            Mod
          </Link>
        )}

        {props.onLogout && (
          <button
            type="button"
            onClick={props.onLogout}
            style={{
              ...navPillBase,
              color: '#FFD4CA',
              background: 'rgba(181, 84, 64, 0.2)',
              border: '1px solid rgba(255, 195, 180, 0.28)',
              marginLeft: '2px',
            }}
          >
            Sign out
          </button>
        )}
      </nav>

      {/* Top-Center Frosted Pill Region & Tag Filter Strip */}
      <div
        className="ocean-filter-bar"
        style={{
          opacity: sceneState === 'idle' ? 1 : 0.2,
          pointerEvents: sceneState === 'idle' ? 'auto' : 'none',
          transition: 'opacity 0.25s ease',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '3px', flexWrap: 'wrap' }}>
          {REGION_OPTIONS.map((opt) => {
            const active = props.regionType === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  props.setRegionType(opt.value)
                  if (opt.value === 'global') {
                    props.setRegionValue('global')
                  } else if (props.regionValue === 'global') {
                    props.setRegionValue('')
                  }
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '5px 11px',
                  borderRadius: '999px',
                  border: 'none',
                  background: active ? '#FFFFFF' : 'transparent',
                  color: active ? '#102238' : 'rgba(244, 248, 255, 0.88)',
                  fontSize: '0.74rem',
                  fontWeight: active ? 700 : 600,
                  cursor: 'pointer',
                  boxShadow: active ? '0 2px 10px rgba(0, 0, 0, 0.16)' : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                {opt.value === 'global' && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
                  </svg>
                )}
                {opt.value === 'country' && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
                    <path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z" />
                    <circle cx="12" cy="11" r="2" />
                  </svg>
                )}
                {opt.value === 'regional_language' && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
                    <path d="M4 6h10M9 4v2c0 4-2 7-5 9" />
                    <path d="M6 10c1.5 2 3.5 3.5 6 4" />
                    <path d="M14 20l3.5-9 3.5 9M15.2 17h4.6" />
                  </svg>
                )}
                {opt.value === 'locality' && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M9 12h6" />
                  </svg>
                )}
                {opt.label}
              </button>
            )
          })}
        </div>

        {props.regionType !== 'global' && (
          <input
            type="text"
            value={props.regionValue === 'global' ? '' : props.regionValue}
            onChange={(e) => props.setRegionValue(e.target.value)}
            placeholder={
              props.regionType === 'country'
                ? 'Country (e.g. India)'
                : props.regionType === 'regional_language'
                  ? 'Language (e.g. Hindi)'
                  : 'City / Locality'
            }
            aria-label="Region name"
            style={{
              width: '142px',
              padding: '5px 12px',
              fontSize: '0.74rem',
              borderRadius: '999px',
              border: '1px solid rgba(255, 255, 255, 0.28)',
              background: 'rgba(255, 255, 255, 0.14)',
              color: '#FFFFFF',
            }}
          />
        )}

        <span style={{ width: '1px', height: '16px', background: 'rgba(255, 255, 255, 0.2)', margin: '0 2px' }} />

        <select
          value={props.tagFilter}
          onChange={(e) => props.setTagFilter(e.target.value)}
          aria-label="Filter bottle type"
          style={{
            width: 'auto',
            minWidth: '104px',
            padding: '5px 24px 5px 10px',
            fontSize: '0.74rem',
            fontWeight: 600,
            borderRadius: '999px',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            background: 'rgba(255, 255, 255, 0.12)',
            color: '#FFFFFF',
          }}
        >
          {TAG_FILTER_OPTIONS.map((t) => (
            <option key={t.value} value={t.value} style={{ background: '#142438', color: '#F6EFE4' }}>
              {t.label}
            </option>
          ))}
        </select>

        <span
          title="Live number of uncaught bottles drifting in this region"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 11px',
            borderRadius: '999px',
            fontSize: '0.73rem',
            fontWeight: 600,
            color: '#FFFFFF',
            background: 'rgba(255, 255, 255, 0.14)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            whiteSpace: 'nowrap',
          }}
        >
          <span>
            {props.bottleCountLoading
              ? 'Checking bay…'
              : `${props.availableBottleCount} ${props.availableBottleCount === 1 ? 'Bottle' : 'Bottles'} Drifting`}
          </span>
          <span
            aria-hidden="true"
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: props.availableBottleCount > 0 ? '#4ADE80' : '#94A3B8',
              boxShadow: props.availableBottleCount > 0 ? '0 0 8px rgba(74, 222, 128, 0.9)' : 'none',
            }}
          />
        </span>
      </div>

      {/* Prominent Mid-Left Pill Action Buttons + Caption (Write a Bottle -> / Catch a Bottle ->) */}
      <div
        className="ocean-cta-dock"
        style={{
          opacity: sceneState === 'idle' ? 1 : 0.2,
          pointerEvents: sceneState === 'idle' ? 'auto' : 'none',
          transition: 'opacity 0.25s ease',
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: '0.82rem',
            fontWeight: 500,
            color: 'rgba(246, 250, 255, 0.92)',
            textShadow: '0 1px 10px rgba(0, 0, 0, 0.58)',
            textAlign: 'center',
          }}
        >
          Cast your thoughts into the digital sea, or reel in a story.
        </p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleOpenCompose}
            className="ocean-cta-btn-write"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
              <line x1="16" y1="8" x2="2" y2="22" />
              <line x1="17.5" y1="15" x2="9" y2="15" />
            </svg>
            <span>Write a Bottle</span>
            <span aria-hidden="true" style={{ opacity: 0.9 }}>→</span>
          </button>

          <button
            type="button"
            onClick={() => void handleBottleClick()}
            className="ocean-cta-btn-catch"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 3v12a3 3 0 1 1-6 0v-1" />
              <path d="M18 3C13 5 9 9 6 15" />
              <circle cx="12" cy="19" r="1.5" />
            </svg>
            <span>Catch a Bottle</span>
            {props.availableBottleCount > 0 && (
              <span
                style={{
                  fontSize: '0.7rem',
                  padding: '2px 7px',
                  borderRadius: '999px',
                  background: '#102238',
                  color: '#FFFFFF',
                  fontWeight: 700,
                }}
              >
                {props.availableBottleCount}
              </span>
            )}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      {/* Bottom-Left Glass Shortcut Cards */}
      <div
        className="ocean-feature-cards"
        style={{
          opacity: sceneState === 'idle' ? 1 : 0.2,
          pointerEvents: sceneState === 'idle' ? 'auto' : 'none',
          transition: 'opacity 0.25s ease',
        }}
      >
        <button
          type="button"
          onClick={() => void handleBottleClick()}
          className="ocean-shortcut-card"
        >
          <span
            aria-hidden="true"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.14)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F8FAFC" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="8" />
              <circle cx="12" cy="12" r="3" />
              <line x1="12" y1="2" x2="12" y2="4" />
              <line x1="12" y1="20" x2="12" y2="22" />
            </svg>
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2 }}>
              Watch Letters
            </div>
            <div style={{ fontSize: '0.7rem', color: 'rgba(235, 244, 255, 0.78)', marginTop: '2px' }}>
              Read messages from around the world
            </div>
          </div>
          <span
            aria-hidden="true"
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.16)',
              border: '1px solid rgba(255, 255, 255, 0.24)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.76rem',
              marginLeft: '4px',
              flexShrink: 0,
            }}
          >
            →
          </span>
        </button>

        <Link href="/brochure" className="ocean-shortcut-card">
          <span
            aria-hidden="true"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.14)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F8FAFC" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3L4 17h16L12 3z" />
              <path d="M3 20c3-1.5 6 1.5 9 0s6 1.5 9 0" />
            </svg>
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2 }}>
              Explore Ocean
            </div>
            <div style={{ fontSize: '0.7rem', color: 'rgba(235, 244, 255, 0.78)', marginTop: '2px' }}>
              Read the story &amp; official brochure
            </div>
          </div>
          <span
            aria-hidden="true"
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.16)',
              border: '1px solid rgba(255, 255, 255, 0.24)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.76rem',
              marginLeft: '4px',
              flexShrink: 0,
            }}
          >
            →
          </span>
        </Link>
      </div>

      {/* Bottom-Right Radio & Creative Community Feature Card */}
      <div
        className="ocean-community-card"
        style={{
          opacity: sceneState === 'idle' ? 1 : 0.2,
          pointerEvents: sceneState === 'idle' ? 'auto' : 'none',
          transition: 'opacity 0.25s ease',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#F2C879" aria-hidden="true" style={{ flexShrink: 0 }}>
            <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
          </svg>
          <div>
            <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2 }}>
              Bottle Radio &amp; Fest
            </div>
            <div style={{ fontSize: '0.71rem', color: 'rgba(226, 236, 250, 0.78)', marginTop: '2px' }}>
              Listen. Submit. Vote Top 10.
            </div>
          </div>
        </div>
        <Link
          href="/radio"
          style={{
            textDecoration: 'none',
            padding: '7px 14px',
            borderRadius: '999px',
            background: 'rgba(255, 255, 255, 0.16)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            color: '#FFFFFF',
            fontSize: '0.76rem',
            fontWeight: 700,
            whiteSpace: 'nowrap',
          }}
        >
          Open Fest →
        </Link>
      </div>

      {/* Unified Sleek Bottom Ocean Bar */}
      <div className="ocean-bottom-bar">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.73rem' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/bottle-logo.png"
            alt=""
            width={18}
            height={18}
            style={{ width: '18px', height: '18px', borderRadius: '50%', objectFit: 'cover' }}
          />
          <span>
            <strong style={{ color: '#FFFFFF' }}>Bottle</strong>: Anonymous Ocean Letters ·{' '}
            <span style={{ opacity: 0.78 }}>{skyTheme.periodLabel} Watch</span>
          </span>
        </div>

        <SiteFooter compact bar />
      </div>

      {/* Catch status / empty / age-verify toast */}
      {props.catchMessage && (
        <div
          className="scene-toast"
          style={{
            color: props.needsAgeVerification ? '#F6B8AA' : '#F6EFE4',
          }}
        >
          {props.catchMessage}
          {props.needsAgeVerification && (
            <div style={{ marginTop: '12px' }}>
              <button
                type="button"
                onClick={props.onVerifyAge}
                className="btn btn-primary btn-sm"
                style={{ pointerEvents: 'auto' }}
              >
                I confirm I am 18+
              </button>
              {props.ageVerifyStatus && (
                <p style={{ margin: '8px 0 0', fontSize: '0.78rem', color: '#DFD0BD' }}>
                  {props.ageVerifyStatus}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Caught bottle reveal */}
      {sceneState === 'caught' && props.currentBottle?.id && (
        <BottleReveal
          key={props.currentBottle.id}
          bottle={props.currentBottle}
          isGoldenCatch={isGoldenCatch}
          reaction={props.reaction}
          onReact={props.onReact}
          onTossBack={() => void handleTossBack()}
          onRelease={handleRelease}
          dmMessage={props.dmMessage}
          setDmMessage={props.setDmMessage}
          onSendDm={props.onSendDm}
          dmStatus={props.dmStatus}
          onBlock={props.onBlock}
          blockStatus={props.blockStatus}
          reportReason={props.reportReason}
          setReportReason={props.setReportReason}
          onReport={props.onReport}
          reportStatus={props.reportStatus}
        />
      )}

      {/* Explicit compose bottle overlay */}
      {sceneState === 'composing' && (
        <ComposeOverlay
          postContent={props.postContent}
          setPostContent={props.setPostContent}
          postTag={props.postTag}
          setPostTag={props.setPostTag}
          postRegionType={props.postRegionType}
          setPostRegionType={props.setPostRegionType}
          postRegionValue={props.postRegionValue}
          setPostRegionValue={props.setPostRegionValue}
          postDmEnabled={props.postDmEnabled}
          setPostDmEnabled={props.setPostDmEnabled}
          postBottleTint={props.postBottleTint}
          setPostBottleTint={props.setPostBottleTint}
          postWaxSeal={props.postWaxSeal}
          setPostWaxSeal={props.setPostWaxSeal}
          postDelayHours={props.postDelayHours}
          setPostDelayHours={props.setPostDelayHours}
          onPost={props.onPost}
          postLoading={props.postLoading}
          postStatus={props.postStatus}
          onClose={handleCloseCompose}
        />
      )}

      {/* Distant Ship Dispatch Modal */}
      {showShipDispatch && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(8, 15, 24, 0.55)',
              backdropFilter: 'blur(4px)',
            }}
            onClick={() => setShowShipDispatch(false)}
          />
          <div
            className="paper-card animate-fade-up"
            style={{
              position: 'relative',
              maxWidth: '420px',
              width: '100%',
              padding: '24px',
              background: '#FBF8F3',
            }}
          >
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#2B706B', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Captain&apos;s Harbor Dispatch · {skyTheme.periodLabel} Watch
            </div>
            <h3 style={{ margin: '6px 0 8px', fontSize: '1.3rem', color: '#251B14' }}>
              Stories &amp; Indie Soundtracks Across the Bay
            </h3>
            <p style={{ margin: '0 0 14px', fontSize: '0.86rem', color: '#594738', lineHeight: 1.55 }}>
              Vessels crossing the horizon carry independent voices. All submitted tracks rotate
              for free on Bottle Radio, and listeners vote the Weekly Top 10 Billboard.
            </p>

            {tracks.length > 0 ? (
              <div
                style={{
                  padding: '12px',
                  borderRadius: '10px',
                  background: '#F3EADF',
                  border: '1px solid #DFD0BD',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  marginBottom: '16px',
                }}
              >
                <CoverArt
                  src={(currentTrack ?? tracks[0]).cover_url}
                  alt={(currentTrack ?? tracks[0]).title}
                  size={48}
                  fallbackEmoji="🎵"
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#8C5319' }}>
                    On Air via Bottle Radio
                  </div>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      color: '#251B14',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {(currentTrack ?? tracks[0]).title}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#594738' }}>
                    by {(currentTrack ?? tracks[0]).artist_name}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => playTrackById((currentTrack ?? tracks[0]).id)}
                  className="btn btn-primary btn-sm"
                >
                  {isPlaying && currentTrack?.id === (currentTrack ?? tracks[0]).id ? '⏸' : '▶'}
                </button>
              </div>
            ) : (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: '10px',
                  background: '#F3EADF',
                  border: '1px solid #DFD0BD',
                  fontSize: '0.82rem',
                  color: '#594738',
                  marginBottom: '16px',
                }}
              >
                Submissions are open and free for independent musicians and short-film makers.
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'space-between', alignItems: 'center' }}>
              <Link href="/radio" className="btn btn-primary btn-sm" style={{ textDecoration: 'none' }}>
                Visit Radio &amp; Top 10 Fest →
              </Link>
              <button type="button" onClick={() => setShowShipDispatch(false)} className="btn btn-ghost btn-sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Casting / Reeling / Throwing Status Toasts */}
      {sceneState === 'reeling' && (
        <div className="scene-toast">Reeling in a drifting bottle…</div>
      )}

      {(sceneState === 'throwing' || sceneState === 'thrown') && (
        <div className="scene-toast">
          {sceneState === 'throwing' ? 'Casting bottle back into the current…' : 'Bottle is drifting east!'}
        </div>
      )}
    </div>
  )
}
