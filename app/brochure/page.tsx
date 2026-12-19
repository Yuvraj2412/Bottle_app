'use client'

import { useState } from 'react'
import Link from 'next/link'
import SubpageShell from '../components/SubpageShell'
import BottleLogo from '../components/BottleLogo'
import CustomWatermark from '../components/CustomWatermark'

const BROCHURE_PDF_URL = '/brochures/bottle-anonymous-ocean-letters-brochure.pdf'

export default function BrochurePage() {
  const [viewMode, setViewMode] = useState<'pages' | 'pdf'>('pages')

  return (
    <SubpageShell maxWidth={940}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
        {/* Header & Actions */}
        <header
          className="parchment-sheet"
          style={{
            position: 'relative',
            padding: '32px 28px',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
            <BottleLogo variant="dark" size="lg" showTagline />
          </div>

          <p
            style={{
              margin: '0 0 6px',
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#C98253',
            }}
          >
            Official 6-Page Illustrated Brochure
          </p>
          <h1 style={{ margin: '0 0 10px', fontSize: '2.2rem', color: '#102230' }}>
            A little message. A wide-open sea.
          </h1>
          <p
            style={{
              margin: '0 auto 22px',
              maxWidth: '620px',
              fontSize: '0.94rem',
              color: '#594738',
              lineHeight: 1.65,
            }}
          >
            Bottle is a place for anonymous ocean letters — send a thought into the unknown, and
            discover the human stories carried back. Explore every page of our brochure below or
            download the full print PDF.
          </p>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '10px',
              marginBottom: '16px',
            }}
          >
            <a
              href={BROCHURE_PDF_URL}
              download="Bottle-Anonymous-Ocean-Letters-Brochure.pdf"
              className="btn btn-primary"
              style={{ textDecoration: 'none' }}
            >
              Download Brochure (PDF) ↓
            </a>
            <a
              href={BROCHURE_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost"
              style={{ textDecoration: 'none' }}
            >
              Open Full PDF ↗
            </a>
          </div>

          {/* Mode Toggle */}
          <div style={{ display: 'inline-flex', gap: '6px', padding: '4px', borderRadius: '10px', background: '#EDE3D3', border: '1px solid #DFD0BD' }}>
            <button
              type="button"
              onClick={() => setViewMode('pages')}
              style={{
                padding: '7px 14px',
                borderRadius: '7px',
                border: 'none',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                background: viewMode === 'pages' ? '#1D4F4B' : 'transparent',
                color: viewMode === 'pages' ? '#FBF8F3' : '#594738',
              }}
            >
              Editorial Pages (01–06)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('pdf')}
              style={{
                padding: '7px 14px',
                borderRadius: '7px',
                border: 'none',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                background: viewMode === 'pdf' ? '#1D4F4B' : 'transparent',
                color: viewMode === 'pdf' ? '#FBF8F3' : '#594738',
              }}
            >
              Interactive PDF Viewer
            </button>
          </div>
          <CustomWatermark placement="sheet" />
        </header>

        {viewMode === 'pdf' ? (
          <section className="parchment-sheet" style={{ padding: '18px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
                marginBottom: '12px',
              }}
            >
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1D4F4B' }}>
                Bottle — Anonymous Ocean Letters Brochure (PDF)
              </span>
              <a
                href={BROCHURE_PDF_URL}
                download="Bottle-Anonymous-Ocean-Letters-Brochure.pdf"
                style={{ fontSize: '0.8rem', fontWeight: 700, color: '#C98253', textDecoration: 'none' }}
              >
                Save copy if preview doesn&apos;t load ↓
              </a>
            </div>
            <iframe
              src={`${BROCHURE_PDF_URL}#view=FitH`}
              title="Bottle Anonymous Ocean Letters Official Brochure PDF"
              style={{
                width: '100%',
                height: '78vh',
                minHeight: '580px',
                border: '1px solid #DFD0BD',
                borderRadius: '10px',
                background: '#F4EDE1',
              }}
            />
          </section>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* 01 · Introduction */}
            <article className="parchment-sheet" style={{ padding: '28px 30px', position: 'relative' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.16em', color: '#C98253', marginBottom: '6px' }}>
                01 / INTRODUCTION
              </div>
              <h2 style={{ margin: '0 0 10px', fontSize: '1.7rem', color: '#102230' }}>
                Bottle — Anonymous Ocean Letters
              </h2>
              <p style={{ margin: 0, fontSize: '0.94rem', color: '#594738', lineHeight: 1.7, maxWidth: '680px' }}>
                <strong>A little message. A wide-open sea.</strong> Bottle is a place for anonymous ocean letters —
                send a thought into the unknown, and discover the human stories carried back.
              </p>
              <CustomWatermark placement="sheet" />
            </article>

            {/* 02 · The Idea */}
            <article className="parchment-sheet" style={{ padding: '28px 30px', position: 'relative' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.16em', color: '#2B706B', marginBottom: '6px' }}>
                02 / THE IDEA
              </div>
              <h2 style={{ margin: '0 0 8px', fontSize: '1.7rem', color: '#102230' }}>
                Not another feed. A quieter ocean to be human in.
              </h2>
              <p style={{ margin: '0 0 18px', fontSize: '0.92rem', color: '#594738', lineHeight: 1.7 }}>
                Bottle is not built around followers, personal branding, or performance. It is a space for anonymous
                expression and unexpected discovery — a digital ocean of thoughts, notes, and human moments.
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                  gap: '12px',
                  padding: '16px',
                  borderRadius: '10px',
                  background: '#F4ECE0',
                  border: '1px solid #DFD0BD',
                }}
              >
                {[
                  { num: '01', title: 'Write', desc: 'Put your thoughts into words. No name required.' },
                  { num: '02', title: 'Release', desc: 'Let it go into the ocean. It drifts.' },
                  { num: '03', title: 'Discover', desc: 'Someone, somewhere, finds what you left behind.' },
                ].map((step) => (
                  <div key={step.num} style={{ padding: '6px' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        background: '#2B706B',
                        color: '#FBF8F3',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        marginBottom: '8px',
                      }}
                    >
                      {step.num}
                    </span>
                    <h3 style={{ margin: '0 0 4px', fontSize: '1.15rem', color: '#102230' }}>{step.title}</h3>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: '#594738', lineHeight: 1.55 }}>{step.desc}</p>
                  </div>
                ))}
              </div>
              <p style={{ margin: '14px 0 0', fontSize: '0.84rem', color: '#7D6A59', fontStyle: 'italic' }}>
                Messages surface in an unpredictable order, inviting you to pause, read, and reflect. There are no
                profiles to build and no metrics to chase — just writing, releasing, and discovering.
              </p>
            </article>

            {/* 03 · The Bottle Experience */}
            <article className="parchment-sheet" style={{ padding: '28px 30px' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.16em', color: '#2B706B', marginBottom: '6px' }}>
                03 / THE BOTTLE EXPERIENCE
              </div>
              <h2 style={{ margin: '0 0 14px', fontSize: '1.7rem', color: '#102230' }}>
                An orientation to the areas you&apos;ll find in Bottle
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '12px' }}>
                {[
                  { num: '01', label: 'Open Sea', sub: 'A place to explore', href: '/', accent: '#2B706B' },
                  { num: '02', label: 'Messages', sub: 'A place for messages', href: '/dms', accent: '#2B706B' },
                  { num: '03', label: 'My Bottles', sub: 'A place for your bottles', href: '/my-bottles', accent: '#2B706B' },
                  { num: '04', label: 'Radio', sub: 'A creative destination within Bottle', href: '/radio', accent: '#C98253' },
                ].map((area) => (
                  <Link
                    key={area.num}
                    href={area.href}
                    style={{
                      textDecoration: 'none',
                      padding: '16px',
                      borderRadius: '10px',
                      background: '#FBF8F3',
                      border: '1px solid #DFD0BD',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    <span
                      style={{
                        alignSelf: 'flex-start',
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '999px',
                        background: area.accent,
                        color: '#FBF8F3',
                      }}
                    >
                      {area.num}
                    </span>
                    <strong style={{ fontFamily: 'var(--font-heading), Georgia, serif', fontSize: '1.22rem', color: '#102230' }}>
                      {area.label}
                    </strong>
                    <span style={{ fontSize: '0.82rem', color: '#594738' }}>{area.sub}</span>
                  </Link>
                ))}
              </div>
            </article>

            {/* 04 · A Space For Creative Voices */}
            <article className="parchment-sheet" style={{ padding: '28px 30px' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.16em', color: '#C98253', marginBottom: '6px' }}>
                04 / A SPACE FOR CREATIVE VOICES
              </div>
              <h2 style={{ margin: '0 0 8px', fontSize: '1.7rem', color: '#102230' }}>
                Bottle Radio &amp; Weekly Creative Fest
              </h2>
              <p style={{ margin: '0 0 18px', fontSize: '0.92rem', color: '#594738', lineHeight: 1.65 }}>
                Bottle is more than letters. It also makes room for independent creators through Bottle Radio and
                the weekly creative fest — where music and short films are community-discovered. Fair process. Clear steps.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
                <div style={{ padding: '18px', borderRadius: '10px', border: '1px solid #DFD0BD', background: '#FBF8F3' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#2B706B', marginBottom: '4px' }}>
                    Bottle Radio Track
                  </div>
                  <h3 style={{ margin: '0 0 10px', fontSize: '1.25rem', color: '#102230' }}>Indie Music</h3>
                  <ol style={{ margin: 0, paddingLeft: '18px', fontSize: '0.84rem', color: '#594738', lineHeight: 1.65 }}>
                    <li><strong>Submit:</strong> Musicians share their tracks with Bottle. Zero entry fees.</li>
                    <li><strong>Review:</strong> Moderators check authenticity, playback quality, and spam.</li>
                    <li><strong>Listed:</strong> Approved tracks enter Bottle Radio rotation &amp; the Music Top 10.</li>
                    <li><strong>Vote:</strong> Verified listeners vote once per category per week.</li>
                  </ol>
                </div>

                <div style={{ padding: '18px', borderRadius: '10px', border: '1px solid #DFD0BD', background: '#FBF8F3' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#C98253', marginBottom: '4px' }}>
                    Creative Fest Track
                  </div>
                  <h3 style={{ margin: '0 0 10px', fontSize: '1.25rem', color: '#102230' }}>Short Films</h3>
                  <ol style={{ margin: 0, paddingLeft: '18px', fontSize: '0.84rem', color: '#594738', lineHeight: 1.65 }}>
                    <li><strong>Submit:</strong> Filmmakers share their short films with Bottle. Zero entry fees.</li>
                    <li><strong>Review:</strong> Moderators review authenticity, playback quality, and spam.</li>
                    <li><strong>Listed:</strong> Short films appear in the weekly showcase &amp; Short Film Top 10.</li>
                    <li><strong>Vote:</strong> Verified listeners vote once per category per week.</li>
                  </ol>
                </div>
              </div>
            </article>

            {/* 05 · How The Community Shapes It */}
            <article className="parchment-sheet" style={{ padding: '28px 30px' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.16em', color: '#C98253', marginBottom: '6px' }}>
                05 / HOW THE COMMUNITY SHAPES IT
              </div>
              <h2 style={{ margin: '0 0 14px', fontSize: '1.7rem', color: '#102230' }}>
                Words in the ocean. Heard by the world.
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px' }}>
                {[
                  { num: '01', name: 'Submit', text: 'Submissions are free.' },
                  { num: '02', name: 'Moderate', text: 'Moderation is part of the process.' },
                  { num: '03', name: 'Vote', text: 'Each verified listener can vote once per category each week.' },
                  { num: '04', name: 'Discover', text: 'A weekly Top 10 gives entries a place to be discovered; #11+ remain discoverable.' },
                  { num: '05', name: 'Recognise', text: 'The weekly top three in both categories are recognised.' },
                  { num: '06', name: 'Archive', text: 'Winners are archived in the Hall of Fame. The prize pool grows transparently with community contributions.' },
                ].map((item) => (
                  <div
                    key={item.num}
                    style={{
                      display: 'flex',
                      gap: '10px',
                      alignItems: 'flex-start',
                      padding: '12px',
                      borderRadius: '8px',
                      background: '#F6EFE4',
                      border: '1px solid #DFD0BD',
                    }}
                  >
                    <span
                      style={{
                        flexShrink: 0,
                        padding: '3px 7px',
                        borderRadius: '6px',
                        background: '#102230',
                        color: '#FBF8F3',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                      }}
                    >
                      {item.num}
                    </span>
                    <div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#102230', marginBottom: '2px' }}>
                        {item.name}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#594738', lineHeight: 1.5 }}>{item.text}</div>
                    </div>
                  </div>
                ))}
              </div>
            </article>

            {/* 06 · Ways to Begin */}
            <article className="parchment-sheet" style={{ padding: '28px 30px' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.16em', color: '#2B706B', marginBottom: '6px' }}>
                06 / WAYS TO BEGIN
              </div>
              <h2 style={{ margin: '0 0 8px', fontSize: '1.75rem', color: '#102230' }}>
                The sea is wide. Your message belongs in it.
              </h2>
              <p style={{ margin: '0 0 18px', fontSize: '0.92rem', color: '#594738', lineHeight: 1.65 }}>
                And if you make something, there&apos;s room for that too. You don&apos;t need an audience —
                just the willingness to cast something out, and the curiosity to see what finds you on the way back.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <Link href="/" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                  Open Sea (/) →
                </Link>
                <Link href="/radio" className="btn btn-ghost" style={{ textDecoration: 'none' }}>
                  /radio — The Creative Stage
                </Link>
                <Link href="/donate" className="btn btn-ghost" style={{ textDecoration: 'none' }}>
                  /donate — Prize Pool &amp; Hosting Donations
                </Link>
                <Link href="/contact" className="btn btn-ghost" style={{ textDecoration: 'none' }}>
                  /contact — Help &amp; Support
                </Link>
              </div>
            </article>
          </div>
        )}
      </div>
    </SubpageShell>
  )
}
