import Link from 'next/link'
import SubpageShell from '../components/SubpageShell'

export default function TermsPage() {
  return (
    <SubpageShell maxWidth={840}>
      <article className="parchment-sheet" style={{ padding: '32px 28px' }}>
        <div
          style={{
            fontSize: '0.74rem',
            fontWeight: 700,
            color: '#2B706B',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            marginBottom: '6px',
          }}
        >
          Legal Terms &amp; Safe-Harbor Compliance · Updated November 2026
        </div>
        <h1 style={{ margin: '0 0 14px', fontSize: '2.1rem', color: '#251B14' }}>
          Terms of Use
        </h1>
        <p style={{ margin: '0 0 24px', fontSize: '0.94rem', color: '#594738', lineHeight: 1.65 }}>
          Welcome to <strong>Bottle</strong> (&ldquo;Anonymous ocean letters&rdquo;). By signing in,
          casting or catching ocean dispatches, streaming Bottle Radio, entering the Weekly Indie
          Creative Fest, or making a voluntary contribution, you agree to these Terms of Use.
        </p>

        <section style={{ display: 'flex', flexDirection: 'column', gap: '20px', color: '#3A2A1A', lineHeight: 1.65, fontSize: '0.92rem' }}>
          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.22rem', color: '#1D4F4B' }}>
              1. Eligibility &amp; Account Security
            </h2>
            <p style={{ margin: 0 }}>
              Access requires authentic sign-in via Google OAuth or verified email. Disposable
              burner email addresses and automated bot signups are prohibited. You must be at least
              13 years old (or the local legal age of digital consent) to create an account, and{' '}
              <strong>18 or older</strong> to access <code>Local (18+)</code> bottles.
            </p>
          </div>

          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.22rem', color: '#1D4F4B' }}>
              2. Acceptable Use &amp; Zero-Tolerance Content Rules
            </h2>
            <p style={{ margin: 0 }}>
              You retain ownership of what you write, while accepting full legal responsibility for
              its content. Strictly forbidden content includes: child sexual exploitation or abuse
              (CSAE) of any kind, non-consensual sexual content, doxxing, violent threats, hate
              speech, self-harm encouragement, fraud/phishing, or unlawful activity. Moderators may
              remove offending dispatches and permanently ban accounts without prior notice under our{' '}
              <Link href="/guidelines" style={{ color: '#2B706B', fontWeight: 600 }}>
                Community Guidelines
              </Link>
              .
            </p>
          </div>

          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.22rem', color: '#1D4F4B' }}>
              3. Bottle Radio, Indie Fest Ownership &amp; Fair Play
            </h2>
            <p style={{ margin: 0 }}>
              Fest submissions are 100% free and reserved strictly for independent artists and
              filmmakers holding full copyright or distribution permission for their tracks, videos,
              and artwork. By submitting, you grant Bottle a non-exclusive, revocable license to
              stream your track/film on Bottle Radio and display it in the Weekly Billboard. Vote
              buying, multiple-account ballot stuffing, or submitting third-party commercial label
              property voids eligibility.
            </p>
          </div>

          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.22rem', color: '#1D4F4B' }}>
              4. DMCA &amp; Copyright Takedown Notice
            </h2>
            <p style={{ margin: 0 }}>
              Bottle respects intellectual property rights. If you believe an uploaded track, short
              film, cover artwork, or text infringes your copyright, submit a notice via our{' '}
              <Link href="/contact?topic=dmca_copyright" style={{ color: '#2B706B', fontWeight: 600 }}>
                DMCA &amp; Copyright Desk
              </Link>{' '}
              or email{' '}
              <a
                href="mailto:bootleapp.anaonymous@gmail.com"
                style={{ color: '#2B706B', fontWeight: 600 }}
              >
                bootleapp.anaonymous@gmail.com
              </a>{' '}
              identifying the work and proof of ownership for prompt review and removal.
            </p>
          </div>

          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.22rem', color: '#1D4F4B' }}>
              5. Voluntary Contributions, Prize Pool &amp; Website Donations
            </h2>
            <p style={{ margin: 0 }}>
              Contributions on <Link href="/donate" style={{ color: '#2B706B', fontWeight: 600 }}>/donate</Link>{' '}
              are separated into the <strong>Weekly Fest Prize Pool</strong> and{' '}
              <strong>Website Hosting &amp; Operations</strong>. All contributions are voluntary
              support gifts rather than purchases of goods or tax-deductible charity receipts unless
              explicitly issued by a registered entity. Prize awards are distributed transparently to
              verified Top 3 weekly winners. For payment questions or accidental-charge review,
              reach out within 7 days via Contact Support or{' '}
              <a
                href="mailto:bootleapp.anaonymous@gmail.com"
                style={{ color: '#2B706B', fontWeight: 600 }}
              >
                bootleapp.anaonymous@gmail.com
              </a>
              .
            </p>
          </div>

          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.22rem', color: '#1D4F4B' }}>
              6. Disclaimers &amp; Limitation of Liability
            </h2>
            <p style={{ margin: 0 }}>
              Bottle is provided on an &ldquo;as-is&rdquo; basis. To the fullest extent permitted by
              law, Bottle disclaims warranties of uninterrupted uptime or user-generated message
              accuracy.
            </p>
          </div>
        </section>
      </article>
    </SubpageShell>
  )
}
