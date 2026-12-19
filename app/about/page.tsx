import Link from 'next/link'
import SubpageShell from '../components/SubpageShell'
import BottleLogo from '../components/BottleLogo'

export default function AboutPage() {
  return (
    <SubpageShell maxWidth={860}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
        <header
          className="parchment-sheet"
          style={{
            padding: '34px 30px',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
            <BottleLogo variant="dark" size="lg" showTagline />
          </div>
          <h1 style={{ margin: '8px 0 12px', fontSize: '2.2rem', color: '#102230' }}>
            A Little Message. A Wide-Open Sea.
          </h1>
          <p
            style={{
              margin: '0 auto',
              maxWidth: '640px',
              fontSize: '0.96rem',
              color: '#594738',
              lineHeight: 1.7,
            }}
          >
            Not another feed — a quieter ocean to be human in.{' '}
            <strong>Bottle</strong> is a place for anonymous ocean letters: send an honest thought
            into the unknown, discover human stories carried back, and explore 100% free indie
            music &amp; short films.
          </p>
        </header>

        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '16px',
          }}
        >
          {[
            {
              icon: '🌊',
              title: 'Anonymous by Design',
              desc: 'No public follower counts, no bio pages, and no identity attached to what washes ashore. Your email stays strictly private behind authentication.',
            },
            {
              icon: '🧭',
              title: 'Wax Seals & Reader Passports',
              desc: 'Choose bottle glass tint, stamp a wax seal, and schedule Time-Capsules to surface on a future tide. Every reader who tosses a bottle back adds to its voyage passport.',
            },
            {
              icon: '📻',
              title: '100% Free Indie Radio & Fest',
              desc: 'Every approved independent track streams continuously on Bottle Radio with cover art and artist credit. Community votes — never algorithmic views — crown our Weekly Top 10.',
            },
            {
              icon: '🛡️',
              title: 'Built for Safe Harbor',
              desc: 'Instant block controls, human moderation review, 18+ local-region gating, and disposable-email safeguards keep both ocean letters and indie stages respectful.',
            },
          ].map((card) => (
            <div key={card.title} className="parchment-sheet" style={{ padding: '22px' }}>
              <div style={{ fontSize: '1.6rem', marginBottom: '8px' }}>{card.icon}</div>
              <h2 style={{ margin: '0 0 8px', fontSize: '1.22rem', color: '#1D4F4B' }}>
                {card.title}
              </h2>
              <p style={{ margin: 0, fontSize: '0.86rem', color: '#594738', lineHeight: 1.6 }}>
                {card.desc}
              </p>
            </div>
          ))}
        </section>

        <section
          className="parchment-sheet"
          style={{
            padding: '24px 28px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.35rem', color: '#251B14' }}>
              Ready to cast a letter or tune into the stage?
            </h2>
            <p style={{ margin: 0, fontSize: '0.86rem', color: '#594738' }}>
              Explore drifting letters on the home bay or vote for independent artists on Bottle
              Radio.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link href="/" className="btn btn-primary" style={{ textDecoration: 'none' }}>
              Return to the Sea →
            </Link>
            <Link href="/brochure" className="btn btn-ghost" style={{ textDecoration: 'none' }}>
              Official Brochure
            </Link>
            <a
              href="/brochures/bottle-anonymous-ocean-letters-brochure.pdf"
              download="Bottle-Anonymous-Ocean-Letters-Brochure.pdf"
              className="btn btn-ghost"
              style={{ textDecoration: 'none' }}
            >
              Download Brochure (PDF) ↓
            </a>
            <Link href="/radio" className="btn btn-ghost" style={{ textDecoration: 'none' }}>
              Radio &amp; Top 10 Fest
            </Link>
            <Link href="/donate" className="btn btn-ghost" style={{ textDecoration: 'none' }}>
              Donate
            </Link>
            <Link href="/contact" className="btn btn-ghost" style={{ textDecoration: 'none' }}>
              Support
            </Link>
          </div>
        </section>
      </div>
    </SubpageShell>
  )
}
