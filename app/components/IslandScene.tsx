'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import type { SceneState } from './FishermanLayer'
import SkyLayer, { useSkyTheme } from './SkySystem'
import SeaLayer from './SeaLayer'
import FishermanLayer from './FishermanLayer'
import BottleReveal from './BottleReveal'
import ComposeOverlay from './ComposeOverlay'
import RegionOverlay from './RegionOverlay'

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

type IslandSceneProps = {
  // Catch
  onCatch: () => Promise<void>
  currentBottle: Bottle | null
  catchMessage: string
  catchLoading: boolean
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
  onPost: () => Promise<void>
  postLoading: boolean
  postStatus: string
  // Age verify
  needsAgeVerification: boolean
  onVerifyAge: () => void
  ageVerifyStatus: string
  // Reset
  onReset: () => void
  // Auth / Mod
  isModerator?: boolean
  onLogout?: () => void
}

export default function IslandScene(props: IslandSceneProps) {
  const [sceneState, setSceneState] = useState<SceneState>('idle')
  const skyTheme = useSkyTheme()
  const stateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Cleanup timers
  useEffect(() => {
    return () => {
      if (stateTimerRef.current) clearTimeout(stateTimerRef.current)
    }
  }, [])

  // When catch loading starts → casting animation
  useEffect(() => {
    if (props.catchLoading && sceneState === 'casting') {
      stateTimerRef.current = setTimeout(() => {
        setSceneState('waiting')
      }, 800)
    }
  }, [props.catchLoading, sceneState])

  // When bottle arrives → reeling animation → caught
  useEffect(() => {
    if (props.currentBottle && sceneState === 'waiting') {
      const reelTimer = setTimeout(() => {
        setSceneState('reeling')
      }, 0)
      stateTimerRef.current = setTimeout(() => {
        setSceneState('caught')
      }, 1200)
      return () => {
        clearTimeout(reelTimer)
      }
    }
  }, [props.currentBottle, sceneState])

  // When catch message arrives (error / no bottles) → show toast, return to idle
  useEffect(() => {
    if (props.catchMessage && (sceneState === 'waiting' || sceneState === 'casting')) {
      stateTimerRef.current = setTimeout(() => {
        setSceneState('idle')
      }, 3000)
    }
  }, [props.catchMessage, sceneState])

  // Handle post success → throwing animation
  const prevPostStatus = useRef(props.postStatus)
  useEffect(() => {
    if (props.postStatus && props.postStatus !== prevPostStatus.current && props.postStatus.includes('sea')) {
      setSceneState('throwing')
      stateTimerRef.current = setTimeout(() => {
        setSceneState('thrown')
        stateTimerRef.current = setTimeout(() => {
          setSceneState('idle')
        }, 1500)
      }, 1000)
    }
    prevPostStatus.current = props.postStatus
  }, [props.postStatus])

  // ── Click handlers ──
  const handleSeaClick = useCallback(() => {
    if (sceneState !== 'idle') return
    setSceneState('picking-region')
  }, [sceneState])

  const handleFishermanClick = useCallback(() => {
    if (sceneState !== 'idle') return
    setSceneState('composing')
  }, [sceneState])

  const handleCast = useCallback(async () => {
    setSceneState('casting')
    await props.onCatch()
  }, [props])

  const handleRelease = useCallback(() => {
    props.onReset()
    setSceneState('idle')
  }, [props])

  const handleCloseRegion = useCallback(() => {
    setSceneState('idle')
  }, [])

  const handleCloseCompose = useCallback(() => {
    setSceneState('idle')
  }, [])

  const handlePost = useCallback(async () => {
    await props.onPost()
  }, [props])

  return (
    <div className="island-scene">
      {/* Sky */}
      <SkyLayer theme={skyTheme} />

      {/* Sea */}
      <SeaLayer
        state={sceneState}
        onClickSea={handleSeaClick}
        theme={skyTheme}
      />

      {/* Fisherman & Island (SVG) */}
      <FishermanLayer
        state={sceneState}
        onClickFisherman={handleFishermanClick}
      />

      {/* App title watermark */}
      <div style={{
        position: 'absolute',
        top: '24px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 10,
        textAlign: 'center',
        pointerEvents: 'none',
      }}>
        <h1 style={{
          fontSize: '2rem',
          margin: '0 0 4px',
          color: '#FDF8EC',
          fontFamily: '"Fredoka", sans-serif',
          fontWeight: 700,
          letterSpacing: '-0.02em',
          textShadow: '0 2px 4px rgba(10, 18, 28, 0.5), 2px 3px 0px rgba(44, 30, 20, 0.4)',
          opacity: sceneState === 'idle' || sceneState === 'picking-region' ? 1 : 0.3,
          transition: 'opacity 0.3s ease',
        }}>
          🍾 Bottle
        </h1>
        <p style={{
          margin: 0,
          color: '#E8D5B8',
          fontSize: '0.82rem',
          fontFamily: '"Nunito", sans-serif',
          fontWeight: 600,
          letterSpacing: '0.04em',
          textShadow: '1px 2px 3px rgba(10, 18, 28, 0.6)',
          opacity: sceneState === 'idle' ? 0.9 : 0,
          transition: 'opacity 0.3s ease',
        }}>
          catch a story, set it free
        </p>
      </div>

      {/* Nav buttons (top-right) */}
      <div style={{
        position: 'absolute',
        top: '20px',
        right: '24px',
        zIndex: 10,
        display: 'flex',
        gap: '10px',
      }}>
        <Link href="/my-bottles" className="paper-button" style={{
          textDecoration: 'none',
          fontSize: '0.78rem',
          padding: '8px 16px',
          background: '#FDF8F0',
          borderColor: '#C4A67A',
          boxShadow: '0 3px 0 #C4A67A, 0 6px 12px rgba(10, 18, 28, 0.2)',
        }}>
          🍾 My Bottles
        </Link>
        <Link href="/dms" className="paper-button" style={{
          textDecoration: 'none',
          fontSize: '0.78rem',
          padding: '8px 16px',
          background: '#FDF8F0',
          borderColor: '#C4A67A',
          boxShadow: '0 3px 0 #C4A67A, 0 6px 12px rgba(10, 18, 28, 0.2)',
        }}>
          💬 Messages
        </Link>
        {props.isModerator && (
          <Link href="/moderation" className="paper-button" style={{
            textDecoration: 'none',
            fontSize: '0.78rem',
            padding: '8px 16px',
            background: '#FDF8F0',
            borderColor: '#C4A67A',
            boxShadow: '0 3px 0 #C4A67A, 0 6px 12px rgba(10, 18, 28, 0.2)',
          }}>
            🛡️ Mod
          </Link>
        )}
        {props.onLogout && (
          <button
            onClick={props.onLogout}
            className="paper-button"
            style={{
              fontSize: '0.78rem',
              padding: '8px 16px',
              background: '#FDF8F0',
              borderColor: '#C4A67A',
              boxShadow: '0 3px 0 #C4A67A, 0 6px 12px rgba(10, 18, 28, 0.2)',
              cursor: 'pointer',
            }}
          >
            Log out
          </button>
        )}
      </div>

      {/* Bottom-Left Compass Button ("N") */}
      <div style={{
        position: 'absolute',
        bottom: '24px',
        left: '24px',
        zIndex: 10,
      }}>
        <button
          onClick={handleSeaClick}
          title="Explore Sea Regions"
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '50%',
            background: '#0D1A28',
            border: '2px solid rgba(253, 248, 240, 0.7)',
            color: '#FDF8F0',
            fontFamily: '"Fredoka", sans-serif',
            fontWeight: 700,
            fontSize: '1.1rem',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.08)')}
          onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1.0)')}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <polygon points="12,3 15,12 12,10 9,12" fill="#E85238" />
            <polygon points="12,21 15,12 12,14 9,12" fill="#FDF8F0" opacity="0.7" />
            <circle cx="12" cy="12" r="1.5" fill="#FDF8F0" />
          </svg>
        </button>
      </div>

      {/* Catch message toast */}
      {props.catchMessage && (
        <div className="scene-toast" style={{
          color: props.needsAgeVerification ? '#C4654A' : '#3A2A1A',
        }}>
          {props.catchMessage}
          {props.needsAgeVerification && (
            <div style={{ marginTop: '12px' }}>
              <button onClick={props.onVerifyAge} className="btn btn-primary btn-sm" style={{ pointerEvents: 'auto' }}>
                I confirm I am 18+
              </button>
              {props.ageVerifyStatus && (
                <p style={{ margin: '8px 0 0', fontSize: '0.8rem', color: '#6B5440' }}>
                  {props.ageVerifyStatus}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Region picker overlay */}
      {sceneState === 'picking-region' && (
        <RegionOverlay
          regionType={props.regionType}
          setRegionType={props.setRegionType}
          regionValue={props.regionValue}
          setRegionValue={props.setRegionValue}
          tagFilter={props.tagFilter}
          setTagFilter={props.setTagFilter}
          onCast={handleCast}
          onClose={handleCloseRegion}
        />
      )}

      {/* Bottle reveal */}
      {sceneState === 'caught' && props.currentBottle && (
        <BottleReveal
          bottle={props.currentBottle}
          reaction={props.reaction}
          onReact={props.onReact}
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

      {/* Compose overlay */}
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
          onPost={handlePost}
          postLoading={props.postLoading}
          postStatus={props.postStatus}
          onClose={handleCloseCompose}
        />
      )}

      {/* Post success animation toast */}
      {(sceneState === 'throwing' || sceneState === 'thrown') && (
        <div className="scene-toast" style={{ color: '#3E7545' }}>
          {sceneState === 'throwing' ? '✨ Throwing your bottle…' : '🌊 Bottle sent out to sea!'}
        </div>
      )}
    </div>
  )
}
