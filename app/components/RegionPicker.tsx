'use client'

type RegionPickerProps = {
  regionType: string
  setRegionType: (v: string) => void
  regionValue: string
  setRegionValue: (v: string) => void
  tagFilter?: string
  setTagFilter?: (v: string) => void
  showTagFilter?: boolean
}

export default function RegionPicker({
  regionType,
  setRegionType,
  regionValue,
  setRegionValue,
  tagFilter = '',
  setTagFilter,
  showTagFilter = true,
}: RegionPickerProps) {
  const regionTypes = [
    { value: 'global', label: '🌍 Global' },
    { value: 'country', label: '🏴 Country' },
    { value: 'regional_language', label: '🗣️ Language' },
    { value: 'locality', label: '📍 Locality' },
  ]

  const tags = [
    { value: '', label: 'Any' },
    { value: 'joke', label: '😄 Joke' },
    { value: 'story', label: '📖 Story' },
    { value: 'poem', label: '✨ Poem' },
    { value: 'confession', label: '🤫 Confession' },
    { value: 'other', label: '💭 Other' },
  ]

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Region type pills */}
      <div>
        <label style={{
          display: 'block',
          fontSize: '0.82rem',
          fontWeight: 600,
          color: '#6B5440',
          marginBottom: '8px',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          fontFamily: '"Fredoka", sans-serif',
        }}>
          Region
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {regionTypes.map((rt) => (
            <button
              key={rt.value}
              onClick={() => {
                setRegionType(rt.value)
                if (rt.value === 'global') setRegionValue('global')
              }}
              className="paper-button"
              style={{
                padding: '6px 14px',
                fontSize: '0.82rem',
                ...(regionType === rt.value ? {
                  background: '#3A8F85',
                  color: '#FDF8F0',
                  borderColor: '#2C6E68',
                  boxShadow: '0 2px 0 #2C6E68',
                } : {}),
              }}
            >
              {rt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Region value */}
      {regionType !== 'global' && (
        <div className="animate-fade-up">
          <label style={{
            display: 'block',
            fontSize: '0.82rem',
            fontWeight: 600,
            color: '#6B5440',
            marginBottom: '8px',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            fontFamily: '"Fredoka", sans-serif',
          }}>
            {regionType === 'country' ? 'Country' : regionType === 'regional_language' ? 'Language' : 'Location'}
          </label>
          <input
            type="text"
            value={regionValue}
            onChange={(e) => setRegionValue(e.target.value)}
            placeholder={
              regionType === 'country' ? 'e.g. India'
              : regionType === 'regional_language' ? 'e.g. Malayalam'
              : 'e.g. Delhi University'
            }
            style={{ maxWidth: '320px', borderRadius: '12px' }}
          />
        </div>
      )}

      {/* Tag filter */}
      {showTagFilter && setTagFilter && (
        <div>
          <label style={{
            display: 'block',
            fontSize: '0.82rem',
            fontWeight: 600,
            color: '#6B5440',
            marginBottom: '8px',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            fontFamily: '"Fredoka", sans-serif',
          }}>
            Category
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {tags.map((t) => (
              <button
                key={t.value}
                onClick={() => setTagFilter(t.value)}
                className="paper-button"
                style={{
                  padding: '5px 12px',
                  fontSize: '0.78rem',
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
        </div>
      )}
    </div>
  )
}
