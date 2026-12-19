'use client'

import { useState } from 'react'
import { resolveCoverImageUrl } from '../../lib/festApi'

type CoverArtProps = {
  src?: string
  alt: string
  size?: number
  radius?: number
  fallbackEmoji?: string
  highlight?: boolean
}

export default function CoverArt({
  src,
  alt,
  size = 48,
  radius = 12,
  fallbackEmoji = '📻',
  highlight = false,
}: CoverArtProps) {
  const [failed, setFailed] = useState(false)
  const resolvedSrc = src ? resolveCoverImageUrl(src) : ''

  if (!resolvedSrc || failed) {
    return (
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: `${radius}px`,
          background: 'linear-gradient(135deg, #3A8F85 0%, #2C6E68 100%)',
          border: '1.5px solid #255C57',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          color: '#FDF8F0',
          fontSize: `${Math.max(16, Math.round(size * 0.44))}px`,
          boxShadow: highlight ? '0 0 0 2px rgba(123, 200, 192, 0.55)' : 'none',
        }}
      >
        {fallbackEmoji}
      </div>
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolvedSrc}
      alt={alt}
      onError={() => setFailed(true)}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: `${radius}px`,
        objectFit: 'cover',
        border: '1.5px solid #C4A67A',
        flexShrink: 0,
        boxShadow: highlight ? '0 0 0 2px rgba(58, 143, 133, 0.55)' : 'none',
      }}
    />
  )
}
