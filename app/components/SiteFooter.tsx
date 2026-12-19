'use client'

import Link from 'next/link'

type SiteFooterProps = {
  compact?: boolean
  bar?: boolean
}

export default function SiteFooter({ compact = false, bar = false }: SiteFooterProps) {
  if (compact) {
    return (
      <footer
        style={
          bar
            ? {
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px',
                fontSize: '0.73rem',
                color: 'rgba(235, 242, 252, 0.8)',
              }
            : {
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                padding: '6px 12px',
                borderRadius: '8px',
                background: 'rgba(10, 18, 26, 0.62)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(246, 239, 228, 0.14)',
                fontSize: '0.72rem',
                color: 'rgba(246, 239, 228, 0.78)',
              }
        }
      >
        <Link href="/about" style={{ color: 'inherit', textDecoration: 'none' }}>
          About
        </Link>
        <Link href="/brochure" style={{ color: 'inherit', textDecoration: 'none' }}>
          Brochure
        </Link>
        <Link href="/radio" style={{ color: 'inherit', textDecoration: 'none' }}>
          Radio &amp; Fest
        </Link>
        <Link href="/donate" style={{ color: '#F6C9A0', textDecoration: 'none', fontWeight: 600 }}>
          Donate
        </Link>
        <Link href="/guidelines" style={{ color: 'inherit', textDecoration: 'none' }}>
          Guidelines
        </Link>
        <Link href="/terms" style={{ color: 'inherit', textDecoration: 'none' }}>
          Terms
        </Link>
        <Link href="/privacy" style={{ color: 'inherit', textDecoration: 'none' }}>
          Privacy
        </Link>
        <Link href="/contact" style={{ color: 'inherit', textDecoration: 'none' }}>
          Support
        </Link>
      </footer>
    )
  }

  return (
    <footer
      style={{
        position: 'relative',
        zIndex: 2,
        marginTop: 'auto',
        borderTop: '1px solid rgba(246, 239, 228, 0.14)',
        background: 'rgba(9, 17, 25, 0.85)',
        backdropFilter: 'blur(12px)',
        padding: '26px 20px',
        color: '#E6DFD3',
      }}
    >
      <div
        style={{
          maxWidth: '960px',
          margin: '0 auto',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <div>
          <div
            style={{
              fontFamily: 'var(--font-brand), var(--font-heading), Georgia, serif',
              fontSize: '1.08rem',
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: '#FBF8F3',
            }}
          >
            BOTTLE
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '0.78rem', color: 'rgba(235, 227, 215, 0.72)' }}>
            Anonymous ocean letters ·{' '}
            <a
              href="mailto:bootleapp.anaonymous@gmail.com"
              style={{ color: '#9FD9D3', textDecoration: 'none' }}
            >
              bootleapp.anaonymous@gmail.com
            </a>
          </p>
        </div>

        <nav
          aria-label="Footer links"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '14px',
            fontSize: '0.8rem',
            fontWeight: 600,
          }}
        >
          <Link href="/about" style={{ color: '#E6DFD3', textDecoration: 'none' }}>
            About
          </Link>
          <Link href="/brochure" style={{ color: '#E6DFD3', textDecoration: 'none' }}>
            Brochure
          </Link>
          <Link href="/radio" style={{ color: '#E6DFD3', textDecoration: 'none' }}>
            Radio &amp; Fest
          </Link>
          <Link href="/donate" style={{ color: '#F6C9A0', textDecoration: 'none' }}>
            Donate
          </Link>
          <Link href="/guidelines" style={{ color: '#E6DFD3', textDecoration: 'none' }}>
            Guidelines
          </Link>
          <Link href="/terms" style={{ color: '#E6DFD3', textDecoration: 'none' }}>
            Terms
          </Link>
          <Link href="/privacy" style={{ color: '#E6DFD3', textDecoration: 'none' }}>
            Privacy
          </Link>
          <Link href="/contact" style={{ color: '#E6DFD3', textDecoration: 'none' }}>
            Support
          </Link>
        </nav>
      </div>
    </footer>
  )
}
