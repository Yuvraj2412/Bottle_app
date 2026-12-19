// Realistic Gerstner-inspired wave physics, left-to-right bottle buoyancy simulation,
// and random far-horizon ships moving from left to right.

export const HORIZON_RATIO = 0.39 // 39% from top of viewport

export type OceanBottle = {
  id: number
  // Normalized coordinates inside sea canvas (x: 0..1, depth: 0.14..0.88 from horizon toward foreground)
  x: number
  depth: number
  vx: number // strictly positive -> floats left to right
  phase: number
  scale: number
  tiltBias: number
  isAmber: boolean
}

export type HorizonShip = {
  id: number
  kind: 'schooner' | 'brig' | 'sloop'
  x: number // 0..0.72 across distant left-to-mid bay
  depth: number // 0.03..0.14 (kept far away from island/shore)
  vx: number // strictly positive -> sails left to right
  scale: number
  phase: number
  hasWarmLantern: boolean
}

export type WaveSample = {
  height: number
  slope: number
}

/**
 * Computes realistic multi-wave ocean displacement and surface slope at normalized (x, depth, time).
 * `depth` runs from 0 (horizon) to 1 (foreground water).
 */
export function sampleOceanWave(x: number, depth: number, t: number): WaveSample {
  const perspectiveAmp = 1.6 + depth * 6.2
  // Three non-harmonic swells traveling predominantly left-to-right with gentle cross-swell
  const w1Phase = x * 11.5 - t * 1.15 + depth * 4.2
  const w2Phase = x * 21.0 - t * 1.75 - depth * 6.5
  const w3Phase = x * 34.0 + t * 0.85 + depth * 9.1

  const h =
    Math.sin(w1Phase) * perspectiveAmp * 0.52 +
    Math.sin(w2Phase) * perspectiveAmp * 0.32 +
    Math.cos(w3Phase) * perspectiveAmp * 0.16

  // Spatial derivative dh/dx approximated for realistic pitch/rocking on water surface
  const dhDx =
    Math.cos(w1Phase) * 11.5 * 0.52 * perspectiveAmp +
    Math.cos(w2Phase) * 21.0 * 0.32 * perspectiveAmp -
    Math.sin(w3Phase) * 34.0 * 0.16 * perspectiveAmp

  // Convert normalized derivative into natural angle (radians, clamped cleanly)
  const slope = Math.max(-0.22, Math.min(0.22, dhDx * 0.0028))
  return { height: h, slope }
}

/**
 * Returns the maximum normalized X coordinate of open water before hitting the eastern sandy beach edge
 * at a given sea `depth` (0 = horizon, 1 = bottom edge).
 */
export function getSeaRightBoundary(depth: number): number {
  // Diagonal coastline cuts from bottom ~0.46 to horizon ~0.88
  return 0.86 - depth * 0.42
}

/**
 * Spawns deterministic-feeling yet varied bottles matching the real server bottle count.
 */
export function createBottlesForCount(availableCount: number): OceanBottle[] {
  const visibleCount = Math.max(0, Math.min(14, availableCount))
  const bottles: OceanBottle[] = []

  for (let i = 0; i < visibleCount; i++) {
    // Golden-ratio quasi-random spacing so bottles spread naturally across lanes without clumping
    const fracA = ((i * 0.61803398875 + 0.17) % 1)
    const fracB = ((i * 0.38196601125 + 0.29) % 1)
    const depth = 0.2 + fracA * 0.64
    const maxWaterX = getSeaRightBoundary(depth) - 0.11
    const minWaterX = 0.05
    const x = minWaterX + fracB * Math.max(0.18, maxWaterX - minWaterX)

    bottles.push({
      id: i + 1,
      x,
      depth,
      // Strictly positive X velocity -> all bottles drift left to right on current!
      vx: 0.0042 + depth * 0.0068 + (i % 3) * 0.0008,
      phase: i * 1.9,
      scale: 0.62 + depth * 0.56,
      tiltBias: ((i % 2 === 0 ? 1 : -1) * 0.05),
      isAmber: i % 4 === 3,
    })
  }

  return bottles
}

/**
 * Spawns a randomized fleet of 2 to 4 distant ships sailing strictly left-to-right far out on the horizon sea.
 */
export function createRandomHorizonFleet(): HorizonShip[] {
  const count = 2 + Math.floor(Math.random() * 3) // 2, 3, or 4 random ships
  const kinds: HorizonShip['kind'][] = ['schooner', 'brig', 'sloop']
  const ships: HorizonShip[] = []

  for (let i = 0; i < count; i++) {
    const kind = kinds[Math.floor(Math.random() * kinds.length)]
    // Depth kept very low (0.035..0.145) so ships remain far from the right-hand island & pier
    const depth = 0.035 + (i / Math.max(1, count - 1)) * 0.09 + Math.random() * 0.02
    const laneMaxX = getSeaRightBoundary(depth) - 0.24 // stay clearly left of distant island shore
    const x = 0.04 + Math.random() * Math.max(0.2, laneMaxX - 0.06)

    ships.push({
      id: i + 1,
      kind,
      x,
      depth,
      vx: 0.0026 + depth * 0.012 + Math.random() * 0.0018, // always left -> right
      scale: (0.42 + depth * 2.1) * (kind === 'schooner' ? 1.15 : kind === 'sloop' ? 0.85 : 1.0),
      phase: Math.random() * Math.PI * 2,
      hasWarmLantern: Math.random() > 0.25,
    })
  }

  return ships
}

/**
 * Advances bottles left-to-right with smooth recycling back into the western sea entrance.
 */
export function stepBottles(bottles: OceanBottle[], dtSec: number): void {
  const clampedDt = Math.min(0.08, Math.max(0, dtSec))
  for (const b of bottles) {
    b.x += b.vx * clampedDt
    const shoreLimit = getSeaRightBoundary(b.depth) - 0.09
    if (b.x > shoreLimit) {
      b.x = -0.04
    }
  }
}

/**
 * Advances distant horizon ships left-to-right safely away from the island.
 */
export function stepShips(ships: HorizonShip[], dtSec: number): void {
  const clampedDt = Math.min(0.08, Math.max(0, dtSec))
  for (const s of ships) {
    s.x += s.vx * clampedDt
    const maxHorizonX = getSeaRightBoundary(s.depth) - 0.22
    if (s.x > maxHorizonX) {
      s.x = -0.09
    }
  }
}
