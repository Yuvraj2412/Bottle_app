'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

type NavBarProps = {
  userEmail?: string | null
  onLogout?: () => void
  isModerator?: boolean
}

export default function NavBar({ userEmail, onLogout, isModerator }: NavBarProps) {
  const pathname = usePathname()

  const navLinks = [
    { href: '/', label: '🌊 Sea' },
    { href: '/my-bottles', label: '🍾 My Bottles' },
    { href: '/dms', label: '💬 Messages' },
    ...(isModerator ? [{ href: '/moderation', label: '🛡️ Mod' }] : []),
  ]

  return (
    <nav style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 24px',
      background: '#A67B52',
      borderBottom: '3px solid #7A5A3A',
      boxShadow: '0 3px 0 #7A5A3A, 0 6px 15px rgba(58, 42, 26, 0.15)',
      marginBottom: '0',
    }}>
      {/* Logo */}
      <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
        <span style={{
          fontSize: '1.15rem',
          fontWeight: 700,
          color: '#FDF8F0',
          fontFamily: '"Fredoka", sans-serif',
          textShadow: '1px 2px 0px rgba(58, 42, 26, 0.3)',
        }}>
          🍾 Bottle
        </span>
      </Link>

      {/* Navigation links */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        overflowX: 'auto',
        scrollbarWidth: 'none',
      }}>
        {navLinks.map((link) => {
          const isActive = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              className="paper-button"
              style={{
                textDecoration: 'none',
                padding: '7px 14px',
                fontSize: '0.78rem',
                whiteSpace: 'nowrap',
                ...(isActive ? {
                  background: '#3A8F85',
                  color: '#FDF8F0',
                  borderColor: '#2C6E68',
                  boxShadow: '0 2px 0 #2C6E68',
                } : {
                  background: 'rgba(253, 248, 240, 0.9)',
                }),
              }}
            >
              {link.label}
            </Link>
          )
        })}

        {userEmail && (
          <>
            <div style={{
              width: '2px',
              height: '24px',
              background: 'rgba(253, 248, 240, 0.3)',
              margin: '0 6px',
              flexShrink: 0,
              borderRadius: '1px',
            }} />
            <span style={{
              fontSize: '0.72rem',
              color: 'rgba(253, 248, 240, 0.7)',
              maxWidth: '120px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              fontFamily: '"Nunito", sans-serif',
              fontWeight: 600,
            }}>
              {userEmail}
            </span>
            {onLogout && (
              <button
                onClick={onLogout}
                className="paper-button"
                style={{
                  padding: '6px 12px',
                  fontSize: '0.75rem',
                  background: '#C4654A',
                  color: '#FDF8F0',
                  borderColor: '#A04838',
                  boxShadow: '0 2px 0 #A04838',
                }}
              >
                Logout
              </button>
            )}
          </>
        )}
      </div>
    </nav>
  )
}
