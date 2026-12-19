import Link from 'next/link'
import SubpageShell from '../components/SubpageShell'

export default function GuidelinesPage() {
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
          Platform Safety &amp; Stewardship
        </div>
        <h1 style={{ margin: '0 0 14px', fontSize: '2.1rem', color: '#251B14' }}>
          Community Guidelines
        </h1>
        <p style={{ margin: '0 0 24px', fontSize: '0.94rem', color: '#594738', lineHeight: 1.65 }}>
          Bottle exists so strangers can share honest letters, independent music, and short films in
          a calm space free of harassment, algorithmic outrage, or pay-to-win manipulation.
        </p>

        <section style={{ display: 'flex', flexDirection: 'column', gap: '18px', color: '#3A2A1A', lineHeight: 1.65, fontSize: '0.92rem' }}>
          <div style={{ padding: '16px 18px', borderRadius: '10px', background: 'rgba(223, 208, 189, 0.42)', border: '1px solid #DFD0BD' }}>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.18rem', color: '#1D4F4B' }}>
              1. Ocean Letter &amp; Direct Reply Safety
            </h2>
            <ul style={{ margin: 0, paddingLeft: '20px' }}>
              <li>Zero tolerance for CSAE, non-consensual sexual material, hate speech, threats, or targeted abuse.</li>
              <li>Protect anonymity: never publish real full names, phone numbers, home addresses, or private third-party data.</li>
              <li>Use built-in <strong>Block</strong> and <strong>Report</strong> controls inside any caught bottle; reports enter the active moderation review queue immediately.</li>
            </ul>
          </div>

          <div style={{ padding: '16px 18px', borderRadius: '10px', background: 'rgba(223, 208, 189, 0.42)', border: '1px solid #DFD0BD' }}>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.18rem', color: '#1D4F4B' }}>
              2. Indie Fest Originality &amp; Fair Voting Charter
            </h2>
            <ul style={{ margin: 0, paddingLeft: '20px' }}>
              <li>Submit strictly original work you created and control independently (no copyrighted stolen audio or production-house buyout entries).</li>
              <li>Approved music streams freely on Bottle Radio; votes remain capped at 1 per category per verified user each week to keep rankings honest.</li>
            </ul>
          </div>

          <div style={{ padding: '16px 18px', borderRadius: '10px', background: 'rgba(223, 208, 189, 0.42)', border: '1px solid #DFD0BD' }}>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.18rem', color: '#1D4F4B' }}>
              3. Compassionate Care &amp; Appeals
            </h2>
            <p style={{ margin: 0 }}>
              If you are going through emotional distress, please reach out to local crisis support
              or trusted professionals rather than relying solely on anonymous ocean notes. To
              appeal a moderation action or submit a safety report directly, contact our{' '}
              <Link href="/contact?topic=dmca_copyright" style={{ color: '#2B706B', fontWeight: 600 }}>
                Moderation &amp; Compliance Desk
              </Link>{' '}
              or email{' '}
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
