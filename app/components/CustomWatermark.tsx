'use client'

type CustomWatermarkProps = {
  placement?: 'backdrop' | 'corner' | 'sheet'
}

export default function CustomWatermark({ placement = 'corner' }: CustomWatermarkProps) {
  if (placement === 'sheet') {
    return (
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: '16px',
          bottom: '14px',
          pointerEvents: 'none',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          opacity: 0.16,
          color: '#593E25',
          userSelect: 'none',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/bottle-logo.png"
          alt=""
          width={24}
          height={24}
          style={{
            width: '24px',
            height: '24px',
            borderRadius: '50%',
            objectFit: 'cover',
            filter: 'sepia(0.35) contrast(0.95)',
          }}
        />
        <div style={{ lineHeight: 1.1, textAlign: 'left' }}>
          <div style={{ fontFamily: 'var(--font-heading), Georgia, serif', fontWeight: 700, fontSize: '0.88rem' }}>
            Bottle
          </div>
          <div style={{ fontSize: '0.52rem', letterSpacing: '0.16em', textTransform: 'uppercase', fontWeight: 700 }}>
            Anonymous ocean letters
          </div>
        </div>
      </div>
    )
  }

  if (placement === 'backdrop') {
    return (
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          right: '28px',
          bottom: '22px',
          zIndex: 0,
          pointerEvents: 'none',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '10px',
          opacity: 0.22,
          color: '#F6EFE4',
          userSelect: 'none',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/bottle-logo.png"
          alt=""
          width={34}
          height={34}
          style={{
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            objectFit: 'cover',
            border: '1px solid rgba(246, 239, 228, 0.35)',
          }}
        />
        <div style={{ lineHeight: 1.15 }}>
          <div style={{ fontFamily: 'var(--font-heading), Georgia, serif', fontSize: '1.15rem', fontWeight: 600 }}>
            Bottle
          </div>
          <div style={{ fontSize: '0.58rem', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
            Anonymous ocean letters
          </div>
        </div>
      </div>
    )
  }

  // Subtle corner watermark across home ocean bay without blocking gameplay
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        right: '18px',
        bottom: '16px',
        zIndex: 11,
        pointerEvents: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '5px 11px',
        borderRadius: '8px',
        background: 'rgba(8, 15, 22, 0.4)',
        border: '1px solid rgba(246, 239, 228, 0.14)',
        color: 'rgba(246, 239, 228, 0.65)',
        userSelect: 'none',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/bottle-logo.png"
        alt=""
        width={18}
        height={18}
        style={{
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          objectFit: 'cover',
          opacity: 0.85,
        }}
      />
      <span style={{ fontSize: '0.62rem', fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase' }}>
        Bottle · Anonymous ocean letters
      </span>
    </div>
  )
}
