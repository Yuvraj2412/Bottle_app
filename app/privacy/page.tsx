import Link from 'next/link'
import SubpageShell from '../components/SubpageShell'

export default function PrivacyPage() {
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
          Data Stewardship, OAuth &amp; Safety Compliance · Updated November 2026
        </div>
        <h1 style={{ margin: '0 0 14px', fontSize: '2.1rem', color: '#251B14' }}>
          Privacy Policy
        </h1>
        <p style={{ margin: '0 0 24px', fontSize: '0.94rem', color: '#594738', lineHeight: 1.65 }}>
          <strong>Bottle</strong> (&ldquo;Anonymous ocean letters&rdquo;) respects human
          privacy by architecture. We never sell user data, run third-party advertising trackers, or
          publicly reveal your identity when messages wash ashore. This policy explains what limited
          data we process and how website verification, safety, and user rights work.
        </p>

        <section style={{ display: 'flex', flexDirection: 'column', gap: '20px', color: '#3A2A1A', lineHeight: 1.65, fontSize: '0.92rem' }}>
          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.22rem', color: '#1D4F4B' }}>
              1. Information We Collect &amp; Why
            </h2>
            <ul style={{ margin: 0, paddingLeft: '20px' }}>
              <li>
                <strong>Account Authentication Data:</strong> When you sign in via Email or Google
                OAuth, Supabase Authentication securely stores your email address, account UUID, and
                optional display name strictly to authenticate your session and prevent spam.
              </li>
              <li>
                <strong>Content &amp; Creative Submissions:</strong> Anonymous bottle texts (including
                selected region scope, tag, glass tint, wax seal, and optional Time-Capsule lock),
                emoji reactions, optional opt-in DM replies, and voluntary Indie Fest uploads (artist
                credit name, title, description, cover artwork, audio/video URLs).
              </li>
              <li>
                <strong>Trust, Age-Gating &amp; Moderation Signals:</strong> Self-confirmed{' '}
                <code>18+</code> verification status for <code>Local (18+)</code> waters, user block
                lists, abuse reports, one-vote-per-category Fest fairness hashes, and Contact Desk
                submissions.
              </li>
              <li>
                <strong>Essential Session Security Logs:</strong> Short-lived authentication session
                tokens and abuse-prevention diagnostics (such as IP rate limits or optional
                Cloudflare Turnstile anti-bot checks on signup).
              </li>
            </ul>
          </div>

          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.22rem', color: '#1D4F4B' }}>
              2. Google OAuth API Services &amp; Limited Use Disclosure
            </h2>
            <p style={{ margin: 0 }}>
              If you sign in with Google, Bottle requests only basic OpenID Connect identity scopes
              (<code>email</code>, <code>profile</code>, and <code>openid</code>). Bottle&apos;s
              use and transfer of information received from Google APIs adheres to the{' '}
              <strong>Google API Services User Data Policy</strong>, including the{' '}
              <strong>Limited Use</strong> requirements. We never read Gmail, Drive, Contacts, or
              any other personal Google data, and we never transfer Google user data to advertisers
              or data brokers.
            </p>
          </div>

          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.22rem', color: '#1D4F4B' }}>
              3. How Anonymity Works on the Ocean
            </h2>
            <p style={{ margin: 0 }}>
              Other readers never see your email address, profile ID, or sign-in method when reading
              your bottle or reacting. Optional reply threads in Messages remain isolated through
              server-verified pseudonymous thread links.
            </p>
          </div>

          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.22rem', color: '#1D4F4B' }}>
              4. Service Providers &amp; Donations
            </h2>
            <p style={{ margin: 0 }}>
              Core database, file storage, and authentication run on <strong>Supabase</strong>, web
              delivery runs over encrypted HTTPS hosting, and voluntary contributions toward the{' '}
              <Link href="/donate" style={{ color: '#2B706B', fontWeight: 600 }}>
                Prize Pool or Website Hosting
              </Link>{' '}
              are processed directly by configured third-party payment providers (e.g., Stripe or
              Razorpay). Bottle never stores raw credit card numbers or bank credentials.
            </p>
          </div>

          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.22rem', color: '#1D4F4B' }}>
              5. Minimum Age &amp; Minor Protection
            </h2>
            <p style={{ margin: 0 }}>
              Bottle is not directed at children under 13 (or the higher digital consent age in your
              jurisdiction, such as 16 where applicable under EEA laws). The{' '}
              <code>Local (18+)</code> region tier requires affirmative 18+ confirmation. Accounts
              or content found violating minor safety are terminated immediately and reported as
              required by law.
            </p>
          </div>

          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.22rem', color: '#1D4F4B' }}>
              6. Data Retention, Deletion Rights (GDPR / CCPA) &amp; Grievance Contact
            </h2>
            <p style={{ margin: 0 }}>
              We retain active account records only while your account remains open. You can delete
              individual bottles in{' '}
              <Link href="/my-bottles" style={{ color: '#2B706B', fontWeight: 600 }}>
                My Bottles
              </Link>
              , withdraw pending Indie Fest submissions in{' '}
              <Link href="/radio" style={{ color: '#2B706B', fontWeight: 600 }}>
                Radio &amp; Fest
              </Link>
              , or request full account export/permanent erasure (completed within 7 business days)
              via our{' '}
              <Link href="/contact?topic=safety_privacy" style={{ color: '#2B706B', fontWeight: 600 }}>
                Privacy &amp; Verification Contact Desk
              </Link>{' '}
              or by emailing{' '}
              <a
                href="mailto:bootleapp.anaonymous@gmail.com"
                style={{ color: '#2B706B', fontWeight: 600 }}
              >
                bootleapp.anaonymous@gmail.com
              </a>
              .
            </p>
          </div>
        </section>
      </article>
    </SubpageShell>
  )
}
