'use client'

import { useEffect, useRef, useState } from 'react'
import type { SkyTheme } from './SkySystem'
import {
  HORIZON_RATIO,
  createBottlesForCount,
  createRandomHorizonFleet,
  sampleOceanWave,
  stepBottles,
  stepShips,
  type HorizonShip,
  type OceanBottle,
} from '../../lib/oceanPhysics'

export type SceneState =
  | 'idle'
  | 'casting'
  | 'waiting'
  | 'reeling'
  | 'caught'
  | 'composing'
  | 'throwing'
  | 'thrown'

type RealisticBayCanvasProps = {
  state: SceneState
  theme: SkyTheme
  availableBottleCount: number
  isGoldenCatch?: boolean
  onBottleClick: () => void
  onShipClick: () => void
}

type EmberParticle = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
}

type ScreenHitBox = {
  kind: 'bottle' | 'ship' | 'fire'
  x: number
  y: number
  r: number
}

// Deterministic hash [0..1) with zero linear correlation
function hash01(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
  return s - Math.floor(s)
}

function shoreEdgeX(width: number, depth: number): number {
  const curve = Math.sin(depth * Math.PI) * 0.035
  return width * (0.87 - depth * 0.42 + curve)
}

function drawBottleOnCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  tiltRad: number,
  isAmber: boolean,
  isHovered: boolean,
  time: number,
  twilightFactor: number,
  isSubmergedHalf = true
) {
  ctx.save()
  ctx.translate(x, y)

  // Expanding surface meniscus rings
  const ringCycle = (time * 0.52 + (isAmber ? 1.4 : 0.2)) % 1
  const ringAlpha = (1 - ringCycle) * (isHovered ? 0.34 : 0.16)
  ctx.strokeStyle = `rgba(215, 236, 240, ${ringAlpha.toFixed(3)})`
  ctx.lineWidth = isHovered ? 1.3 : 0.85
  ctx.beginPath()
  ctx.ellipse(0, 2.2 * scale, (10 + ringCycle * 14) * scale, (3 + ringCycle * 4) * scale, 0, 0, Math.PI * 2)
  ctx.stroke()

  if (isHovered) {
    ctx.strokeStyle = 'rgba(246, 226, 175, 0.36)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.ellipse(0, 1.5 * scale, 16 * scale, 4.8 * scale, 0, 0, Math.PI * 2)
    ctx.stroke()
  }

  ctx.rotate(tiltRad)

  const bw = 11 * scale
  const bh = 24 * scale

  if (isSubmergedHalf) {
    ctx.save()
    ctx.globalAlpha = 0.26
    ctx.fillStyle = '#071F23'
    ctx.beginPath()
    ctx.ellipse(0, 3.8 * scale, bw * 0.7, 3.8 * scale, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  ctx.save()
  if (isSubmergedHalf) {
    ctx.beginPath()
    ctx.rect(-bw * 2, -bh * 1.4, bw * 4, bh * 1.4 + 3 * scale)
    ctx.clip()
  }

  const glassGrad = ctx.createLinearGradient(-bw * 0.6, -bh * 0.6, bw * 0.6, 0)
  if (isAmber) {
    glassGrad.addColorStop(0, 'rgba(92, 54, 24, 0.9)')
    glassGrad.addColorStop(0.35, 'rgba(168, 108, 48, 0.78)')
    glassGrad.addColorStop(0.75, 'rgba(115, 68, 28, 0.86)')
    glassGrad.addColorStop(1, 'rgba(62, 34, 14, 0.94)')
  } else {
    glassGrad.addColorStop(0, 'rgba(26, 62, 49, 0.92)')
    glassGrad.addColorStop(0.35, 'rgba(64, 114, 88, 0.75)')
    glassGrad.addColorStop(0.75, 'rgba(36, 78, 60, 0.86)')
    glassGrad.addColorStop(1, 'rgba(16, 42, 34, 0.94)')
  }

  ctx.fillStyle = glassGrad
  ctx.beginPath()
  ctx.moveTo(-bw * 0.24, -bh * 0.86)
  ctx.lineTo(bw * 0.24, -bh * 0.86)
  ctx.lineTo(bw * 0.26, -bh * 0.56)
  ctx.quadraticCurveTo(bw * 0.54, -bh * 0.44, bw * 0.54, -bh * 0.24)
  ctx.lineTo(bw * 0.52, bh * 0.34)
  ctx.quadraticCurveTo(bw * 0.5, bh * 0.44, 0, bh * 0.44)
  ctx.quadraticCurveTo(-bw * 0.5, bh * 0.44, -bw * 0.52, bh * 0.34)
  ctx.lineTo(-bw * 0.54, -bh * 0.24)
  ctx.quadraticCurveTo(-bw * 0.54, -bh * 0.44, -bw * 0.26, -bh * 0.56)
  ctx.closePath()
  ctx.fill()

  // Rolled cream parchment scroll inside glass
  ctx.fillStyle = 'rgba(241, 228, 198, 0.76)'
  ctx.beginPath()
  ctx.roundRect(-bw * 0.25, -bh * 0.32, bw * 0.5, bh * 0.52, 1.5 * scale)
  ctx.fill()
  ctx.strokeStyle = 'rgba(145, 92, 54, 0.65)'
  ctx.lineWidth = 0.8 * scale
  ctx.beginPath()
  ctx.moveTo(-bw * 0.25, -bh * 0.06)
  ctx.lineTo(bw * 0.25, -bh * 0.06)
  ctx.stroke()

  // Specular highlight along glass edge
  ctx.strokeStyle = `rgba(242, 250, 248, ${(0.34 + twilightFactor * 0.16).toFixed(2)})`
  ctx.lineWidth = 1.1 * scale
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-bw * 0.34, -bh * 0.32)
  ctx.lineTo(-bw * 0.34, bh * 0.12)
  ctx.stroke()

  // Cork stopper
  ctx.fillStyle = '#B88958'
  ctx.beginPath()
  ctx.roundRect(-bw * 0.2, -bh * 1.03, bw * 0.4, bh * 0.2, 1.2 * scale)
  ctx.fill()

  ctx.fillStyle = isAmber ? 'rgba(138, 86, 40, 0.92)' : 'rgba(54, 102, 82, 0.92)'
  ctx.beginPath()
  ctx.roundRect(-bw * 0.29, -bh * 0.89, bw * 0.58, bh * 0.09, 1 * scale)
  ctx.fill()

  ctx.restore()

  if (twilightFactor > 0.15 || isHovered) {
    const glint = 0.16 + Math.sin(time * 3.1 + x * 0.02) * 0.08 + (isHovered ? 0.26 : 0)
    ctx.fillStyle = `rgba(255, 244, 210, ${Math.max(0.08, glint).toFixed(2)})`
    ctx.beginPath()
    ctx.arc(-bw * 0.28, -bh * 0.45, 1.5 * scale, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.restore()
}

function drawHorizonShip(
  ctx: CanvasRenderingContext2D,
  ship: HorizonShip,
  x: number,
  y: number,
  scale: number,
  pitch: number,
  time: number,
  theme: SkyTheme,
  isHovered: boolean
) {
  ctx.save()
  ctx.translate(x, y)

  const distanceAlpha = Math.max(0.56, Math.min(0.92, 0.54 + ship.depth * 2.4))
  ctx.globalAlpha = distanceAlpha

  // Water reflection beneath hull
  ctx.save()
  ctx.globalAlpha = distanceAlpha * 0.24
  ctx.fillStyle = '#0B1B27'
  ctx.beginPath()
  ctx.ellipse(0, 4 * scale, 32 * scale, 5 * scale, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Trailing wake left behind stern (vessel moves left -> right)
  ctx.strokeStyle = 'rgba(220, 238, 244, 0.24)'
  ctx.lineWidth = Math.max(0.8, 1.15 * scale)
  ctx.beginPath()
  ctx.moveTo(-22 * scale, 1.5 * scale)
  ctx.lineTo(-56 * scale, 4.2 * scale)
  ctx.moveTo(-20 * scale, 0.4 * scale)
  ctx.lineTo(-48 * scale, -1.2 * scale)
  ctx.stroke()

  ctx.rotate(pitch)

  const hullDark = '#1A242E'
  const hullHighlight = '#2F3E4C'
  const sailBase =
    theme.period === 'night'
      ? '#8897A6'
      : theme.period === 'golden' || theme.period === 'sunset'
        ? '#EED5BA'
        : '#E7ECF0'
  const sailShade =
    theme.period === 'night'
      ? '#556473'
      : theme.period === 'golden' || theme.period === 'sunset'
        ? '#B99276'
        : '#B5C2CC'

  // Bowsprit facing RIGHT
  ctx.strokeStyle = hullDark
  ctx.lineWidth = Math.max(1.2, 1.7 * scale)
  ctx.beginPath()
  ctx.moveTo(22 * scale, -5 * scale)
  ctx.lineTo(39 * scale, -11 * scale)
  ctx.stroke()

  const hullGrad = ctx.createLinearGradient(0, -10 * scale, 0, 3 * scale)
  hullGrad.addColorStop(0, hullHighlight)
  hullGrad.addColorStop(1, '#0E1720')
  ctx.fillStyle = hullGrad
  ctx.beginPath()
  ctx.moveTo(-25 * scale, -8 * scale)
  ctx.lineTo(-21 * scale, 2 * scale)
  ctx.lineTo(22 * scale, 2 * scale)
  ctx.quadraticCurveTo(30 * scale, -3 * scale, 28 * scale, -9 * scale)
  ctx.lineTo(15 * scale, -6.5 * scale)
  ctx.lineTo(-14 * scale, -6.5 * scale)
  ctx.closePath()
  ctx.fill()

  const sailGrad = ctx.createLinearGradient(-15 * scale, 0, 20 * scale, 0)
  sailGrad.addColorStop(0, sailShade)
  sailGrad.addColorStop(0.55, sailBase)
  sailGrad.addColorStop(1, sailShade)

  const mastCount = ship.kind === 'brig' ? 3 : ship.kind === 'schooner' ? 2 : 1
  const mastXs = mastCount === 3 ? [-11, 2, 15] : mastCount === 2 ? [-7, 9] : [2]
  const mastHeights = mastCount === 3 ? [32, 40, 30] : mastCount === 2 ? [36, 32] : [36]

  mastXs.forEach((mx, idx) => {
    const mh = mastHeights[idx]
    ctx.strokeStyle = '#18232E'
    ctx.lineWidth = Math.max(1.1, 1.6 * scale)
    ctx.beginPath()
    ctx.moveTo(mx * scale, -6 * scale)
    ctx.lineTo(mx * scale, -mh * scale)
    ctx.stroke()

    const billow = (Math.sin(time * 1.4 + ship.phase + idx) * 1.1 + 5.2) * scale
    ctx.fillStyle = sailGrad
    ctx.beginPath()
    ctx.moveTo((mx - 5.5) * scale, (-mh + 5) * scale)
    ctx.quadraticCurveTo(mx + billow, (-mh * 0.56) * scale, (mx + 6.5) * scale, -10 * scale)
    ctx.lineTo((mx - 6) * scale, -10.5 * scale)
    ctx.quadraticCurveTo(mx + billow * 0.65, (-mh * 0.58) * scale, (mx - 5.5) * scale, (-mh + 5) * scale)
    ctx.fill()
  })

  // Leading jib triangle sail
  ctx.fillStyle = sailGrad
  ctx.beginPath()
  ctx.moveTo(mastXs[mastXs.length - 1] * scale, (-mastHeights[mastXs.length - 1] + 6) * scale)
  ctx.lineTo(36 * scale, -10.5 * scale)
  ctx.lineTo((mastXs[mastXs.length - 1] + 2) * scale, -9 * scale)
  ctx.closePath()
  ctx.fill()

  // Rigging stay cables
  ctx.strokeStyle = 'rgba(26, 38, 48, 0.5)'
  ctx.lineWidth = Math.max(0.6, 0.7 * scale)
  ctx.beginPath()
  ctx.moveTo(-24 * scale, -7 * scale)
  ctx.lineTo(mastXs[0] * scale, (-mastHeights[0] + 2) * scale)
  ctx.lineTo(37 * scale, -10.5 * scale)
  ctx.stroke()

  if (ship.hasWarmLantern && theme.lightOpacity > 0.1) {
    const glowAlpha = theme.lightOpacity * (0.75 + Math.sin(time * 5 + ship.phase) * 0.15)
    const lx = -21 * scale
    const ly = -9 * scale
    const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, 12 * scale)
    lg.addColorStop(0, `rgba(255, 224, 145, ${glowAlpha.toFixed(2)})`)
    lg.addColorStop(0.45, `rgba(255, 165, 72, ${(glowAlpha * 0.38).toFixed(2)})`)
    lg.addColorStop(1, 'rgba(255, 165, 72, 0)')
    ctx.fillStyle = lg
    ctx.beginPath()
    ctx.arc(lx, ly, 12 * scale, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#FFF0B8'
    ctx.beginPath()
    ctx.arc(lx, ly, 1.7 * scale, 0, Math.PI * 2)
    ctx.fill()
  }

  if (isHovered) {
    ctx.strokeStyle = 'rgba(246, 228, 186, 0.5)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.ellipse(2 * scale, 2 * scale, 34 * scale, 6 * scale, 0, 0, Math.PI * 2)
    ctx.stroke()
  }

  ctx.restore()
}

export default function RealisticBayCanvas({
  state,
  theme,
  availableBottleCount,
  isGoldenCatch = false,
  onBottleClick,
  onShipClick,
}: RealisticBayCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const themeRef = useRef(theme)
  const stateRef = useRef(state)
  const goldenRef = useRef(isGoldenCatch)

  const bottlesRef = useRef<OceanBottle[]>(createBottlesForCount(availableBottleCount))
  const shipsRef = useRef<HorizonShip[]>(createRandomHorizonFleet())
  const embersRef = useRef<EmberParticle[]>([])
  const hitBoxesRef = useRef<ScreenHitBox[]>([])
  const hoveredKindRef = useRef<'bottle' | 'ship' | 'fire' | null>(null)
  const stageStartRef = useRef<number>(0)
  const prevStateRef = useRef<SceneState>(state)

  const [cursorKind, setCursorKind] = useState<'default' | 'pointer'>('default')
  const [hoverLabel, setHoverLabel] = useState<{ text: string; x: number; y: number } | null>(null)

  useEffect(() => {
    themeRef.current = theme
  }, [theme])

  useEffect(() => {
    goldenRef.current = isGoldenCatch
  }, [isGoldenCatch])

  useEffect(() => {
    if (prevStateRef.current !== state) {
      stageStartRef.current = performance.now()
      prevStateRef.current = state
    }
    stateRef.current = state
  }, [state])

  useEffect(() => {
    bottlesRef.current = createBottlesForCount(availableBottleCount)
  }, [availableBottleCount])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let lastTs = performance.now()
    if (stageStartRef.current === 0) stageStartRef.current = lastTs
    let ambientEmberAcc = 0

    const resize = () => {
      const parent = canvas.parentElement
      const w = parent ? parent.clientWidth : window.innerWidth
      const h = parent ? parent.clientHeight : window.innerHeight
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr)
        canvas.height = Math.floor(h * dpr)
      }
    }

    const renderFrame = (now: number) => {
      resize()
      const dtSec = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000))
      lastTs = now
      const tSec = now / 1000
      const stageAgeSec = (now - stageStartRef.current) / 1000

      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const W = canvas.width / dpr
      const H = canvas.height / dpr
      const currentTheme = themeRef.current
      const currentState = stateRef.current

      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, W, H)

      const horizonY = Math.round(H * HORIZON_RATIO)
      const seaHeight = H - horizonY
      const hitBoxes: ScreenHitBox[] = []

      const fScale = Math.min(1.25, Math.max(0.78, W / 1200))
      // Foreground camera anchor scale (much closer, richly detailed fisherman/tent/fire!)
      const fgScale = Math.min(1.42, Math.max(0.84, Math.min(W / 1080, H / 640)))

      stepBottles(bottlesRef.current, dtSec)
      stepShips(shipsRef.current, dtSec)

      // ── 1. OCEAN WATER BASE GRADIENT ──
      const waterGrad = ctx.createLinearGradient(0, horizonY - 2, 0, H)
      waterGrad.addColorStop(0, currentTheme.seaHorizon)
      waterGrad.addColorStop(0.36, currentTheme.seaMid)
      waterGrad.addColorStop(1, currentTheme.seaDeep)
      ctx.fillStyle = waterGrad
      ctx.fillRect(0, horizonY - 2, W, seaHeight + 4)

      // Horizon atmospheric haze mist seam
      const seamGrad = ctx.createLinearGradient(0, horizonY - 10, 0, horizonY + 32)
      seamGrad.addColorStop(0, currentTheme.skyHorizon)
      seamGrad.addColorStop(0.32, currentTheme.seaHorizon)
      seamGrad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.save()
      ctx.globalAlpha = 0.45 + currentTheme.mistOpacity * 0.25
      ctx.fillStyle = seamGrad
      ctx.fillRect(0, horizonY - 10, W, 42)
      ctx.restore()

      // ── 2. SOLAR / LUNAR SPECULAR WAVE GLITTER COLUMN ──
      const lightNormX =
        (currentTheme.sunOpacity >= currentTheme.moonOpacity ? currentTheme.sunX : currentTheme.moonX) / 100
      const lightCenterX = W * lightNormX

      if (currentTheme.seaGlitterOpacity > 0.04) {
        const bandCount = 68
        for (let i = 0; i < bandCount; i++) {
          const d = 0.03 + (i / bandCount) * 0.94
          const yBand = horizonY + Math.pow(d, 1.38) * seaHeight
          const spread = W * (0.02 + d * 0.16)
          const jitterX = (hash01(i + 1) - 0.5) * spread * 1.1
          const wave = sampleOceanWave(lightNormX + jitterX / W, d, tSec)
          const shimmerOffset = Math.sin(tSec * 2.2 + i * 2.1) * (5 + d * 18) + jitterX
          const streakW = (7 + d * 28) * (0.45 + 0.65 * hash01(i * 3 + 7))
          const alpha =
            currentTheme.seaGlitterOpacity *
            (0.12 + 0.26 * Math.abs(Math.sin(tSec * 1.7 + i * 2.9))) *
            (1 - Math.abs(wave.slope) * 1.1)

          if (alpha > 0.015) {
            ctx.fillStyle = currentTheme.seaGlitter
            ctx.globalAlpha = Math.max(0.02, Math.min(0.46, alpha))
            ctx.beginPath()
            ctx.ellipse(
              lightCenterX + shimmerOffset + wave.height * 1.8,
              yBand,
              Math.max(3, Math.min(spread * 0.42, streakW)),
              Math.max(0.7, 0.75 + d * 1.2),
              wave.slope * 0.35,
              0,
              Math.PI * 2
            )
            ctx.fill()
          }
        }
        ctx.globalAlpha = 1
      }

      // ── 3. SOFT ORGANIC OCEAN SWELL FACETS ──
      const swellRows = 24
      for (let r = 0; r < swellRows; r++) {
        const d = 0.06 + (r / swellRows) * 0.9
        const baseY = horizonY + Math.pow(d, 1.34) * seaHeight
        const rightEdge = shoreEdgeX(W, d)
        const strokeAlpha = (0.04 + d * 0.065) * (0.7 + currentTheme.seaGlitterOpacity * 0.35)

        ctx.strokeStyle = currentTheme.seaCrest
        ctx.lineWidth = 0.65 + d * 1.05
        ctx.globalAlpha = strokeAlpha

        let drawing = false
        ctx.beginPath()
        const stepX = Math.max(16, W / 46)
        for (let sx = 0; sx <= rightEdge + 12; sx += stepX) {
          const nx = sx / W
          const { height } = sampleOceanWave(nx, d, tSec)
          const sy = baseY + height * (0.45 + d * 0.65)
          const breakMask = Math.sin(nx * 17 + r * 3.1 - tSec * 0.85)
          if (breakMask > -0.22) {
            if (!drawing) {
              ctx.moveTo(sx, sy)
              drawing = true
            } else {
              ctx.lineTo(sx, sy)
            }
          } else {
            drawing = false
          }
        }
        ctx.stroke()
      }
      ctx.globalAlpha = 1

      // Uncorrelated organic sea-surface bioluminescence glints at night (no linear dots!)
      if (currentTheme.bioluminescence > 0.25) {
        ctx.fillStyle = '#89EAD7'
        for (let i = 0; i < 16; i++) {
          const hX = hash01(i * 19 + 3)
          const hD = hash01(i * 37 + 11)
          const bx = ((hX + tSec * 0.004) % 1) * (W * 0.48)
          const bd = 0.28 + hD * 0.66
          const by = horizonY + Math.pow(bd, 1.2) * seaHeight + sampleOceanWave(bx / W, bd, tSec).height
          const pulse = Math.max(0, Math.sin(tSec * 2.1 + i * 4.3))
          if (pulse > 0.2) {
            ctx.globalAlpha = currentTheme.bioluminescence * pulse * 0.28
            ctx.beginPath()
            ctx.arc(bx, by, 0.9 + bd * 0.9, 0, Math.PI * 2)
            ctx.fill()
          }
        }
        ctx.globalAlpha = 1
      }

      // ── 4. RANDOM FAR-HORIZON SHIPS SAILING LEFT TO RIGHT ──
      const sortedShips = [...shipsRef.current].sort((a, b) => a.depth - b.depth)
      for (const ship of sortedShips) {
        const sx = ship.x * W
        const wSample = sampleOceanWave(ship.x, ship.depth, tSec)
        const sy = horizonY + ship.depth * seaHeight + wSample.height * 0.45
        const isHovered = hoveredKindRef.current === 'ship'
        drawHorizonShip(
          ctx,
          ship,
          sx,
          sy,
          ship.scale * Math.min(1.15, Math.max(0.75, W / 1280)),
          wSample.slope * 0.65,
          tSec,
          currentTheme,
          isHovered
        )
        hitBoxes.push({ kind: 'ship', x: sx, y: sy - 10 * ship.scale, r: 28 * ship.scale })
      }

      // ── 5. SERVER-SYNCED FLOATING BOTTLES (LEFT -> RIGHT) ──
      const sortedBottles = [...bottlesRef.current].sort((a, b) => a.depth - b.depth)
      const twilightFactor = Math.max(currentTheme.lightOpacity, currentTheme.seaGlitterOpacity * 0.6)

      for (const bottle of sortedBottles) {
        const bx = bottle.x * W
        const wSample = sampleOceanWave(bottle.x, bottle.depth, tSec)
        const by = horizonY + Math.pow(bottle.depth, 1.18) * seaHeight + wSample.height
        const tilt =
          wSample.slope * 1.6 +
          Math.sin(tSec * 2.0 + bottle.phase) * 0.045 +
          bottle.tiltBias
        const bScale = bottle.scale * fScale
        const bottleHovered = hoveredKindRef.current === 'bottle'

        drawBottleOnCanvas(
          ctx,
          bx,
          by,
          bScale,
          tilt,
          bottle.isAmber,
          bottleHovered,
          tSec,
          twilightFactor,
          true
        )

        hitBoxes.push({
          kind: 'bottle',
          x: bx,
          y: by - 6 * bScale,
          r: Math.max(22, 26 * bScale),
        })
      }

      // ── 6. EASTERN COASTLINE, TEXTURED SAND, LAYERED TREELINE & NATURAL GRASS ──
      const shoreTopY = horizonY + seaHeight * 0.04
      const topRightX = shoreEdgeX(W, 0.04)

      // Incoming tidal surf swash & wet-sand sky reflection band
      const washShift = Math.sin(tSec * 0.85) * 7 + Math.cos(tSec * 1.35) * 2.5
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(W, shoreTopY)
      ctx.lineTo(topRightX - 20, shoreTopY)
      for (let d = 0.04; d <= 1.03; d += 0.03) {
        const sy = horizonY + d * seaHeight
        const sx = shoreEdgeX(W, d) - 12 + washShift * (0.35 + d * 0.65)
        ctx.lineTo(sx, sy)
      }
      ctx.lineTo(W, H)
      ctx.closePath()
      ctx.fillStyle = currentTheme.sandWet
      ctx.globalAlpha = 0.78
      ctx.fill()

      // Soft double surf foam ribbon along wet beach edge
      ctx.beginPath()
      for (let d = 0.05; d <= 1.0; d += 0.025) {
        const sy = horizonY + d * seaHeight
        const sx =
          shoreEdgeX(W, d) -
          12 +
          washShift * (0.35 + d * 0.65) +
          Math.sin(d * 24 + tSec * 2.0) * 2.5
        if (d <= 0.06) ctx.moveTo(sx, sy)
        else ctx.lineTo(sx, sy)
      }
      ctx.strokeStyle = 'rgba(232, 244, 246, 0.36)'
      ctx.lineWidth = 1.8
      ctx.stroke()
      ctx.restore()

      // Dry Sandy Shore Bank
      const sandGrad = ctx.createLinearGradient(W * 0.44, H * 0.5, W, H * 0.94)
      sandGrad.addColorStop(0, currentTheme.sandWet)
      sandGrad.addColorStop(0.24, currentTheme.sandMid)
      sandGrad.addColorStop(1, currentTheme.sandLit)

      ctx.beginPath()
      ctx.moveTo(W, shoreTopY - 4)
      ctx.lineTo(topRightX, shoreTopY - 4)
      for (let d = 0.04; d <= 1.03; d += 0.03) {
        const sy = horizonY + d * seaHeight
        const sx = shoreEdgeX(W, d)
        ctx.lineTo(sx, sy)
      }
      ctx.lineTo(W, H + 4)
      ctx.closePath()
      ctx.fillStyle = sandGrad
      ctx.fill()

      // Grassy Berm Slope along Right Coast
      const grassGrad = ctx.createLinearGradient(W * 0.56, H * 0.45, W, H)
      grassGrad.addColorStop(0, currentTheme.grassShadow)
      grassGrad.addColorStop(0.45, currentTheme.grassMid)
      grassGrad.addColorStop(1, currentTheme.grassLit)

      ctx.beginPath()
      ctx.moveTo(W, shoreTopY - 8)
      ctx.lineTo(W * 0.895, shoreTopY + seaHeight * 0.03)
      ctx.quadraticCurveTo(W * 0.78, H * 0.62, W * 0.635, H * 0.77)
      ctx.quadraticCurveTo(W * 0.565, H * 0.88, W * 0.545, H + 4)
      ctx.lineTo(W, H + 4)
      ctx.closePath()
      ctx.fillStyle = grassGrad
      ctx.fill()

      // Subtle beach turf contour shadow under dune ledge
      ctx.strokeStyle = 'rgba(18, 28, 16, 0.3)'
      ctx.lineWidth = 3.5
      ctx.beginPath()
      ctx.moveTo(W * 0.895, shoreTopY + seaHeight * 0.03)
      ctx.quadraticCurveTo(W * 0.78, H * 0.62, W * 0.635, H * 0.77)
      ctx.quadraticCurveTo(W * 0.565, H * 0.88, W * 0.545, H + 4)
      ctx.stroke()

      // Dense Wooded Headland Ridge & Asymmetric Wind-Sculpted Coastal Trees
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(W, horizonY + seaHeight * 0.01)
      ctx.quadraticCurveTo(W * 0.89, horizonY + seaHeight * 0.04, W * 0.815, H * 0.505)
      ctx.quadraticCurveTo(W * 0.88, H * 0.545, W, H * 0.56)
      ctx.closePath()
      ctx.fillStyle = currentTheme.pineShadow
      ctx.fill()
      ctx.restore()

      const drawNaturalCoastalTree = (
        cx: number,
        baseY: number,
        treeH: number,
        spreadW: number,
        baseColor: string,
        highlightColor: string,
        seed: number
      ) => {
        const sway = Math.sin(tSec * 0.85 + seed) * 2.0
        const windLean = spreadW * 0.14
        ctx.save()

        // Irregular gently tapering wind-bent trunk
        ctx.strokeStyle = '#1B1714'
        ctx.lineWidth = Math.max(2.2, spreadW * 0.1)
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(cx, baseY + 3)
        ctx.quadraticCurveTo(cx + windLean * 0.4, baseY - treeH * 0.45, cx + windLean + sway * 0.4, baseY - treeH * 0.86)
        ctx.stroke()

        // Main exposed bough branches
        ctx.lineWidth = Math.max(1.2, spreadW * 0.045)
        ctx.beginPath()
        ctx.moveTo(cx + windLean * 0.45, baseY - treeH * 0.5)
        ctx.lineTo(cx - spreadW * 0.36, baseY - treeH * 0.62)
        ctx.moveTo(cx + windLean * 0.62, baseY - treeH * 0.68)
        ctx.lineTo(cx + spreadW * 0.42 + windLean, baseY - treeH * 0.76)
        ctx.stroke()

        // Organic asymmetrical layered foliage puffs (no stacked cone triangles!)
        const tuftCount = 15
        for (let k = 0; k < tuftCount; k++) {
          const frac = k / (tuftCount - 1) // 0 bottom -> 1 crown top
          const hPos = baseY - treeH * (0.28 + frac * 0.68)
          const rX = ((hash01(seed * 13 + k * 5) - 0.45) * spreadW * (1.28 - frac * 0.72)) + windLean * frac + sway * frac
          const rY = (hash01(seed * 7 + k * 11) - 0.5) * treeH * 0.11
          const radX = spreadW * (0.34 - frac * 0.14) * (0.82 + hash01(seed + k * 3) * 0.45)
          const radY = radX * (0.58 + hash01(seed + k * 9) * 0.25)

          ctx.fillStyle = k % 3 === 2 ? highlightColor : baseColor
          ctx.beginPath()
          ctx.ellipse(cx + rX, hPos + rY, radX, radY, (hash01(seed + k) - 0.5) * 0.4, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }

      drawNaturalCoastalTree(W * 0.845, H * 0.525, H * 0.135, W * 0.036, currentTheme.pineShadow, currentTheme.pineMid, 1.2)
      drawNaturalCoastalTree(W * 0.89, H * 0.515, H * 0.17, W * 0.046, currentTheme.pineShadow, currentTheme.pineMid, 2.7)
      drawNaturalCoastalTree(W * 0.935, H * 0.525, H * 0.195, W * 0.052, currentTheme.pineMid, currentTheme.pineLit, 4.1)
      drawNaturalCoastalTree(W * 0.982, H * 0.545, H * 0.21, W * 0.058, currentTheme.pineShadow, currentTheme.pineLit, 5.9)
      drawNaturalCoastalTree(W * 0.918, H * 0.558, H * 0.145, W * 0.04, currentTheme.pineMid, currentTheme.pineLit, 7.3)

      if (currentTheme.mistOpacity > 0.05) {
        const mistGrad = ctx.createLinearGradient(W * 0.78, H * 0.43, W, H * 0.58)
        mistGrad.addColorStop(0, 'rgba(220, 232, 240, 0)')
        mistGrad.addColorStop(0.55, `rgba(220, 232, 240, ${(currentTheme.mistOpacity * 0.24).toFixed(2)})`)
        mistGrad.addColorStop(1, `rgba(220, 232, 240, ${(currentTheme.mistOpacity * 0.16).toFixed(2)})`)
        ctx.fillStyle = mistGrad
        ctx.fillRect(W * 0.78, H * 0.43, W * 0.22, H * 0.15)
      }

      // Organic Weathered Granite Shoreline Boulders
      const drawBoulder = (rx: number, ry: number, rw: number, rh: number) => {
        ctx.save()
        ctx.fillStyle = 'rgba(10, 14, 16, 0.28)'
        ctx.beginPath()
        ctx.ellipse(rx + rw * 0.15, ry + rh * 0.4, rw * 1.02, rh * 0.62, 0, 0, Math.PI * 2)
        ctx.fill()

        const bg = ctx.createRadialGradient(rx - rw * 0.25, ry - rh * 0.35, 1, rx, ry, rw * 1.15)
        bg.addColorStop(0, '#5E5850')
        bg.addColorStop(0.6, '#3B3732')
        bg.addColorStop(1, '#1F1D1B')
        ctx.fillStyle = bg
        ctx.beginPath()
        ctx.moveTo(rx - rw * 0.9, ry + rh * 0.35)
        ctx.quadraticCurveTo(rx - rw * 0.85, ry - rh * 0.65, rx - rw * 0.1, ry - rh * 0.85)
        ctx.quadraticCurveTo(rx + rw * 0.75, ry - rh * 0.7, rx + rw * 0.95, ry + rh * 0.25)
        ctx.quadraticCurveTo(rx + rw * 0.4, ry + rh * 0.65, rx - rw * 0.9, ry + rh * 0.35)
        ctx.closePath()
        ctx.fill()
        ctx.restore()
      }
      drawBoulder(W * 0.73, H * 0.685, 15 * fgScale, 9 * fgScale)
      drawBoulder(W * 0.65, H * 0.77, 11 * fgScale, 6.5 * fgScale)
      drawBoulder(W * 0.59, H * 0.91, 18 * fgScale, 10.5 * fgScale)

      // Dense Multi-Blade Coastal Marram Grass (tapered organic sedge blades, zero rakes!)
      const drawMarramCluster = (gx: number, gy: number, count: number, hMax: number, seedBase: number) => {
        // Dark grassy root mound shadow
        ctx.fillStyle = 'rgba(14, 24, 14, 0.35)'
        ctx.beginPath()
        ctx.ellipse(gx, gy + 2, count * 1.5 * fgScale, 4 * fgScale, 0, 0, Math.PI * 2)
        ctx.fill()

        for (let b = 0; b < count; b++) {
          const r1 = hash01(seedBase + b * 3)
          const r2 = hash01(seedBase + b * 7 + 1)
          const rootX = gx + (r1 - 0.5) * (count * 2.2) * fgScale
          const bladeH = hMax * (0.48 + r2 * 0.72) * fgScale
          const lean = (r1 - 0.5) * 18 * fgScale
          const windGust =
            Math.sin(tSec * 2.1 - rootX * 0.015 + r2 * 2) * (6 + r2 * 5) * fgScale +
            Math.cos(tSec * 0.8) * 3 * fgScale
          const tipX = rootX + lean + windGust
          const tipY = gy - bladeH
          const midX = rootX + (lean + windGust) * 0.36
          const midY = gy - bladeH * 0.52

          const wBase = (1.6 + r2 * 1.1) * fgScale
          ctx.fillStyle =
            b % 4 === 0
              ? currentTheme.foliageLit
              : b % 2 === 0
                ? currentTheme.foliageDark
                : '#233C29'

          ctx.beginPath()
          ctx.moveTo(rootX - wBase * 0.5, gy + 1)
          ctx.quadraticCurveTo(midX - wBase * 0.25, midY, tipX, tipY)
          ctx.quadraticCurveTo(midX + wBase * 0.35, midY, rootX + wBase * 0.5, gy + 1)
          ctx.closePath()
          ctx.fill()
        }
      }

      drawMarramCluster(W * 0.75, H * 0.68, 16, 26, 10)
      drawMarramCluster(W * 0.675, H * 0.81, 18, 30, 40)
      drawMarramCluster(W * 0.615, H * 0.94, 22, 34, 80)
      drawMarramCluster(W * 0.945, H * 0.93, 24, 38, 120)
      drawMarramCluster(W * 0.955, H * 0.76, 14, 25, 160)

      // ── 7. REALISTIC CURVED-POLE DOME EXPEDITION TENT ──
      const tentX = W * 0.875
      const tentY = H * 0.84
      const tw = 104 * fgScale
      const th = 64 * fgScale

      ctx.save()
      // Soft ambient ground shadow underneath waterproof bathtub floor
      ctx.fillStyle = 'rgba(8, 12, 12, 0.48)'
      ctx.beginPath()
      ctx.ellipse(tentX + 5 * fgScale, tentY + 4 * fgScale, tw * 0.74, 13 * fgScale, 0.03, 0, Math.PI * 2)
      ctx.fill()

      // Tensioned nylon guy ropes anchored cleanly to corner ground pegs
      ctx.strokeStyle = 'rgba(210, 198, 178, 0.36)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(tentX - tw * 0.42, tentY - th * 0.55)
      ctx.lineTo(tentX - tw * 0.78, tentY + 6 * fgScale)
      ctx.moveTo(tentX + tw * 0.36, tentY - th * 0.56)
      ctx.lineTo(tentX + tw * 0.82, tentY + 3 * fgScale)
      ctx.stroke()

      // Main curved nylon dome canopy (smooth radial shading instead of sharp polygon triangles)
      const domeGrad = ctx.createRadialGradient(
        tentX - tw * 0.15,
        tentY - th * 0.52,
        6 * fgScale,
        tentX + tw * 0.12,
        tentY - th * 0.25,
        tw * 0.95
      )
      domeGrad.addColorStop(0, currentTheme.lightOpacity > 0.2 ? '#9C8360' : '#B5A58A')
      domeGrad.addColorStop(0.55, currentTheme.lightOpacity > 0.2 ? '#595A47' : '#737660')
      domeGrad.addColorStop(1, '#262B24')
      ctx.fillStyle = domeGrad
      ctx.beginPath()
      ctx.moveTo(tentX - tw * 0.62, tentY + 2 * fgScale)
      ctx.bezierCurveTo(
        tentX - tw * 0.58,
        tentY - th * 0.85,
        tentX - tw * 0.24,
        tentY - th * 1.05,
        tentX - tw * 0.04,
        tentY - th
      )
      ctx.bezierCurveTo(
        tentX + tw * 0.26,
        tentY - th * 1.02,
        tentX + tw * 0.62,
        tentY - th * 0.72,
        tentX + tw * 0.66,
        tentY - 1 * fgScale
      )
      ctx.quadraticCurveTo(tentX + tw * 0.12, tentY + 6 * fgScale, tentX - tw * 0.62, tentY + 2 * fgScale)
      ctx.closePath()
      ctx.fill()

      // Dark waterproof floor skirt & side shadow fold
      ctx.fillStyle = '#1E231D'
      ctx.beginPath()
      ctx.moveTo(tentX - tw * 0.62, tentY + 1 * fgScale)
      ctx.quadraticCurveTo(tentX + tw * 0.12, tentY + 6 * fgScale, tentX + tw * 0.66, tentY - 1 * fgScale)
      ctx.lineTo(tentX + tw * 0.65, tentY + 3 * fgScale)
      ctx.quadraticCurveTo(tentX + tw * 0.12, tentY + 10 * fgScale, tentX - tw * 0.61, tentY + 5 * fgScale)
      ctx.closePath()
      ctx.fill()

      // Curved fiberglass pole seam & top rainfly cap
      ctx.strokeStyle = 'rgba(24, 24, 22, 0.45)'
      ctx.lineWidth = 1.8 * fgScale
      ctx.beginPath()
      ctx.moveTo(tentX - tw * 0.26, tentY + 4 * fgScale)
      ctx.quadraticCurveTo(tentX - tw * 0.16, tentY - th * 0.82, tentX - tw * 0.04, tentY - th)
      ctx.quadraticCurveTo(tentX + tw * 0.2, tentY - th * 0.72, tentX + tw * 0.34, tentY + 4 * fgScale)
      ctx.stroke()

      // Arched zippered tent doorway with warm diffused hanging lantern interior
      const tentGlow = 0.24 + currentTheme.lightOpacity * 0.76
      const tg = ctx.createRadialGradient(
        tentX - tw * 0.18,
        tentY - th * 0.34,
        2,
        tentX - tw * 0.16,
        tentY - th * 0.25,
        tw * 0.36
      )
      tg.addColorStop(0, `rgba(255, 226, 152, ${(tentGlow * 0.94).toFixed(2)})`)
      tg.addColorStop(0.5, `rgba(218, 122, 42, ${(tentGlow * 0.55).toFixed(2)})`)
      tg.addColorStop(1, 'rgba(18, 17, 15, 0.94)')
      ctx.fillStyle = tg
      ctx.beginPath()
      ctx.moveTo(tentX - tw * 0.38, tentY + 3 * fgScale)
      ctx.bezierCurveTo(
        tentX - tw * 0.34,
        tentY - th * 0.58,
        tentX - tw * 0.06,
        tentY - th * 0.62,
        tentX + tw * 0.02,
        tentY + 4 * fgScale
      )
      ctx.closePath()
      ctx.fill()

      // Dark subtle zipper rim & gathered canvas flap
      ctx.strokeStyle = '#1E1A16'
      ctx.lineWidth = 1.4
      ctx.stroke()
      ctx.restore()

      // ── 8. FOREGROUND REALISTIC HEARTH CAMPFIRE & DRIFTING SPARKS ──
      const fireX = W * 0.745
      const fireY = H * 0.875
      const fireFlicker = 0.9 + Math.sin(tSec * 15) * 0.07 + Math.cos(tSec * 24) * 0.04

      // Low grazing firelight reflection across beach stones, sand & grass
      const groundLight = ctx.createRadialGradient(fireX, fireY, 4, fireX, fireY, 175 * fgScale * fireFlicker)
      groundLight.addColorStop(
        0,
        `rgba(255, 160, 56, ${((0.32 + currentTheme.campfireGlow * 0.36) * fireFlicker).toFixed(2)})`
      )
      groundLight.addColorStop(
        0.45,
        `rgba(205, 82, 26, ${((0.12 + currentTheme.campfireGlow * 0.16) * fireFlicker).toFixed(2)})`
      )
      groundLight.addColorStop(1, 'rgba(205, 82, 26, 0)')
      ctx.fillStyle = groundLight
      ctx.beginPath()
      ctx.ellipse(fireX, fireY + 2 * fgScale, 175 * fgScale, 68 * fgScale, 0, 0, Math.PI * 2)
      ctx.fill()

      // Glowing hot coal bed underneath logs
      const coalGrad = ctx.createRadialGradient(fireX, fireY + 1, 2, fireX, fireY + 1, 22 * fgScale)
      coalGrad.addColorStop(0, '#FFAE42')
      coalGrad.addColorStop(0.55, '#B8360C')
      coalGrad.addColorStop(1, 'rgba(35, 16, 10, 0)')
      ctx.fillStyle = coalGrad
      ctx.beginPath()
      ctx.ellipse(fireX, fireY + 1, 22 * fgScale, 8 * fgScale, 0, 0, Math.PI * 2)
      ctx.fill()

      // Natural irregular river stones surrounding hearth
      const stoneCount = 10
      for (let s = 0; s < stoneCount; s++) {
        const ang = (s / stoneCount) * Math.PI * 2 + 0.18
        const rRx = (24 + hash01(s + 9) * 5) * fgScale
        const rRy = (9.5 + hash01(s + 17) * 2) * fgScale
        const sx = fireX + Math.cos(ang) * rRx
        const sy = fireY + Math.sin(ang) * rRy
        const sw = (6.2 + hash01(s + 21) * 3.5) * fgScale
        const sh = (4.0 + hash01(s + 29) * 2.2) * fgScale
        const sg = ctx.createRadialGradient(
          sx + (fireX - sx) * 0.3,
          sy + (fireY - sy) * 0.3,
          0.5,
          sx,
          sy,
          sw
        )
        sg.addColorStop(0, '#784E32')
        sg.addColorStop(0.65, '#3E3833')
        sg.addColorStop(1, '#201D1A')
        ctx.fillStyle = sg
        ctx.beginPath()
        ctx.ellipse(sx, sy, sw, sh, ang * 0.4, 0, Math.PI * 2)
        ctx.fill()
      }

      // Charred driftwood logs with warm firelit inner rims
      ctx.lineCap = 'round'
      ctx.strokeStyle = '#2B1B12'
      ctx.lineWidth = 6 * fgScale
      ctx.beginPath()
      ctx.moveTo(fireX - 20 * fgScale, fireY + 3 * fgScale)
      ctx.lineTo(fireX + 16 * fgScale, fireY - 5 * fgScale)
      ctx.moveTo(fireX - 15 * fgScale, fireY - 5 * fgScale)
      ctx.lineTo(fireX + 20 * fgScale, fireY + 3.5 * fgScale)
      ctx.moveTo(fireX - 3 * fgScale, fireY + 5 * fgScale)
      ctx.lineTo(fireX + 4 * fgScale, fireY - 8 * fgScale)
      ctx.stroke()

      // 6 layered turbulent flame ribbons with realistic flickering tongues
      for (let f = 0; f < 6; f++) {
        const offsetX = (f - 2.5) * 4.2 * fgScale + Math.sin(tSec * 12 + f * 1.9) * 2.6 * fgScale
        const fx = fireX + offsetX
        const heightRatio = f === 2 || f === 3 ? 1.0 : f === 1 || f === 4 ? 0.78 : 0.56
        const fh = 38 * fgScale * heightRatio * fireFlicker
        const lean = Math.sin(tSec * 8 + f * 1.3) * 5 * fgScale + 4 * fgScale
        const flGrad = ctx.createLinearGradient(fx, fireY, fx + lean, fireY - fh)
        flGrad.addColorStop(0, 'rgba(255, 245, 195, 0.96)')
        flGrad.addColorStop(0.32, 'rgba(255, 168, 52, 0.9)')
        flGrad.addColorStop(0.75, 'rgba(218, 68, 24, 0.55)')
        flGrad.addColorStop(1, 'rgba(180, 42, 18, 0)')
        ctx.fillStyle = flGrad
        ctx.beginPath()
        ctx.moveTo(fx - 7 * fgScale, fireY)
        ctx.bezierCurveTo(
          fx - 9 * fgScale,
          fireY - fh * 0.35,
          fx + lean * 0.4 - 4 * fgScale,
          fireY - fh * 0.75,
          fx + lean,
          fireY - fh
        )
        ctx.bezierCurveTo(
          fx + lean * 0.4 + 5 * fgScale,
          fireY - fh * 0.7,
          fx + 8 * fgScale,
          fireY - fh * 0.3,
          fx + 7 * fgScale,
          fireY
        )
        ctx.closePath()
        ctx.fill()
      }

      // Curling woodsmoke plumes drifting lightly with ocean breeze
      for (let sm = 0; sm < 4; sm++) {
        const smPhase = (tSec * 0.22 + sm * 0.25) % 1
        const smX = fireX + smPhase * 28 * fgScale + Math.sin(smPhase * 7 + sm) * 7
        const smY = fireY - 32 * fgScale - smPhase * 76 * fgScale
        const smR = (8 + smPhase * 22) * fgScale
        ctx.fillStyle = `rgba(195, 206, 216, ${((1 - smPhase) * 0.1).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(smX, smY, smR, 0, Math.PI * 2)
        ctx.fill()
      }

      ambientEmberAcc += dtSec
      if (ambientEmberAcc > 0.2) {
        ambientEmberAcc = 0
        embersRef.current.push({
          x: fireX + (Math.random() - 0.5) * 14 * fgScale,
          y: fireY - 16 * fgScale,
          vx: 10 + Math.random() * 20,
          vy: -(30 + Math.random() * 44),
          life: 0,
          maxLife: 1.1 + Math.random() * 1.1,
          size: (1.4 + Math.random() * 1.6) * fgScale,
        })
      }

      const nextEmbers: EmberParticle[] = []
      for (const em of embersRef.current) {
        em.life += dtSec
        if (em.life >= em.maxLife) continue
        em.x += (em.vx + Math.sin(tSec * 6 + em.y * 0.05) * 11) * dtSec
        em.y += em.vy * dtSec
        const alpha = 1 - em.life / em.maxLife
        ctx.fillStyle = `rgba(255, 206, 108, ${alpha.toFixed(2)})`
        ctx.beginPath()
        ctx.arc(em.x, em.y, em.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2)
        ctx.fill()
        nextEmbers.push(em)
      }
      embersRef.current = nextEmbers

      hitBoxes.push({ kind: 'fire', x: fireX, y: fireY - 10 * fgScale, r: 38 * fgScale })

      // ── 9. CLOSE-TO-CAMERA WEATHERED PIER, PILINGS, LANTERN & RIPPLING REFLECTION ──
      const pierRightX = shoreEdgeX(W, 0.56) + 34 * fgScale
      const pierLeftX = Math.min(pierRightX - 185 * fgScale, W * 0.48)
      const pierDeckY = H * 0.655
      const deckPerspectiveOffset = 34 * fgScale
      const pilingLen = 78 * fgScale

      const pilingXs = [
        pierLeftX + 18 * fgScale,
        (pierLeftX + pierRightX) * 0.48,
        pierRightX - 24 * fgScale,
      ]
      for (const px of pilingXs) {
        // Organic wave-broken reflection under pilings
        ctx.save()
        ctx.globalAlpha = 0.34
        ctx.fillStyle = '#07141A'
        for (let r = 0; r < 6; r++) {
          const rw = (14 - r * 1.4) * fgScale
          const rxShift = Math.sin(tSec * 2.6 + r + px * 0.01) * (3 + r * 1.2)
          ctx.fillRect(px - rw * 0.5 + rxShift, pierDeckY + pilingLen + r * 6 * fgScale, rw, 3.2 * fgScale)
        }
        ctx.restore()

        // Vertical heavy timber post darkened at wet tidal band
        const postGrad = ctx.createLinearGradient(px - 7 * fgScale, pierDeckY, px + 7 * fgScale, pierDeckY + pilingLen)
        postGrad.addColorStop(0, '#59412F')
        postGrad.addColorStop(0.55, '#3E2E21')
        postGrad.addColorStop(0.75, '#251F19')
        postGrad.addColorStop(1, '#141B19')
        ctx.fillStyle = postGrad
        ctx.fillRect(px - 7 * fgScale, pierDeckY + 2 * fgScale, 14 * fgScale, pilingLen)

        // Subtle cross bracing timber beam
        ctx.strokeStyle = '#332418'
        ctx.lineWidth = 4 * fgScale
        ctx.beginPath()
        ctx.moveTo(px - 7 * fgScale, pierDeckY + 18 * fgScale)
        ctx.lineTo(px + 28 * fgScale, pierDeckY + 42 * fgScale)
        ctx.stroke()
      }

      // Pier structural side girder
      ctx.fillStyle = '#2B1F16'
      ctx.beginPath()
      ctx.moveTo(pierLeftX, pierDeckY + 12 * fgScale)
      ctx.lineTo(pierRightX + 12 * fgScale, pierDeckY + 12 * fgScale)
      ctx.lineTo(pierRightX + 12 * fgScale, pierDeckY + 21 * fgScale)
      ctx.lineTo(pierLeftX, pierDeckY + 20 * fgScale)
      ctx.closePath()
      ctx.fill()

      // Perspective Weathered Wood Planks with Dark Gaps Between Boards
      const plankCount = 12
      for (let p = 0; p < plankCount; p++) {
        const u0 = p / plankCount
        const u1 = (p + 0.88) / plankCount
        const topX0 = pierLeftX + 26 * fgScale + u0 * (pierRightX + 10 * fgScale - pierLeftX)
        const topX1 = pierLeftX + 26 * fgScale + u1 * (pierRightX + 10 * fgScale - pierLeftX)
        const btmX0 = pierLeftX + u0 * (pierRightX + 12 * fgScale - pierLeftX)
        const btmX1 = pierLeftX + u1 * (pierRightX + 12 * fgScale - pierLeftX)

        const shadeShift = p % 3 === 0 ? '#5C4430' : p % 2 === 0 ? '#6E533B' : '#644B36'
        ctx.fillStyle = shadeShift
        ctx.beginPath()
        ctx.moveTo(topX0, pierDeckY - deckPerspectiveOffset)
        ctx.lineTo(topX1, pierDeckY - deckPerspectiveOffset)
        ctx.lineTo(btmX1, pierDeckY + 12 * fgScale)
        ctx.lineTo(btmX0, pierDeckY + 12 * fgScale)
        ctx.closePath()
        ctx.fill()

        // Warm top plank bevel highlight
        ctx.strokeStyle = 'rgba(220, 190, 155, 0.14)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(btmX0, pierDeckY + 11 * fgScale)
        ctx.lineTo(btmX1, pierDeckY + 11 * fgScale)
        ctx.stroke()
      }

      // Iron mooring cleat + coiled rope near pier edge
      const ropeX = pierLeftX + 42 * fgScale
      const ropeY = pierDeckY - 6 * fgScale
      ctx.strokeStyle = '#9C8260'
      ctx.lineWidth = 2.6 * fgScale
      for (let c = 0; c < 3; c++) {
        ctx.beginPath()
        ctx.ellipse(ropeX, ropeY + c * 1.5 * fgScale, (11 - c * 1.6) * fgScale, (4 - c * 0.4) * fgScale, 0, 0, Math.PI * 2)
        ctx.stroke()
      }

      // End Bollard & Brass Storm Lantern
      const postX = pierLeftX + 14 * fgScale
      const postTopY = pierDeckY - 34 * fgScale
      ctx.fillStyle = '#38271B'
      ctx.fillRect(postX - 6 * fgScale, postTopY, 12 * fgScale, 38 * fgScale)

      const lanX = postX - 2 * fgScale
      const lanY = pierDeckY - 43 * fgScale
      if (currentTheme.lightOpacity > 0.08) {
        const lg = ctx.createRadialGradient(lanX, lanY, 2, lanX, lanY, 72 * fgScale * fireFlicker)
        lg.addColorStop(0, `rgba(255, 232, 165, ${(0.76 * currentTheme.lightOpacity).toFixed(2)})`)
        lg.addColorStop(0.32, `rgba(240, 168, 76, ${(0.34 * currentTheme.lightOpacity).toFixed(2)})`)
        lg.addColorStop(1, 'rgba(240, 168, 76, 0)')
        ctx.fillStyle = lg
        ctx.beginPath()
        ctx.arc(lanX, lanY, 72 * fgScale, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = `rgba(246, 186, 98, ${(0.25 * currentTheme.lightOpacity).toFixed(2)})`
        for (let lr = 0; lr < 5; lr++) {
          ctx.beginPath()
          ctx.ellipse(
            lanX - 6 * fgScale + Math.sin(tSec * 3.1 + lr) * 7,
            pierDeckY + pilingLen + 6 * fgScale + lr * 8 * fgScale,
            (13 - lr * 1.8) * fgScale,
            1.7 * fgScale,
            0,
            0,
            Math.PI * 2
          )
          ctx.fill()
        }
      }
      ctx.fillStyle = '#1E252B'
      ctx.fillRect(lanX - 4.5 * fgScale, lanY - 7 * fgScale, 9 * fgScale, 13 * fgScale)
      ctx.fillStyle = currentTheme.lightOpacity > 0.15 ? '#FFE59A' : '#A9B7BE'
      ctx.fillRect(lanX - 2.6 * fgScale, lanY - 4 * fgScale, 5.2 * fgScale, 7.5 * fgScale)

      // ── 10. CLOSE-TO-CAMERA SEATED FISHERMAN, ROD & COMPACT BOTTLE RETRIEVAL ──
      const fisherX = pierLeftX + 86 * fgScale
      const fisherY = pierDeckY - 12 * fgScale
      const breath = Math.sin(tSec * 1.55) * 1.3 * fgScale

      let torsoTilt = 0
      let rodTipX = fisherX - 135 * fgScale
      let rodTipY = fisherY - 76 * fgScale

      if (currentState === 'casting') {
        const p = Math.min(1, stageAgeSec / 0.9)
        if (p < 0.35) {
          const w = p / 0.35
          torsoTilt = -0.22 * w
          rodTipX = fisherX + (-135 + 195 * w) * fgScale
          rodTipY = fisherY + (-76 - 24 * w) * fgScale
        } else {
          const f = (p - 0.35) / 0.65
          torsoTilt = -0.22 + 0.42 * Math.sin(f * Math.PI * 0.6)
          rodTipX = fisherX + (60 - 210 * Math.pow(f, 0.72)) * fgScale
          rodTipY = fisherY + (-100 + 30 * f) * fgScale
        }
      } else if (currentState === 'reeling') {
        const p = Math.min(1, stageAgeSec / 1.6)
        const tug = Math.sin(p * Math.PI * 4) * 7 * fgScale
        torsoTilt = -0.16
        rodTipX = fisherX - 122 * fgScale + tug
        rodTipY = fisherY - (86 + Math.sin(p * Math.PI) * 18) * fgScale
      } else if (currentState === 'throwing') {
        const p = Math.min(1, stageAgeSec / 1.45)
        torsoTilt = p < 0.3 ? -0.26 * (p / 0.3) : -0.26 + 0.52 * Math.min(1, ((p - 0.3) / 0.7) * 1.6)
      }

      // Soft drop shadow on pier boards underneath seated figure & pack
      ctx.fillStyle = 'rgba(14, 10, 6, 0.42)'
      ctx.beginPath()
      ctx.ellipse(fisherX + 16 * fgScale, fisherY + 4 * fgScale, 34 * fgScale, 7.5 * fgScale, 0, 0, Math.PI * 2)
      ctx.fill()

      // Seated thighs, knee fold, tapering trousers & sculpted ankle boots
      const trouserGrad = ctx.createLinearGradient(fisherX - 28 * fgScale, fisherY - 8 * fgScale, fisherX + 4 * fgScale, fisherY + 26 * fgScale)
      trouserGrad.addColorStop(0, '#2B4257')
      trouserGrad.addColorStop(0.55, '#1B2D3E')
      trouserGrad.addColorStop(1, '#101B26')
      ctx.fillStyle = trouserGrad
      ctx.beginPath()
      ctx.moveTo(fisherX - 2 * fgScale, fisherY - 9 * fgScale)
      ctx.quadraticCurveTo(fisherX - 20 * fgScale, fisherY - 10 * fgScale, fisherX - 27 * fgScale, fisherY - 2 * fgScale)
      ctx.quadraticCurveTo(fisherX - 29 * fgScale, fisherY + 12 * fgScale, fisherX - 26 * fgScale, fisherY + 26 * fgScale)
      ctx.lineTo(fisherX - 15 * fgScale, fisherY + 26 * fgScale)
      ctx.quadraticCurveTo(fisherX - 14 * fgScale, fisherY + 10 * fgScale, fisherX - 11 * fgScale, fisherY + 3 * fgScale)
      ctx.quadraticCurveTo(fisherX + 2 * fgScale, fisherY + 4 * fgScale, fisherX + 10 * fgScale, fisherY - 1 * fgScale)
      ctx.closePath()
      ctx.fill()

      // Realistic leather fisherman boot (heel, instep arch & toe cap)
      ctx.fillStyle = '#241913'
      ctx.beginPath()
      ctx.moveTo(fisherX - 25 * fgScale, fisherY + 25 * fgScale)
      ctx.lineTo(fisherX - 15 * fgScale, fisherY + 25 * fgScale)
      ctx.lineTo(fisherX - 14 * fgScale, fisherY + 32 * fgScale)
      ctx.lineTo(fisherX - 22 * fgScale, fisherY + 32 * fgScale)
      ctx.quadraticCurveTo(fisherX - 31 * fgScale, fisherY + 32 * fgScale, fisherX - 33 * fgScale, fisherY + 29 * fgScale)
      ctx.quadraticCurveTo(fisherX - 31 * fgScale, fisherY + 26 * fgScale, fisherX - 25 * fgScale, fisherY + 25 * fgScale)
      ctx.closePath()
      ctx.fill()

      // Weathered canvas pack with side strap shadow
      const packX = fisherX + 20 * fgScale
      const packY = fisherY - 28 * fgScale
      ctx.fillStyle = '#4B3A2A'
      ctx.beginPath()
      ctx.roundRect(packX, packY, 22 * fgScale, 28 * fgScale, 6 * fgScale)
      ctx.fill()
      ctx.fillStyle = '#36291D'
      ctx.beginPath()
      ctx.roundRect(packX + 2 * fgScale, packY + 2 * fgScale, 18 * fgScale, 10 * fgScale, 4 * fgScale)
      ctx.fill()

      // Sculpted Upper Body, Hooded Jacket Collar, Profile Face & Curved Fisherman Hat
      ctx.save()
      ctx.translate(fisherX, fisherY + breath * 0.4)
      ctx.rotate(torsoTilt)

      // Anatomically hunched torso silhouette leaning subtly toward the line
      const coatGrad = ctx.createLinearGradient(-16 * fgScale, -48 * fgScale, 16 * fgScale, 0)
      coatGrad.addColorStop(0, '#8A4430')
      coatGrad.addColorStop(0.55, '#59291E')
      coatGrad.addColorStop(1, '#2D1611')
      ctx.fillStyle = coatGrad
      ctx.beginPath()
      ctx.moveTo(-12 * fgScale, -1 * fgScale)
      ctx.quadraticCurveTo(-17 * fgScale, -22 * fgScale, -13 * fgScale, -43 * fgScale)
      ctx.quadraticCurveTo(-4 * fgScale, -50 * fgScale, 7 * fgScale, -45 * fgScale)
      ctx.quadraticCurveTo(18 * fgScale, -28 * fgScale, 14 * fgScale, -1 * fgScale)
      ctx.closePath()
      ctx.fill()

      // Rolled parka hood resting smoothly behind shoulders
      ctx.fillStyle = '#472118'
      ctx.beginPath()
      ctx.ellipse(7 * fgScale, -45 * fgScale, 8.5 * fgScale, 5.2 * fgScale, 0.35, 0, Math.PI * 2)
      ctx.fill()

      // Warm campfire grazing rim light along right shoulder & parka curve
      ctx.strokeStyle = `rgba(246, 166, 84, ${(0.22 + currentTheme.campfireGlow * 0.25).toFixed(2)})`
      ctx.lineWidth = 2.0 * fgScale
      ctx.beginPath()
      ctx.moveTo(10 * fgScale, -41 * fgScale)
      ctx.quadraticCurveTo(16 * fgScale, -22 * fgScale, 13 * fgScale, -5 * fgScale)
      ctx.stroke()

      // Articulated bent upper arm -> elbow -> forearm holding cork handle
      ctx.strokeStyle = '#6D3424'
      ctx.lineWidth = 7.6 * fgScale
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(-3 * fgScale, -36 * fgScale)
      ctx.lineTo(-9 * fgScale, -23 * fgScale)
      ctx.lineTo(-22 * fgScale, -21 * fgScale)
      ctx.stroke()

      // Profile head (facing left cleanly with brow, nose bridge & chin)
      ctx.fillStyle = '#C99672'
      ctx.beginPath()
      ctx.moveTo(-1 * fgScale, -46 * fgScale)
      ctx.lineTo(-7 * fgScale, -47 * fgScale)
      ctx.quadraticCurveTo(-11 * fgScale, -49 * fgScale, -11.5 * fgScale, -52.5 * fgScale)
      ctx.lineTo(-13 * fgScale, -54 * fgScale)
      ctx.lineTo(-11 * fgScale, -57 * fgScale)
      ctx.quadraticCurveTo(-10 * fgScale, -63 * fgScale, -2 * fgScale, -63 * fgScale)
      ctx.quadraticCurveTo(6 * fgScale, -62 * fgScale, 5 * fgScale, -53 * fgScale)
      ctx.quadraticCurveTo(4 * fgScale, -47 * fgScale, -1 * fgScale, -46 * fgScale)
      ctx.closePath()
      ctx.fill()

      // Dark hair back & subtle sideburn shadow
      ctx.fillStyle = '#1B1614'
      ctx.beginPath()
      ctx.moveTo(-2 * fgScale, -63 * fgScale)
      ctx.quadraticCurveTo(7 * fgScale, -62 * fgScale, 6 * fgScale, -51 * fgScale)
      ctx.quadraticCurveTo(3 * fgScale, -47 * fgScale, 1 * fgScale, -49 * fgScale)
      ctx.quadraticCurveTo(0, -54 * fgScale, -5 * fgScale, -58 * fgScale)
      ctx.closePath()
      ctx.fill()

      // Slumped Weathered Felt Coastal Hat (curved brim + shaded crown dent)
      ctx.fillStyle = '#6E5238'
      ctx.beginPath()
      ctx.moveTo(-12 * fgScale, -61 * fgScale)
      ctx.quadraticCurveTo(-10 * fgScale, -72 * fgScale, -2 * fgScale, -71 * fgScale)
      ctx.quadraticCurveTo(6 * fgScale, -72 * fgScale, 6 * fgScale, -60 * fgScale)
      ctx.closePath()
      ctx.fill()

      ctx.fillStyle = '#3F2D1D'
      ctx.fillRect(-11 * fgScale, -62.8 * fgScale, 16.5 * fgScale, 2.3 * fgScale)

      ctx.fillStyle = '#926F4D'
      ctx.beginPath()
      ctx.moveTo(-21 * fgScale, -59 * fgScale)
      ctx.quadraticCurveTo(-5 * fgScale, -63.5 * fgScale, 14 * fgScale, -59 * fgScale)
      ctx.quadraticCurveTo(-5 * fgScale, -56.5 * fgScale, -21 * fgScale, -59 * fgScale)
      ctx.closePath()
      ctx.fill()

      ctx.restore()

      // Surf Rod, Spinning Reel & Casting / Reeling Line
      if (currentState !== 'throwing') {
        const rodButtX = fisherX - 18 * fgScale
        const rodButtY = fisherY - 22 * fgScale
        const flexDip = currentState === 'reeling' ? 18 * fgScale : 5 * fgScale

        // Metallic Spinning Reel under hand
        ctx.fillStyle = '#9CAAB4'
        ctx.beginPath()
        ctx.arc(rodButtX - 8 * fgScale, rodButtY + 4 * fgScale, 4.2 * fgScale, 0, Math.PI * 2)
        ctx.fill()

        ctx.strokeStyle = '#5D3C22'
        ctx.lineWidth = 3.4 * fgScale
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(rodButtX, rodButtY)
        ctx.quadraticCurveTo(
          (rodButtX + rodTipX) * 0.5,
          (rodButtY + rodTipY) * 0.5 - flexDip,
          rodTipX,
          rodTipY
        )
        ctx.stroke()

        const waterTargetX = fisherX - 165 * fgScale
        const waterTargetDepth = Math.min(0.88, Math.max(0.24, (pierDeckY + 72 * fgScale - horizonY) / seaHeight))
        const targetWave = sampleOceanWave(waterTargetX / W, waterTargetDepth, tSec)
        const waterSurfaceY = pierDeckY + 72 * fgScale + targetWave.height * 0.7

        if (currentState === 'idle' || currentState === 'composing' || currentState === 'waiting') {
          ctx.strokeStyle = 'rgba(218, 232, 240, 0.55)'
          ctx.lineWidth = 0.95
          ctx.beginPath()
          ctx.moveTo(rodTipX, rodTipY)
          ctx.quadraticCurveTo(
            (rodTipX + waterTargetX) * 0.5 - 5 * fgScale,
            (rodTipY + waterSurfaceY) * 0.5 + 10 * fgScale,
            waterTargetX,
            waterSurfaceY
          )
          ctx.stroke()

          ctx.fillStyle = '#D95338'
          ctx.beginPath()
          ctx.arc(waterTargetX, waterSurfaceY - 2 * fgScale, 3.2 * fgScale, Math.PI, 0)
          ctx.fill()
          ctx.fillStyle = '#F2EDE1'
          ctx.beginPath()
          ctx.arc(waterTargetX, waterSurfaceY - 2 * fgScale, 3.2 * fgScale, 0, Math.PI)
          ctx.fill()

          if (currentState === 'waiting') {
            const wr = ((tSec * 2.2) % 1) * 18 * fgScale
            ctx.strokeStyle = `rgba(220, 240, 246, ${(1 - (tSec * 2.2) % 1) * 0.52})`
            ctx.lineWidth = 1.1
            ctx.beginPath()
            ctx.ellipse(waterTargetX, waterSurfaceY, 6 * fgScale + wr, 2 * fgScale + wr * 0.3, 0, 0, Math.PI * 2)
            ctx.stroke()
          }
        } else if (currentState === 'casting') {
          const p = Math.min(1, stageAgeSec / 0.9)
          if (p > 0.35) {
            const f = (p - 0.35) / 0.65
            const flyX = rodTipX + (waterTargetX - 24 * fScale - rodTipX) * f
            const flyY =
              rodTipY +
              (waterSurfaceY - rodTipY) * Math.pow(f, 1.35) -
              Math.sin(f * Math.PI) * 38 * fgScale

            ctx.strokeStyle = 'rgba(224, 238, 246, 0.65)'
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(rodTipX, rodTipY)
            ctx.quadraticCurveTo((rodTipX + flyX) * 0.5, flyY - 14 * fgScale, flyX, flyY)
            ctx.stroke()

            if (f > 0.84) {
              const sp = (f - 0.84) / 0.16
              ctx.strokeStyle = `rgba(225, 242, 246, ${(1 - sp * 0.5).toFixed(2)})`
              ctx.lineWidth = 1.3
              ctx.beginPath()
              ctx.ellipse(
                waterTargetX - 24 * fScale,
                waterSurfaceY,
                (8 + sp * 22) * fgScale,
                (3 + sp * 7) * fgScale,
                0,
                0,
                Math.PI * 2
              )
              ctx.stroke()
            }
          }
        } else if (currentState === 'reeling') {
          const p = Math.min(1, stageAgeSec / 1.6)
          const bottleY = waterSurfaceY - p * (waterSurfaceY - (rodTipY + 24 * fgScale))
          const bottleX = waterTargetX + Math.sin(p * Math.PI * 3) * 4 * fgScale

          ctx.strokeStyle = 'rgba(224, 238, 246, 0.78)'
          ctx.lineWidth = 1.15
          ctx.beginPath()
          ctx.moveTo(rodTipX, rodTipY)
          ctx.lineTo(bottleX, bottleY - 14 * fgScale)
          ctx.stroke()

          if (p < 0.65) {
            const ringR = (6 + p * 34) * fgScale
            ctx.strokeStyle = `rgba(220, 240, 246, ${(1 - p / 0.65) * 0.68})`
            ctx.lineWidth = 1.25
            ctx.beginPath()
            ctx.ellipse(waterTargetX, waterSurfaceY, ringR, ringR * 0.3, 0, 0, Math.PI * 2)
            ctx.stroke()
          }
          for (let dr = 0; dr < 3; dr++) {
            const dp = (p * 2.4 + dr * 0.3) % 1
            ctx.fillStyle = `rgba(218, 240, 246, ${(1 - dp) * 0.72})`
            ctx.beginPath()
            ctx.arc(bottleX + (dr - 1) * 3.5 * fgScale, bottleY + 10 * fgScale + dp * 16 * fgScale, 1.3 * fgScale, 0, Math.PI * 2)
            ctx.fill()
          }

          // Compact realistic hand-sized bottle scale (0.60 * fgScale, never inflated!)
          drawBottleOnCanvas(
            ctx,
            bottleX,
            bottleY,
            0.6 * fgScale,
            Math.sin(p * Math.PI * 4) * 0.14,
            goldenRef.current,
            false,
            tSec,
            twilightFactor + 0.25,
            false
          )
        }
      }

      // ── 11. THROWING & SPLASH-BACK TO SEA PHYSICS ──
      if (currentState === 'throwing') {
        const p = Math.min(1, stageAgeSec / 1.45)
        if (p > 0.2) {
          const f = (p - 0.2) / 0.8
          const startX = fisherX - 18 * fgScale
          const startY = fisherY - 36 * fgScale
          const endX = W * 0.35
          const endY = horizonY + seaHeight * 0.5
          const bx = startX + (endX - startX) * f
          const arcLift = Math.sin(f * Math.PI) * Math.min(185, H * 0.25)
          const by = startY + (endY - startY) * (f * f * 0.4 + f * 0.6) - arcLift
          drawBottleOnCanvas(
            ctx,
            bx,
            by,
            (0.66 - f * 0.14) * fgScale,
            -f * Math.PI * 2.4,
            false,
            false,
            tSec,
            0.45,
            false
          )
        }
      } else if (currentState === 'thrown') {
        const p = Math.min(1, stageAgeSec / 1.85)
        const landX = W * 0.35
        const landDepth = 0.5
        const wave = sampleOceanWave(0.35, landDepth, tSec)
        const landY = horizonY + Math.pow(landDepth, 1.18) * seaHeight + wave.height

        for (let ring = 0; ring < 2; ring++) {
          const rp = Math.max(0, Math.min(1, (p - ring * 0.16) / 0.84))
          ctx.strokeStyle = `rgba(225, 244, 248, ${((1 - rp) * 0.62).toFixed(2)})`
          ctx.lineWidth = 1.35
          ctx.beginPath()
          ctx.ellipse(landX, landY + 2 * fgScale, (8 + rp * 40) * fgScale, (3 + rp * 11) * fgScale, 0, 0, Math.PI * 2)
          ctx.stroke()
        }
        if (p < 0.45) {
          const dp = p / 0.45
          for (let d = 0; d < 6; d++) {
            const ang = (d / 5) * Math.PI - Math.PI
            const dist = dp * 24 * fgScale
            ctx.fillStyle = `rgba(225, 244, 248, ${(1 - dp).toFixed(2)})`
            ctx.beginPath()
            ctx.arc(landX + Math.cos(ang) * dist, landY + Math.sin(ang) * dist * 0.85, 1.6 * fgScale, 0, Math.PI * 2)
            ctx.fill()
          }
        }

        const bobOffset = Math.sin(p * Math.PI * 2.5) * (1 - p) * 5 * fgScale
        drawBottleOnCanvas(
          ctx,
          landX + p * 20 * fgScale,
          landY + bobOffset,
          0.72 * fScale,
          wave.slope + Math.sin(p * Math.PI * 3) * (1 - p) * 0.16,
          false,
          false,
          tSec,
          0.35,
          true
        )
      }

      hitBoxesRef.current = hitBoxes
      ctx.restore()
      rafId = window.requestAnimationFrame(renderFrame)
    }

    rafId = window.requestAnimationFrame(renderFrame)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  function findHitTarget(clientX: number, clientY: number): ScreenHitBox | null {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    const x = clientX - rect.left
    const y = clientY - rect.top
    const boxes = hitBoxesRef.current
    for (let i = boxes.length - 1; i >= 0; i--) {
      const box = boxes[i]
      const dx = x - box.x
      const dy = y - box.y
      if (dx * dx + dy * dy <= box.r * box.r) {
        return box
      }
    }
    return null
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (stateRef.current !== 'idle') {
      if (hoveredKindRef.current !== null) {
        hoveredKindRef.current = null
        setCursorKind('default')
        setHoverLabel(null)
      }
      return
    }
    const target = findHitTarget(e.clientX, e.clientY)
    const nextKind = target?.kind ?? null
    if (hoveredKindRef.current !== nextKind) {
      hoveredKindRef.current = nextKind
      setCursorKind(nextKind ? 'pointer' : 'default')
    }

    if (target) {
      const rect = e.currentTarget.getBoundingClientRect()
      const label =
        target.kind === 'bottle'
          ? 'Catch this floating bottle'
          : target.kind === 'ship'
            ? "Open Captain's Harbor Dispatch"
            : 'Stir campfire embers'
      setHoverLabel({
        text: label,
        x: e.clientX - rect.left,
        y: e.clientY - rect.top - 26,
      })
    } else if (hoverLabel) {
      setHoverLabel(null)
    }
  }

  function handleCanvasClick(e: React.MouseEvent<HTMLCanvasElement>) {
    if (stateRef.current !== 'idle') return
    const target = findHitTarget(e.clientX, e.clientY)
    if (!target) return

    if (target.kind === 'bottle') {
      onBottleClick()
    } else if (target.kind === 'ship') {
      onShipClick()
    } else if (target.kind === 'fire') {
      for (let i = 0; i < 18; i++) {
        embersRef.current.push({
          x: target.x + (Math.random() - 0.5) * 24,
          y: target.y,
          vx: (Math.random() - 0.35) * 48,
          vy: -(42 + Math.random() * 64),
          life: 0,
          maxLife: 0.9 + Math.random() * 0.9,
          size: 1.6 + Math.random() * 1.9,
        })
      }
    }
  }

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 3 }}>
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          hoveredKindRef.current = null
          setCursorKind('default')
          setHoverLabel(null)
        }}
        onClick={handleCanvasClick}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          cursor: cursorKind,
        }}
      />

      {hoverLabel && (
        <div
          style={{
            position: 'absolute',
            left: `${hoverLabel.x}px`,
            top: `${Math.max(70, hoverLabel.y)}px`,
            transform: 'translateX(-50%)',
            pointerEvents: 'none',
            padding: '5px 10px',
            borderRadius: '6px',
            background: 'rgba(11, 19, 27, 0.86)',
            border: '1px solid rgba(246, 239, 228, 0.18)',
            color: '#F6EFE4',
            fontSize: '0.72rem',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            boxShadow: '0 6px 16px rgba(0, 0, 0, 0.35)',
          }}
        >
          {hoverLabel.text}
        </div>
      )}
    </div>
  )
}
