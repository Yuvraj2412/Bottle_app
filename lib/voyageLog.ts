export type VoyageMetadata = {
  driftLabel: string
  nauticalMiles: number
  currentName: string
  stampCode: string
  castDateLabel: string
}

const SEA_CURRENTS = [
  'North Drift Current',
  'Trade Wind Crossing',
  'Deep Horizon Swell',
  'Tidal Reach Stream',
  'Coastal Lantern Eddy',
  'Blue Meridian Current',
] as const

export function buildVoyageMetadata(bottle: {
  id?: string | null
  region_type?: string | null
  region_value?: string | null
  created_at?: string | null
} | null | undefined): VoyageMetadata {
  const safeId = typeof bottle?.id === 'string' ? bottle.id : ''
  const safeCreatedAt = typeof bottle?.created_at === 'string' ? bottle.created_at : ''
  const createdMs = safeCreatedAt ? Date.parse(safeCreatedAt) : Number.NaN
  const ageMs = Number.isFinite(createdMs) ? Math.max(0, Date.now() - createdMs) : 0
  const ageHours = Math.max(1, Math.floor(ageMs / (1000 * 60 * 60)))
  const ageDays = Math.floor(ageHours / 24)

  // Deterministic seed from bottle UUID so repeat views of the same bottle remain consistent
  let seed = 0
  for (let i = 0; i < safeId.length; i++) {
    seed = (seed * 31 + safeId.charCodeAt(i)) >>> 0
  }

  const speedKnots = 1.4 + ((seed % 16) * 0.12)
  const nauticalMiles = Math.max(2, Math.round(ageHours * speedKnots))
  const currentName = SEA_CURRENTS[seed % SEA_CURRENTS.length]
  const cleanCode = safeId.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase().padStart(4, '0')
  const stampCode = `#B-${cleanCode}`

  let driftLabel = 'Just cast into open tide'
  if (ageDays >= 30) {
    const months = Math.floor(ageDays / 30)
    driftLabel = `At sea for ${months} month${months === 1 ? '' : 's'}`
  } else if (ageDays >= 1) {
    driftLabel = `At sea for ${ageDays} day${ageDays === 1 ? '' : 's'}`
  } else if (ageHours >= 2) {
    driftLabel = `Drifted for ${ageHours} hours`
  }

  const castDateLabel = Number.isFinite(createdMs)
    ? new Date(createdMs).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Recent tide'

  return {
    driftLabel,
    nauticalMiles,
    currentName,
    stampCode,
    castDateLabel,
  }
}
