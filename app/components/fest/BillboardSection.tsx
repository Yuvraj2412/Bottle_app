'use client'

import Link from 'next/link'
import { useState } from 'react'
import CoverArt from '../CoverArt'
import { useRadio } from '../RadioProvider'
import { TOP_BILLBOARD_LIMIT, parseVideoEmbedUrl } from '../../../lib/festApi'
import type { FestCategory, FestRankedEntry, FestVoteMap, FestWeek } from '../../../lib/festTypes'

type BillboardSectionProps = {
  week: FestWeek | null
  category: FestCategory
  onChangeCategory: (c: FestCategory) => void
  musicEntries: FestRankedEntry[]
  videoEntries: FestRankedEntry[]
  myVotes: FestVoteMap
  userId: string | null
  votingId: string | null
  voteStatus: string
  onVote: (entry: FestRankedEntry) => Promise<void>
}

const PODIUM_STYLES = [
  { label: '1st Place', medal: '🥇', bg: '#FDF3D7', border: '#D4956A', text: '#8C5319' },
  { label: '2nd Place', medal: '🥈', bg: '#F2F4F7', border: '#94A3B8', text: '#334155' },
  { label: '3rd Place', medal: '🥉', bg: '#F8EAE0', border: '#B6804A', text: '#6D431D' },
]

function ShortFilmPlayer({ entry }: { entry: FestRankedEntry }) {
  const [expanded, setExpanded] = useState(false)
  const embed = parseVideoEmbedUrl(entry.media_url)

  return (
    <div style={{ marginTop: '12px' }}>
      {!expanded ? (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="paper-button"
          style={{
            padding: '7px 14px',
            fontSize: '0.8rem',
            background: '#FDF8F0',
            borderColor: '#3A8F85',
            color: '#2C6E68',
          }}
        >
          🎬 Watch Short Film
        </button>
      ) : (
        <div
          style={{
            borderRadius: '12px',
            overflow: 'hidden',
            border: '2px solid #C4A67A',
            background: '#111920',
          }}
        >
          {embed ? (
            <div style={{ position: 'relative', paddingTop: '56.25%' }}>
              <iframe
                src={embed.embedUrl}
                title={`${entry.title} by ${entry.artist_name}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  border: 'none',
                }}
              />
            </div>
          ) : (
            <video
              controls
              preload="metadata"
              poster={entry.cover_url || undefined}
              src={entry.media_url}
              style={{ width: '100%', maxHeight: '360px', display: 'block', background: '#000' }}
            />
          )}
          <div style={{ padding: '6px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F5E6D0' }}>
            <a
              href={entry.media_url}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#1D4F4B', fontSize: '0.74rem', fontWeight: 700, textDecoration: 'none' }}
            >
              Open source link ↗
            </a>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              style={{
                border: 'none',
                background: 'transparent',
                color: '#6B5440',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Collapse film ▲
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function BillboardSection({
  week,
  category,
  onChangeCategory,
  musicEntries,
  videoEntries,
  myVotes,
  userId,
  votingId,
  voteStatus,
  onVote,
}: BillboardSectionProps) {
  const { currentTrack, isPlaying, playTrackById } = useRadio()

  const entries = category === 'music' ? musicEntries : videoEntries
  const podiumEntries = entries.filter((e) => e.vote_count > 0).slice(0, 3)
  const topTenEntries = entries.slice(0, TOP_BILLBOARD_LIMIT)
  const challengerEntries = entries.slice(TOP_BILLBOARD_LIMIT)
  const myCategoryVoteId = myVotes[category]

  function renderEntryCard(entry: FestRankedEntry) {
    const isTrackPlaying =
      category === 'music' && currentTrack?.id === entry.id && isPlaying
    const isTrackActive = category === 'music' && currentTrack?.id === entry.id
    const isMyVote = myCategoryVoteId === entry.id
    const isOwnEntry = userId === entry.artist_id

    return (
      <div
        key={entry.id}
        className="paper-card"
        style={{
          padding: '18px 20px',
          borderColor: isMyVote ? '#2F5C42' : isTrackActive ? '#2B706B' : undefined,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '14px',
            flexWrap: 'wrap',
          }}
        >
          {/* Rank badge */}
          <div
            style={{
              minWidth: '36px',
              height: '36px',
              borderRadius: '10px',
              background:
                entry.vote_count > 0 && entry.rank_position <= 3 ? '#FDF3D7' : '#F3EADF',
              border: '1px solid #C4A67A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-heading), Georgia, serif',
              fontWeight: 700,
              fontSize: '0.94rem',
              color: '#251B14',
              flexShrink: 0,
            }}
          >
            {entry.vote_count > 0 && entry.rank_position === 1
              ? '🥇'
              : entry.vote_count > 0 && entry.rank_position === 2
                ? '🥈'
                : entry.vote_count > 0 && entry.rank_position === 3
                  ? '🥉'
                  : `#${entry.rank_position}`}
          </div>

          <CoverArt
            key={`${entry.id}-${entry.cover_url}`}
            src={entry.cover_url}
            alt={`${entry.title} cover art`}
            size={64}
            radius={10}
            fallbackEmoji={category === 'music' ? '🎵' : '🎬'}
            highlight={isTrackPlaying}
          />

          <div style={{ flex: 1, minWidth: '200px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <h4
                  style={{
                    margin: 0,
                    fontSize: '1.12rem',
                    color: '#251B14',
                  }}
                >
                  {entry.title}
                </h4>
                <div
                  style={{
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: '#594738',
                    marginTop: '2px',
                  }}
                >
                  by {entry.artist_name}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {category === 'music' && (
                  <button
                    type="button"
                    onClick={() => playTrackById(entry.id)}
                    className="paper-button"
                    style={{
                      padding: '7px 14px',
                      fontSize: '0.78rem',
                      background: isTrackPlaying ? '#2B706B' : '#FBF8F3',
                      color: isTrackPlaying ? '#FBF8F3' : '#1D4F4B',
                      borderColor: '#2B706B',
                    }}
                  >
                    {isTrackPlaying ? '⏸ Playing on Radio' : '▶ Play on Radio'}
                  </button>
                )}

                {isOwnEntry ? (
                  <span
                    className="paper-button"
                    style={{
                      cursor: 'default',
                      padding: '7px 12px',
                      fontSize: '0.75rem',
                      background: '#F3EADF',
                      color: '#594738',
                    }}
                  >
                    Your Entry · {entry.vote_count}{' '}
                    {entry.vote_count === 1 ? 'vote' : 'votes'}
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!userId || votingId === entry.id}
                    onClick={() => void onVote(entry)}
                    className="paper-button"
                    title={
                      userId
                        ? '1 vote per category per week'
                        : 'Log in first to cast your weekly vote'
                    }
                    style={{
                      padding: '7px 14px',
                      fontSize: '0.78rem',
                      background: isMyVote ? '#2F5C42' : '#FBF8F3',
                      color: isMyVote ? '#FBF8F3' : '#251B14',
                      borderColor: isMyVote ? '#214230' : '#B59C7E',
                      opacity: !userId ? 0.6 : 1,
                    }}
                  >
                    {votingId === entry.id
                      ? 'Saving…'
                      : isMyVote
                        ? `✓ My #1 Pick (${entry.vote_count})`
                        : `♥ Vote #1 (${entry.vote_count})`}
                  </button>
                )}
              </div>
            </div>

            {entry.description && (
              <p
                style={{
                  margin: '8px 0 0',
                  fontSize: '0.84rem',
                  color: '#594738',
                  lineHeight: 1.5,
                }}
              >
                {entry.description}
              </p>
            )}

            {category === 'video' && <ShortFilmPlayer entry={entry} />}
          </div>
        </div>
      </div>
    )
  }

  return (
    <section>
      {/* Prize & Manifesto Banner */}
      {week && (
        <div
          className="paper-card"
          style={{
            padding: '18px 22px',
            marginBottom: '20px',
            background: 'linear-gradient(135deg, #FBF8F3 0%, #F3EADF 100%)',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              marginBottom: '12px',
            }}
          >
            <div>
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: '#2B706B',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                }}
              >
                Unlimited Free Submissions · Top {TOP_BILLBOARD_LIMIT} Weekly Billboard
              </div>
              <h2
                style={{
                  margin: '4px 0 0',
                  fontSize: '1.4rem',
                  color: '#251B14',
                }}
              >
                {week.title}
              </h2>
            </div>

            <span
              className="paper-button"
              style={{
                cursor: 'default',
                padding: '6px 12px',
                fontSize: '0.75rem',
                background: '#2F5C42',
                color: '#FBF8F3',
                borderColor: '#214230',
              }}
            >
              {entries.length} Indie Entries · Top {TOP_BILLBOARD_LIMIT} Chart
            </span>
          </div>

          <p
            style={{
              margin: '0 0 12px',
              fontSize: '0.85rem',
              color: '#594738',
              lineHeight: 1.55,
            }}
          >
            {week.prize_pool_note} Anyone can submit for free. Every approved song rotates continuously
            on Bottle Radio, and listeners vote purely on the art to rank this week&apos;s Top{' '}
            {TOP_BILLBOARD_LIMIT} Billboard (Top 3 win prizes).
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '8px',
            }}
          >
            {[
              { title: '🥇 1st Position', desc: week.prize_1st },
              { title: '🥈 2nd Position', desc: week.prize_2nd },
              { title: '🥉 3rd Position', desc: week.prize_3rd },
            ].map((tier) => (
              <div
                key={tier.title}
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  background: '#FBF8F3',
                  border: '1px solid #DFD0BD',
                }}
              >
                <div
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: '#251B14',
                  }}
                >
                  {tier.title}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#594738', marginTop: '2px' }}>
                  {tier.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Switcher */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '18px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => onChangeCategory('music')}
          className="paper-button"
          style={{
            flex: 1,
            minWidth: '180px',
            justifyContent: 'center',
            ...(category === 'music'
              ? {
                  background: '#1D4F4B',
                  color: '#FBF8F3',
                  borderColor: '#102B2E',
                }
              : {}),
          }}
        >
          🎵 Indie Music &amp; Radio ({musicEntries.length} approved · Top {TOP_BILLBOARD_LIMIT})
        </button>
        <button
          type="button"
          onClick={() => onChangeCategory('video')}
          className="paper-button"
          style={{
            flex: 1,
            minWidth: '180px',
            justifyContent: 'center',
            ...(category === 'video'
              ? {
                  background: '#1D4F4B',
                  color: '#FBF8F3',
                  borderColor: '#102B2E',
                }
              : {}),
          }}
        >
          🎬 Short Films ({videoEntries.length} approved · Top {TOP_BILLBOARD_LIMIT})
        </button>
      </div>

      {/* Top 3 Weekly Billboard Podium */}
      {podiumEntries.length > 0 && (
        <div style={{ marginBottom: '22px' }}>
          <h3
            style={{
              margin: '0 0 10px',
              fontSize: '1.12rem',
              color: '#251B14',
            }}
          >
            Weekly Podium — Top 3 {category === 'music' ? 'Music' : 'Short Films'}
          </h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '12px',
            }}
          >
            {podiumEntries.map((entry, idx) => {
              const tier = PODIUM_STYLES[idx] ?? PODIUM_STYLES[2]
              return (
                <div
                  key={entry.id}
                  style={{
                    padding: '14px',
                    borderRadius: '12px',
                    background: tier.bg,
                    border: `1.5px solid ${tier.border}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    boxShadow: '0 4px 12px rgba(25, 20, 15, 0.06)',
                  }}
                >
                  <CoverArt
                    key={`${entry.id}-${entry.cover_url}`}
                    src={entry.cover_url}
                    alt={`${entry.title} cover art`}
                    size={52}
                    fallbackEmoji={category === 'music' ? '🎵' : '🎬'}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: tier.text,
                      }}
                    >
                      {tier.medal} {tier.label}
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-heading), Georgia, serif',
                        fontSize: '1.02rem',
                        fontWeight: 700,
                        color: '#251B14',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {entry.title}
                    </div>
                    <div
                      style={{
                        fontSize: '0.76rem',
                        color: '#594738',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {entry.artist_name} · {entry.vote_count}{' '}
                      {entry.vote_count === 1 ? 'vote' : 'votes'}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Vote status banner */}
      {voteStatus && (
        <div
          className="paper-card"
          style={{
            padding: '10px 14px',
            marginBottom: '14px',
            fontSize: '0.84rem',
            fontWeight: 700,
            color: '#1D4F4B',
            background: '#EAF6F4',
            borderColor: '#7AB4AE',
          }}
        >
          {voteStatus}
        </div>
      )}

      {/* Voting note when logged out */}
      {!userId && entries.length > 0 && (
        <div
          className="paper-card"
          style={{
            padding: '12px 16px',
            marginBottom: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            flexWrap: 'wrap',
            fontSize: '0.84rem',
            color: '#594738',
          }}
        >
          <span>Want to vote for your #1 pick in this category or submit your art?</span>
          <Link href="/login" className="btn btn-primary btn-sm" style={{ textDecoration: 'none' }}>
            Log in →
          </Link>
        </div>
      )}

      {/* Empty Lineup */}
      {entries.length === 0 ? (
        <div className="paper-card" style={{ padding: '40px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: '2.2rem', marginBottom: '10px' }}>
            {category === 'music' ? '📻' : '🎬'}
          </div>
          <p
            style={{
              margin: '0 0 6px',
              fontFamily: 'var(--font-heading), Georgia, serif',
              fontWeight: 700,
              fontSize: '1.2rem',
              color: '#251B14',
            }}
          >
            No approved {category === 'music' ? 'indie songs' : 'short films'} yet this week
          </p>
          <p style={{ margin: 0, fontSize: '0.86rem', color: '#594738' }}>
            Free submissions are open to everyone — submit yours in the Submit tab above!
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <h3
              style={{
                margin: '0 0 10px',
                fontSize: '1.15rem',
                color: '#1D4F4B',
              }}
            >
              Weekly Billboard Top {TOP_BILLBOARD_LIMIT} — {category === 'music' ? 'Music' : 'Short Films'}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {topTenEntries.map((entry) => renderEntryCard(entry))}
            </div>
          </div>

          {challengerEntries.length > 0 && (
            <div>
              <h3
                style={{
                  margin: '4px 0 4px',
                  fontSize: '1.08rem',
                  color: '#251B14',
                }}
              >
                All Approved Indie Entries ({challengerEntries.length} more)
              </h3>
              <p style={{ margin: '0 0 12px', fontSize: '0.82rem', color: '#594738' }}>
                Every approved track rotates on Bottle Radio. Cast your weekly vote to lift an
                emerging artist into the Top {TOP_BILLBOARD_LIMIT}!
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {challengerEntries.map((entry) => renderEntryCard(entry))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
