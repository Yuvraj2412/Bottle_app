'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import BottleLogo from './BottleLogo'

type NavBarProps = {
  userEmail?: string | null
  onLogout?: () => void
  isModerator?: boolean
}

export default function NavBar({ userEmail, onLogout, isModerator }: NavBarProps) {
  const pathname = usePathname()

  const navLinks = [
    { href: '/', label: 'Open Sea' },
    { href: '/radio', label: 'Radio & Fest' },
    { href: '/about', label: 'About' },
    { href: '/my-bottles', label: 'My Bottles' },
    { href: '/dms', label: 'Messages' },
    { href: '/donate', label: 'Donate' },
    { href: '/contact', label: 'Support' },
    ...(isModerator ? [{ href: '/moderation', label: 'Moderation' }] : []),
  ]

  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        padding: '10px 24px',
        background: 'rgba(251, 248, 243, 0.94)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(181, 156, 126, 0.45)',
        boxShadow: '0 4px 18px rgba(10, 18, 26, 0.14)',
      }}
    >
      <Link href="/" style={{ textDecoration: 'none', flexShrink: 0 }}>
        <BottleLogo variant="dark" size="sm" showTagline />
      </Link>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          overflowX: 'auto',
          scrollbarWidth: 'none',
        }}
      >
        {navLinks.map((link) => {
          const isActive = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              style={{
                textDecoration: 'none',
                padding: '7px 13px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                fontWeight: isActive ? 700 : 600,
                whiteSpace: 'nowrap',
                color: isActive ? '#FBF8F3' : '#4E3E30',
                background: isActive ? '#1D4F4B' : 'transparent',
                border: isActive ? '1px solid #102B2E' : '1px solid transparent',
                transition: 'all 0.18s ease',
              }}
            >
              {link.label}
            </Link>
          )
        })}

        {userEmail && (
          <>
            <div
              style={{
                width: '1px',
                height: '20px',
                background: 'rgba(181, 156, 126, 0.5)',
                margin: '0 6px',
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontSize: '0.74rem',
                color: '#7D6A59',
                maxWidth: '136px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                fontWeight: 600,
              }}
            >
              {userEmail}
            </span>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  background: 'transparent',
                  color: '#B55440',
                  border: '1px solid rgba(181, 84, 64, 0.35)',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                Sign out
              </button>
            )}
          </>
        )}
      </div>
    </nav>
  )
}
