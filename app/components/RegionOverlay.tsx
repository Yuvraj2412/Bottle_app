'use client'

type RegionOverlayProps = {
  regionType: string
  setRegionType: (v: string) => void
  regionValue: string
  setRegionValue: (v: string) => void
  tagFilter: string
  setTagFilter: (v: string) => void
  onCast: () => void
  onClose: () => void
}

const REGIONS = [
  { value: 'global', label: '🌍 Global' },
  { value: 'country', label: '🏴 Country' },
  { value: 'state', label: '📍 State' },
  { value: 'locality', label: '🏘️ Local' },
]

const TAGS = [
  { value: '', label: '🎣 Any' },
  { value: 'story', label: '📖 Story' },
  { value: 'poem', label: '✨ Poem' },
  { value: 'joke', label: '😄 Joke' },
  { value: 'confession', label: '🤫 Confess' },
  { value: 'thought', label: '💭 Thought' },
  { value: 'question', label: '❓ Question' },
]

export default function RegionOverlay({
  regionType, setRegionType,
  regionValue, setRegionValue,
  tagFilter, setTagFilter,
  onCast, onClose,
}: RegionOverlayProps) {
  return (
    <div style={{
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 15,
      display: 'flex',
      justifyContent: 'center',
      padding: '20px',
    }}>
      <div style={{
        width: '100%',
        maxWidth: '480px',
        background: '#FDF8F0',
        border: '2px solid #C4A67A',
        borderRadius: '20px 20px 16px 16px',
        padding: '24px',
        color: '#3A2A1A',
        fontFamily: '"Nunito", sans-serif',
        boxShadow: '0 -3px 0 #C4A67A, 0 -6px 0 rgba(166, 123, 82, 0.2), 0 -8px 25px rgba(58, 42, 26, 0.15)',
        animation: 'slide-up 0.35s ease-out forwards',
      }}>
        <h3 style={{
          fontSize: '1.05rem',
          marginBottom: '18px',
          textAlign: 'center',
          fontFamily: '"Fredoka", sans-serif',
          fontWeight: 700,
          color: '#3E7545',
          margin: '0 0 18px',
        }}>
          🎣 Where do you want to fish?
        </h3>

        {/* Region */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '16px' }}>
          {REGIONS.map((r) => (
            <button
              key={r.value}
              onClick={() => {
                setRegionType(r.value)
                if (r.value === 'global') setRegionValue('global')
              }}
              className="paper-button"
              style={{
                padding: '6px 14px',
                fontSize: '0.8rem',
                ...(regionType === r.value ? {
                  background: '#3A8F85',
                  color: '#FDF8F0',
                  borderColor: '#2C6E68',
                  boxShadow: '0 2px 0 #2C6E68',
                } : {}),
              }}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Region Value */}
        {regionType !== 'global' && (
          <input
            type="text"
            value={regionValue}
            onChange={(e) => setRegionValue(e.target.value)}
            placeholder={`${regionType} name…`}
            style={{
              width: '100%',
              marginBottom: '18px',
              borderRadius: '12px',
              textAlign: 'center',
              fontSize: '0.9rem',
              textTransform: 'capitalize',
            }}
          />
        )}

        {/* Tag Filter */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '22px' }}>
          {TAGS.map((t) => (
            <button
              key={t.value}
              onClick={() => setTagFilter(t.value)}
              className="paper-button"
              style={{
                padding: '5px 12px',
                fontSize: '0.76rem',
                ...(tagFilter === t.value ? {
                  background: '#D4956A',
                  color: '#FDF8F0',
                  borderColor: '#A67B52',
                  boxShadow: '0 2px 0 #A67B52',
                } : {}),
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={onCast}
            className="btn btn-primary"
            style={{ flex: 1 }}
          >
            🎣 Cast line
          </button>
          <button onClick={onClose} className="btn btn-ghost" style={{ borderColor: '#C4654A', color: '#C4654A' }}>
            ✕
          </button>
        </div>
      </div>
    </div>
  )
}
