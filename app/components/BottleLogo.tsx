'use client'

type BottleLogoProps = {
  variant?: 'light' | 'dark'
  size?: 'sm' | 'md' | 'lg'
  showTagline?: boolean
}

export function BottleEmblem({ size = 34, light = true }: { size?: number; light?: boolean }) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        overflow: 'hidden',
        flexShrink: 0,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#F6EFE4',
        border: light
          ? '1.5px solid rgba(231, 193, 138, 0.72)'
          : '1.5px solid rgba(37, 27, 20, 0.28)',
        boxShadow: light
          ? '0 2px 10px rgba(0, 0, 0, 0.42)'
          : '0 2px 8px rgba(16, 34, 48, 0.14)',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/bottle-logo.png"
        alt=""
        width={size}
        height={size}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
      />
    </span>
  )
}

export default function BottleLogo({
  variant = 'light',
  size = 'md',
  showTagline = false,
}: BottleLogoProps) {
  const isLight = variant === 'light'
  const emblemSize = size === 'lg' ? 48 : size === 'sm' ? 28 : 36
  const fontSize = size === 'lg' ? '2.5rem' : size === 'sm' ? '1.42rem' : 'clamp(1.9rem, 2.8vw, 2.3rem)'
  const primaryColor = isLight ? '#FBF8F3' : '#102230'
  const ruleColor = isLight ? 'rgba(231, 193, 138, 0.5)' : 'rgba(201, 130, 83, 0.5)'
  const subColor = isLight ? 'rgba(242, 224, 194, 0.9)' : '#2B706B'

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: size === 'sm' ? 'flex-start' : 'center',
        gap: size === 'sm' ? '1px' : '4px',
      }}
    >
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: size === 'sm' ? '8px' : '10px' }}>
        <BottleEmblem size={emblemSize} light={isLight} />
        <span
          style={{
            fontFamily: 'var(--font-heading), Georgia, serif',
            fontStyle: 'normal',
            fontSize,
            fontWeight: 600,
            letterSpacing: '0.01em',
            lineHeight: 0.95,
            color: primaryColor,
            textShadow: isLight ? '0 2px 14px rgba(0, 0, 0, 0.55)' : 'none',
          }}
        >
          Bottle
        </span>
      </div>

      {showTagline && (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            marginLeft: size === 'sm' ? '36px' : '0',
          }}
        >
          {size !== 'sm' && <span style={{ width: '18px', height: '1px', background: ruleColor }} />}
          <span
            style={{
              fontSize: size === 'sm' ? '0.58rem' : '0.66rem',
              fontWeight: 700,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: subColor,
              textShadow: isLight ? '0 1px 8px rgba(0, 0, 0, 0.65)' : 'none',
              whiteSpace: 'nowrap',
            }}
          >
            Anonymous ocean letters
          </span>
          {size !== 'sm' && <span style={{ width: '18px', height: '1px', background: ruleColor }} />}
        </div>
      )}
    </div>
  )
}
