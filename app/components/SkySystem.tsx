'use client'

import { useState, useEffect } from 'react'

export type SkyPeriod = 'night' | 'dawn' | 'morning' | 'midday' | 'golden' | 'sunset'

export type SkyTheme = {
  bg1: string
  bg2: string
  bg3: string
  seaTop: string
  seaBottom: string
  seaFoam: string
  cloudColor: string
  cloudShadow: string
  starOpacity: number
  sunMoonColor: string
  sunMoonGlow: string
  sunY: number
  period: SkyPeriod
  birdColor: string
  birdOpacity: number
}

function getSkyTheme(hour: number): SkyTheme {
  if (hour >= 20 || hour < 5) {
    return {
      bg1: '#09131F', bg2: '#112134', bg3: '#1B2F48',
      seaTop: '#132C3E', seaBottom: '#0A1724',
      seaFoam: '#254E67',
      cloudColor: '#1F3248', cloudShadow: '#0E1A29',
      starOpacity: 0.9,
      sunMoonColor: '#FFF7E6', sunMoonGlow: '#8BA4C7',
      sunY: 8,
      period: 'night',
      birdColor: '#1A2D44', birdOpacity: 0,
    }
  }
  if (hour >= 5 && hour < 7) {
    return {
      bg1: '#D4956A', bg2: '#E8B89A', bg3: '#F0D0B8',
      seaTop: '#3A7A75', seaBottom: '#2C6060',
      seaFoam: '#6AADA5',
      cloudColor: '#F5DCC8', cloudShadow: '#D4A880',
      starOpacity: 0.2,
      sunMoonColor: '#F5C878', sunMoonGlow: '#E8A050',
      sunY: 72,
      period: 'dawn',
      birdColor: '#7A5A3A', birdOpacity: 0.6,
    }
  }
  if (hour >= 7 && hour < 11) {
    return {
      bg1: '#87CEEB', bg2: '#A8D8EA', bg3: '#C8E8F5',
      seaTop: '#3A8F85', seaBottom: '#2C6E68',
      seaFoam: '#7BC8C0',
      cloudColor: '#FFFFFF', cloudShadow: '#D8E8F0',
      starOpacity: 0,
      sunMoonColor: '#FFF8A0', sunMoonGlow: '#FFE866',
      sunY: 28,
      period: 'morning',
      birdColor: '#5A4A3A', birdOpacity: 0.8,
    }
  }
  if (hour >= 11 && hour < 16) {
    return {
      bg1: '#68B8E0', bg2: '#88CCE8', bg3: '#A8DCF2',
      seaTop: '#2C7A72', seaBottom: '#1A5A55',
      seaFoam: '#60B8B0',
      cloudColor: '#FFFFFF', cloudShadow: '#D0E0EA',
      starOpacity: 0,
      sunMoonColor: '#FFFFCC', sunMoonGlow: '#FFEE88',
      sunY: 12,
      period: 'midday',
      birdColor: '#5A4A3A', birdOpacity: 0.7,
    }
  }
  if (hour >= 16 && hour < 18) {
    return {
      bg1: '#D4956A', bg2: '#E8AA78', bg3: '#F0C098',
      seaTop: '#3A7A70', seaBottom: '#2A5A55',
      seaFoam: '#68A8A0',
      cloudColor: '#F0D0A8', cloudShadow: '#C8A078',
      starOpacity: 0,
      sunMoonColor: '#F5A040', sunMoonGlow: '#E87830',
      sunY: 60,
      period: 'golden',
      birdColor: '#6A4A2A', birdOpacity: 0.9,
    }
  }
  return {
    bg1: '#4A3050', bg2: '#8A5060', bg3: '#C87060',
    seaTop: '#2A4A5A', seaBottom: '#1A3040',
    seaFoam: '#4A6A7A',
    cloudColor: '#9A6060', cloudShadow: '#6A3A40',
    starOpacity: 0.3,
    sunMoonColor: '#E07040', sunMoonGlow: '#C04030',
    sunY: 78,
    period: 'sunset',
    birdColor: '#4A2A2A', birdOpacity: 0.7,
  }
}

export function useSkyTheme() {
  const [theme, setTheme] = useState<SkyTheme>(() => getSkyTheme(new Date().getHours()))
  useEffect(() => {
    const update = () => setTheme(getSkyTheme(new Date().getHours()))
    const id = setInterval(update, 60000)
    return () => clearInterval(id)
  }, [])
  return theme
}

/* ── Paper Stars ── */
function PaperStars({ opacity }: { opacity: number }) {
  if (opacity <= 0) return null
  const stars = [
    { x: 5, y: 8, size: 4, delay: 0 },
    { x: 18, y: 15, size: 3, delay: 0.8 },
    { x: 32, y: 6, size: 5, delay: 1.6 },
    { x: 45, y: 22, size: 4, delay: 0.4 },
    { x: 58, y: 10, size: 5, delay: 1.2 },
    { x: 72, y: 18, size: 3, delay: 2.0 },
    { x: 84, y: 8, size: 5, delay: 0.6 },
    { x: 94, y: 16, size: 4, delay: 1.4 },
    { x: 26, y: 24, size: 3, delay: 1.8 },
    { x: 65, y: 5, size: 4, delay: 0.2 },
    { x: 88, y: 25, size: 3, delay: 1.0 },
  ]
  return (
    <div style={{ position: 'absolute', inset: 0, opacity, transition: 'opacity 5s', pointerEvents: 'none' }}>
      {stars.map((s, i) => (
        <svg
          key={i}
          style={{
            position: 'absolute',
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animation: `star-twinkle ${2.5 + (i % 3)}s steps(4, end) infinite`,
            animationDelay: `${s.delay}s`,
          }}
          viewBox="0 0 10 10"
        >
          <polygon
            points="5,0 6.2,3.5 10,3.5 7,5.8 8.2,10 5,7.5 1.8,10 3,5.8 0,3.5 3.8,3.5"
            fill="#FFF5E4"
          />
        </svg>
      ))}
    </div>
  )
}

/* ── Glowing Paper Moon ── */
function PaperCelestial({ theme }: { theme: SkyTheme }) {
  const isMoon = theme.period === 'night'
  const size = isMoon ? 115 : 56
  return (
    <div style={{
      position: 'absolute',
      left: isMoon ? '9%' : 'auto',
      right: isMoon ? 'auto' : '22%',
      top: isMoon ? '7%' : `${theme.sunY}%`,
      width: `${size}px`,
      height: `${size}px`,
      transition: 'top 60s ease, background 60s ease',
      pointerEvents: 'none',
    }}>
      {/* Outer Soft Light Aura Rings */}
      {isMoon && (
        <>
          <div style={{
            position: 'absolute',
            inset: '-32px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255, 247, 230, 0.16) 0%, rgba(255, 247, 230, 0.04) 50%, transparent 75%)',
            pointerEvents: 'none',
          }} />
          <div style={{
            position: 'absolute',
            inset: '-16px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255, 247, 230, 0.28) 0%, rgba(255, 247, 230, 0.08) 60%, transparent 80%)',
            pointerEvents: 'none',
          }} />
        </>
      )}

      {/* Layered Papercut Moon Body */}
      <svg viewBox="0 0 80 80" width="100%" height="100%" style={{ filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.35))' }}>
        {isMoon ? (
          <>
            {/* Main Moon Disc */}
            <circle cx="40" cy="40" r="36" fill="#FDF8EC" />
            <circle cx="40" cy="40" r="33" fill="#F5EBD6" />
            
            {/* Crater Cutouts */}
            <circle cx="28" cy="30" r="7" fill="#E8D9BD" opacity="0.6" />
            <circle cx="28" cy="30" r="5" fill="#DFCDB0" opacity="0.7" />
            
            <circle cx="48" cy="24" r="5" fill="#E8D9BD" opacity="0.5" />
            <circle cx="48" cy="24" r="3.5" fill="#DFCDB0" opacity="0.6" />
            
            <circle cx="52" cy="48" r="8" fill="#E8D9BD" opacity="0.5" />
            <circle cx="52" cy="48" r="6" fill="#DFCDB0" opacity="0.6" />

            <circle cx="30" cy="56" r="4" fill="#E8D9BD" opacity="0.4" />

            {/* Inner Crescent Shadow */}
            <path d="M 40 4 Q 70 20 64 56 Q 76 34 40 4 Z" fill="#E0CEAF" opacity="0.3" />
          </>
        ) : (
          <>
            <circle cx="40" cy="40" r="26" fill={theme.sunMoonColor} />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
              <line
                key={angle}
                x1="40"
                y1="40"
                x2={40 + Math.cos(angle * Math.PI / 180) * 36}
                y2={40 + Math.sin(angle * Math.PI / 180) * 36}
                stroke={theme.sunMoonColor}
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.6"
              />
            ))}
          </>
        )}
      </svg>
    </div>
  )
}

/* ── Paper Clouds ── */
function PaperClouds({ color, shadow }: { color: string; shadow: string }) {
  const clouds = [
    { top: '10%', duration: 60, delay: 0, scale: 1 },
    { top: '22%', duration: 75, delay: -25, scale: 0.75 },
    { top: '6%', duration: 85, delay: -45, scale: 0.85 },
  ]
  return (
    <>
      {clouds.map((cloud, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: cloud.top,
            left: 0,
            animation: `cloud-drift ${cloud.duration}s steps(30, end) infinite`,
            animationDelay: `${cloud.delay}s`,
            pointerEvents: 'none',
            transform: `scale(${cloud.scale})`,
            filter: `drop-shadow(2px 3px 0px ${shadow})`,
            opacity: 0.85,
          }}
        >
          <svg width="140" height="55" viewBox="0 0 140 55">
            <path
              d="M 12 40 Q 12 28 28 25 Q 32 12 50 14 Q 62 3 80 12 Q 92 6 104 18 Q 120 14 126 30 Q 132 40 120 44 L 18 44 Q 6 44 12 40 Z"
              fill={color}
            />
          </svg>
        </div>
      ))}
    </>
  )
}

/* ── Distant Mountain Range & Dual Lighthouses (Horizon Scenery) ── */
function HorizonScenery() {
  return (
    <div style={{
      position: 'absolute',
      bottom: '24%',
      left: 0,
      right: 0,
      height: '20%',
      pointerEvents: 'none',
      zIndex: 1,
    }}>
      <svg width="100%" height="100%" viewBox="0 0 1200 120" preserveAspectRatio="none">
        {/* Layer 1: Far Distant Mountain Silhouettes */}
        <path
          d="M 0 120 L 0 65 Q 80 35 160 60 Q 260 25 380 55 Q 500 18 640 50 Q 780 25 900 60 Q 1040 20 1140 38 L 1200 55 L 1200 120 Z"
          fill="#0E1927"
          opacity="0.9"
        />
        
        {/* Layer 2: Closer Midground Mountains */}
        <path
          d="M 0 120 L 0 80 Q 100 55 200 78 Q 320 45 450 72 Q 580 35 740 76 Q 880 50 1020 72 Q 1120 55 1200 75 L 1200 120 Z"
          fill="#142437"
        />

        {/* Far Left Shoreline Cliff with 2 Lighthouses */}
        <g id="lighthouses">
          {/* Distant Shoreline Cliff */}
          <path d="M 0 95 Q 50 82 110 90 L 160 94 L 0 115 Z" fill="#0C1622" />
          
          {/* Lighthouse 1 (Taller, Far Left) */}
          <g transform="translate(42, 58)">
            <polygon points="4,28 6,0 12,0 14,28" fill="#1C2E42" stroke="#0C1622" strokeWidth="0.8" />
            <rect x="5" y="-5" width="8" height="5" rx="1" fill="#FFF7D6" />
            <polygon points="4,-5 9,-10 14,-5" fill="#0C1622" />
            {/* Soft Light Beam Cone */}
            <path d="M 9 -2 L -180 -25 L -180 10 Z" fill="url(#lighthouseBeamGlow)" opacity="0.6" />
          </g>

          {/* Lighthouse 2 (Shorter, Mid Left) */}
          <g transform="translate(185, 65)">
            <polygon points="3,22 5,0 10,0 12,22" fill="#1C2E42" stroke="#0C1622" strokeWidth="0.8" />
            <rect x="4" y="-4" width="7" height="4" rx="1" fill="#FFF7D6" />
            <polygon points="3,-4 7.5,-8 12,-4" fill="#0C1622" />
            {/* Soft Light Beam Cone */}
            <path d="M 7.5 -2 L -140 -20 L -140 8 Z" fill="url(#lighthouseBeamGlow)" opacity="0.4" />
          </g>
        </g>

        {/* Gradient Defs */}
        <defs>
          <linearGradient id="lighthouseBeamGlow" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0.85" />
            <stop offset="60%" stopColor="#FFE89C" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#FFE89C" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}

export default function SkyLayer({ theme }: { theme: SkyTheme }) {
  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      zIndex: 0,
      background: `linear-gradient(180deg, ${theme.bg1} 0%, ${theme.bg2} 55%, ${theme.bg3} 100%)`,
      transition: 'background 10s ease',
    }}>
      <PaperStars opacity={theme.starOpacity} />
      <PaperCelestial theme={theme} />
      <PaperClouds color={theme.cloudColor} shadow={theme.cloudShadow} />
      <HorizonScenery />
    </div>
  )
}


