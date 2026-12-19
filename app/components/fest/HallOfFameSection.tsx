'use client'

import CoverArt from '../CoverArt'
import { resolveAudioPlaybackUrl } from '../../../lib/festApi'
import type { FestWeeklyWinner } from '../../../lib/festTypes'

const MEDALS = ['🥇 1st', '🥈 2nd', '🥉 3rd']

export default function HallOfFameSection({ winners }: { winners: FestWeeklyWinner[] }) {
  if (winners.length === 0) {
    return (
      <section className="paper-card" style={{ padding: '40px 24px', textAlign: 'center' }}>
        <div style={{ fontSize: '2.3rem', marginBottom: '10px' }}>🏅</div>
        <h2 style={{ margin: '0 0 8px', fontSize: '1.15rem', color: '#3A2A1A' }}>
          Weekly Winners Hall of Fame
        </h2>
        <p style={{ margin: 0, fontSize: '0.88rem', color: '#6B5440', lineHeight: 1.55 }}>
          Week 1 is currently open for community voting! When a fest week wraps up, the 1st, 2nd,
          and 3rd place indie musicians and short-film creators will be immortalized here.
        </p>
      </section>
    )
  }

  // Group winners by week_number descending
  const grouped = new Map<number, { title: string; items: FestWeeklyWinner[] }>()
  for (const w of winners) {
    const existing = grouped.get(w.week_number)
    if (existing) {
      existing.items.push(w)
    } else {
      grouped.set(w.week_number, { title: w.week_title, items: [w] })
    }
  }

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {Array.from(grouped.entries()).map(([weekNum, group]) => {
        const musicWinners = group.items.filter((i) => i.category === 'music')
        const videoWinners = group.items.filter((i) => i.category === 'video')

        return (
          <div key={weekNum} className="paper-card" style={{ padding: '20px 22px' }}>
            <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#3A8F85', textTransform: 'uppercase' }}>
              Week {weekNum} Archive
            </div>
            <h2 style={{ margin: '4px 0 14px', fontSize: '1.15rem', color: '#3A2A1A' }}>
              {group.title}
            </h2>

            {[
              { label: '🎵 Indie Music Winners', list: musicWinners },
              { label: '🎬 Short Film Winners', list: videoWinners },
            ].map(
              (cat) =>
                cat.list.length > 0 && (
                  <div key={cat.label} style={{ marginBottom: '14px' }}>
                    <h3 style={{ margin: '0 0 8px', fontSize: '0.9rem', color: '#6B5440' }}>
                      {cat.label}
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {cat.list.map((w) => {
                        const linkUrl = w.media_url

                        return (
                          <div
                            key={w.id}
                            style={{
                              padding: '10px 12px',
                              borderRadius: '12px',
                              background: '#FDF8F0',
                              border: '1.5px solid #D4BC9C',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '12px',
                              flexWrap: 'wrap',
                            }}
                          >
                            <CoverArt
                              src={w.cover_url}
                              alt={`${w.title} cover art`}
                              size={46}
                              fallbackEmoji={w.category === 'music' ? '🎵' : '🎬'}
                            />
                            <div style={{ flex: 1, minWidth: '180px' }}>
                              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#8C5319' }}>
                                {MEDALS[w.rank_position - 1] ?? `#${w.rank_position}`} • {w.vote_count}{' '}
                                {w.vote_count === 1 ? 'vote' : 'votes'}
                              </div>
                              <div style={{ fontWeight: 700, fontSize: '0.94rem', color: '#221A13' }}>
                                {w.title} — {w.artist_name}
                              </div>
                              {w.prize_awarded && (
                                <div style={{ fontSize: '0.74rem', color: '#3E7545', fontWeight: 600 }}>
                                  Prize tier: {w.prize_awarded}
                                </div>
                              )}
                            </div>

                            {w.category === 'music' ? (
                              <audio
                                controls
                                preload="none"
                                src={resolveAudioPlaybackUrl(w.media_url)}
                                style={{ height: '32px', maxWidth: '220px' }}
                              />
                            ) : (
                              <a
                                href={linkUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="paper-button"
                                style={{ padding: '6px 12px', fontSize: '0.75rem', textDecoration: 'none' }}
                              >
                                Watch ↗
                              </a>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
            )}
          </div>
        )
      })}
    </section>
  )
}
