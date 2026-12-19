import Link from 'next/link'
import SubpageShell from '../components/SubpageShell'

const LEGACY_DONATION_URL = (process.env.NEXT_PUBLIC_DONATION_URL ?? '').trim()
const PRIZE_POOL_DONATION_URL =
  (process.env.NEXT_PUBLIC_PRIZE_POOL_DONATION_URL ?? '').trim() || LEGACY_DONATION_URL
const WEBSITE_DONATION_URL =
  (process.env.NEXT_PUBLIC_WEBSITE_DONATION_URL ?? '').trim() || LEGACY_DONATION_URL

export default function DonatePage() {
  return (
    <SubpageShell maxWidth={900}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
        <header>
          <div
            style={{
              fontSize: '0.74rem',
              fontWeight: 700,
              color: '#9FD9D3',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              marginBottom: '6px',
            }}
          >
            Two Clear Donation Funds
          </div>
          <h1 className="harbor-title" style={{ margin: '0 0 8px', fontSize: '2.2rem' }}>
            Donate to the Prize Pool or Website Hosting
          </h1>
          <p className="harbor-subtitle" style={{ margin: 0, fontSize: '0.94rem', lineHeight: 1.6 }}>
            Both ocean letters and Bottle Indie Radio will always stay 100% free with zero entry
            fees. Donate cleanly to either weekly artist cash prizes or platform servers &amp;
            domain hosting. Looking for help? Visit <Link href="/contact" style={{ color: '#9FD9D3', fontWeight: 700 }}>Help &amp; Support</Link>.
          </p>
        </header>

        {/* Separated Two-Track Donation Cards */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '18px',
          }}
        >
          {/* Fund 1: Prize Pool Only */}
          <div className="parchment-sheet" style={{ padding: '26px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#8C5319', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px' }}>
                Fund 1 · Weekly Artist Rewards
              </div>
              <h2 style={{ margin: '0 0 10px', fontSize: '1.45rem', color: '#251B14' }}>
                🏆 Donate to the Prize Pool
              </h2>
              <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: '#594738', lineHeight: 1.6 }}>
                <strong>100% of contributions here</strong> go straight to weekly cash rewards for{' '}
                <strong>1st, 2nd &amp; 3rd Place</strong> community-voted indie musicians and short
                filmmakers on the Weekly Top 10 Billboard.
              </p>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.82rem', color: '#594738', lineHeight: 1.6 }}>
                <li>Zero platform commission taken from prize funds</li>
                <li>Audited by human leaderboard vote counts</li>
                <li>Option to sponsor an entire week&apos;s 1st/2nd/3rd tier</li>
              </ul>
            </div>

            {PRIZE_POOL_DONATION_URL ? (
              <a
                href={PRIZE_POOL_DONATION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ textDecoration: 'none', background: '#8C5319', borderColor: '#63390E' }}
              >
                Contribute to Prize Pool ↗
              </a>
            ) : (
              <Link
                href="/contact?topic=sponsor_donate"
                className="btn btn-primary"
                style={{ textDecoration: 'none', background: '#8C5319', borderColor: '#63390E' }}
              >
                Donate / Sponsor Prize Pool →
              </Link>
            )}
          </div>

          {/* Fund 2: Website & Infrastructure */}
          <div className="parchment-sheet" style={{ padding: '26px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#2B706B', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px' }}>
                Fund 2 · Platform Operations
              </div>
              <h2 style={{ margin: '0 0 10px', fontSize: '1.45rem', color: '#1D4F4B' }}>
                🌊 Donate for Website &amp; Radio Costs
              </h2>
              <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: '#594738', lineHeight: 1.6 }}>
                Helps pay strictly for database hosting, audio/video file storage bandwidth, domain
                renewal, SSL/security checks, and keeping Bottle completely ad-free worldwide.
              </p>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.82rem', color: '#594738', lineHeight: 1.6 }}>
                <li>Supports 24/7 uninterrupted Bottle Radio playback</li>
                <li>Covers database, auth &amp; moderation tooling</li>
                <li>Keeps anonymous ocean letters free forever</li>
              </ul>
            </div>

            {WEBSITE_DONATION_URL ? (
              <a
                href={WEBSITE_DONATION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ textDecoration: 'none' }}
              >
                Donate to Website Hosting ↗
              </a>
            ) : (
              <Link
                href="/contact?topic=support_website"
                className="btn btn-primary"
                style={{ textDecoration: 'none' }}
              >
                Donate to Website Operations →
              </Link>
            )}
          </div>
        </section>

        {/* Compliance & Transparency Note */}
        <div className="parchment-sheet" style={{ padding: '20px 24px', fontSize: '0.84rem', color: '#594738', lineHeight: 1.65 }}>
          <strong style={{ color: '#251B14' }}>Voluntary Support Disclosure &amp; Receipts:</strong>{' '}
          Contributions toward either fund are voluntary gifts to support independent art and
          community platform hosting (unless explicitly stated otherwise, donations are not
          tax-deductible charitable receipts). Need a sponsor receipt, refund review, or prize
          ledger verification? Contact us via{' '}
          <Link href="/contact" style={{ color: '#1D4F4B', fontWeight: 700 }}>
            Harbor Desk Support
          </Link>{' '}
          or email{' '}
          <a
            href="mailto:bootleapp.anaonymous@gmail.com"
            style={{ color: '#1D4F4B', fontWeight: 700 }}
          >
            bootleapp.anaonymous@gmail.com
          </a>
          .
        </div>
      </div>
    </SubpageShell>
  )
}
