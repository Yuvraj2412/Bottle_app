'use client'

import type { SceneState } from './FishermanLayer'
import type { SkyTheme } from './SkySystem'

type SeaLayerProps = {
  state: SceneState
  onClickSea: () => void
  theme: SkyTheme
}

function PaperWave({ color, yOffset, speed, delay, opacity }: {
  color: string; yOffset: number; speed: number; delay: number; opacity: number
}) {
  return (
    <div style={{
      position: 'absolute',
      top: `${yOffset}px`,
      left: 0,
      width: '200%',
      height: '30px',
      animation: `wave-drift ${speed}s steps(12, end) infinite`,
      animationDelay: `${delay}s`,
      opacity,
      filter: 'drop-shadow(0 2px 1px rgba(0,0,0,0.12))',
    }}>
      <svg width="100%" height="30" viewBox="0 0 1200 30" preserveAspectRatio="none">
        <path
          d={`M 0 15 Q 30 5 60 15 T 120 15 T 180 15 T 240 15 T 300 15 T 360 15 T 420 15 T 480 15 T 540 15 T 600 15 T 660 15 T 720 15 T 780 15 T 840 15 T 900 15 T 960 15 T 1020 15 T 1080 15 T 1140 15 T 1200 15 V 30 H 0 Z`}
          fill={color}
        />
      </svg>
    </div>
  )
}

/* ── Interactive Floating Bottle with Concentric Water Ripples ── */
function FloatingBottle({ left, top, delay, duration, isHooked, onClick }: {
  left: string; top: string; delay: number; duration: number; isHooked?: boolean; onClick?: () => void
}) {
  return (
    <div
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation()
          onClick()
        }
      }}
      style={{
        position: 'absolute',
        left,
        top,
        zIndex: 5,
        cursor: 'pointer',
        animation: `bottle-float ${duration}s steps(10, end) infinite`,
        animationDelay: `${delay}s`,
        filter: isHooked ? 'drop-shadow(0 0 12px rgba(123, 200, 192, 0.95)) drop-shadow(0 4px 8px rgba(0,0,0,0.4))' : 'drop-shadow(2px 3px 4px rgba(0,0,0,0.35))',
        transition: 'transform 0.2s ease, filter 0.2s ease',
      }}
      className="bottle-hover-target"
    >
      {/* Concentric Expanding Water Ripples */}
      <div style={{
        position: 'absolute',
        bottom: '-2px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '60px',
        height: '20px',
        pointerEvents: 'none',
      }}>
        <svg width="60" height="20" viewBox="0 0 60 20" style={{ overflow: 'visible' }}>
          <ellipse
            cx="30"
            cy="10"
            rx="14"
            ry="5"
            fill="none"
            stroke="rgba(168, 240, 230, 0.65)"
            strokeWidth="1.2"
            style={{ animation: 'star-twinkle 2.2s ease-in-out infinite' }}
          />
          <ellipse
            cx="30"
            cy="10"
            rx="22"
            ry="8"
            fill="none"
            stroke="rgba(168, 240, 230, 0.4)"
            strokeWidth="1"
            style={{ animation: 'star-twinkle 2.2s ease-in-out infinite', animationDelay: '0.7s' }}
          />
          <ellipse
            cx="30"
            cy="10"
            rx="30"
            ry="11"
            fill="none"
            stroke="rgba(168, 240, 230, 0.2)"
            strokeWidth="0.8"
            style={{ animation: 'star-twinkle 2.2s ease-in-out infinite', animationDelay: '1.4s' }}
          />
        </svg>
      </div>

      {/* Bottle SVG */}
      <svg width="24" height="40" viewBox="0 0 24 40" style={{ overflow: 'visible' }}>
        {/* Glass Bottle Body */}
        <rect x="3" y="14" width="18" height="22" rx="4.5" fill="#3D8252" opacity="0.92" />
        <rect x="4.5" y="15.5" width="15" height="19" rx="3.5" fill="#52A46B" opacity="0.88" />
        <rect x="5.5" y="17.5" width="4.5" height="15" rx="1.5" fill="#A8F0B8" opacity="0.45" />

        {/* Bottle Neck */}
        <rect x="8" y="6" width="8" height="10" rx="2" fill="#3D8252" opacity="0.92" />
        <rect x="9" y="7" width="6" height="8" rx="1" fill="#52A46B" opacity="0.88" />

        {/* Cork */}
        <rect x="8.5" y="2" width="7" height="5" rx="1.5" fill="#D4A67A" />

        {/* Rolled Paper Scroll Inside */}
        <rect x="7.5" y="18.5" width="9" height="11" rx="1.8" fill="#FDF8EC" opacity="0.95" />
        <line x1="9.5" y1="21.5" x2="14.5" y2="21.5" stroke="#C4956A" strokeWidth="0.9" />
        <line x1="9.5" y1="24.5" x2="14" y2="24.5" stroke="#C4956A" strokeWidth="0.9" />

        {/* Water Surface Cut line */}
        <path d="M 1 30 Q 12 28 23 30 L 23 38 L 1 38 Z" fill="rgba(19, 44, 62, 0.45)" />
      </svg>
    </div>
  )
}

function SailingShip({ top, size, delay, duration }: {
  top: string; size: number; delay: number; duration: number
}) {
  return (
    <div style={{
      position: 'absolute',
      left: '7.5%',
      top,
      animation: `ship-bob ${duration}s ease-in-out ${delay}s infinite`,
      pointerEvents: 'none',
      filter: 'drop-shadow(3px 6px 8px rgba(0,0,0,0.55))',
      opacity: 0.95,
      zIndex: 3,
    }}>
      <svg width={size} height={size * 0.75} viewBox="0 0 160 120">
        {/* === PIRATE GALLEON HULL & STERN === */}
        <path d="M 15 95 Q 40 112 110 112 Q 135 110 152 82 Z" fill="#100A04" />
        <path d="M 20 90 Q 45 105 105 105 Q 135 103 150 82 L 145 70 L 15 75 Z" fill="#24160C" />
        <path d="M 18 85 Q 45 98 108 98 Q 133 96 148 78" stroke="#362113" strokeWidth="1.5" fill="none" />

        {/* Stern Quarterdeck & Windows */}
        <path d="M 115 70 L 148 67 L 152 45 L 122 48 Z" fill="#331E10" />
        <rect x="128" y="54" width="4" height="6" rx="1" fill="#F5C878" opacity="0.9" />
        <rect x="135" y="53" width="4" height="6" rx="1" fill="#F5C878" opacity="0.9" />
        <rect x="142" y="52" width="4" height="6" rx="1" fill="#F5C878" opacity="0.9" />
        <circle cx="150" cy="48" r="2.5" fill="#E87830" />

        {/* Cannons */}
        {[42, 58, 74, 90, 106].map((cx) => (
          <g key={`gun1-${cx}`}>
            <rect x={cx - 2.5} y="82" width="5" height="4" rx="0.8" fill="#120A04" stroke="#4D331E" strokeWidth="0.5" />
            <rect x={cx - 1} y="83" width="2" height="4" fill="#0A0502" />
          </g>
        ))}

        {/* Masts */}
        <line x1="130" y1="25" x2="130" y2="68" stroke="#170E07" strokeWidth="3" strokeLinecap="round" />
        <line x1="80" y1="10" x2="80" y2="72" stroke="#170E07" strokeWidth="4" strokeLinecap="round" />
        <line x1="40" y1="18" x2="40" y2="74" stroke="#170E07" strokeWidth="3.5" strokeLinecap="round" />

        {/* Black Sails */}
        <path d="M 22 25 Q 40 30 58 23 Q 48 38 22 40 Z" fill="#1A1A1A" />
        <path d="M 20 42 Q 40 47 60 40 Q 50 54 22 56 Z" fill="#141414" />
        <path d="M 60 18 Q 80 23 100 16 Q 90 32 56 33 Z" fill="#202020" />
        <path d="M 56 35 Q 80 42 104 33 Q 92 50 58 52 Z" fill="#1A1A1A" />
        <path d="M 115 35 Q 130 40 145 33 Q 138 46 118 46 Z" fill="#1A1A1A" />

        {/* Jolly Roger Skull & Crossbones Emblem */}
        <g transform="translate(74, 21) scale(0.65)">
          <line x1="1" y1="1" x2="15" y2="13" stroke="#FDF8EC" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="15" y1="1" x2="1" y2="13" stroke="#FDF8EC" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="8" cy="7" r="4.5" fill="#FDF8EC" />
          <circle cx="6" cy="6.5" r="1.1" fill="#141414" />
          <circle cx="10" cy="6.5" r="1.1" fill="#141414" />
        </g>
      </svg>
    </div>
  )
}

export default function SeaLayer({ state, onClickSea, theme }: SeaLayerProps) {
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '75%',
        zIndex: 2,
        overflow: 'hidden',
        cursor: state === 'idle' ? 'pointer' : 'default',
        background: `linear-gradient(180deg, ${theme.seaTop} 0%, ${theme.seaBottom} 100%)`,
        transition: 'background 10s ease',
      }}
      onClick={state === 'idle' ? onClickSea : undefined}
    >
      {/* Water Surface Waves */}
      <PaperWave color={theme.seaFoam} yOffset={-4} speed={8} delay={0} opacity={0.7} />
      <PaperWave color={`${theme.seaFoam}`} yOffset={8} speed={12} delay={-3} opacity={0.5} />
      <PaperWave color={`${theme.seaFoam}`} yOffset={20} speed={16} delay={-7} opacity={0.3} />

      {/* Surface Light Glow Reflections */}
      {/* Moon Light Reflection on Water */}
      <div style={{
        position: 'absolute',
        top: '2%',
        left: '8%',
        width: '160px',
        height: '80%',
        background: 'linear-gradient(180deg, rgba(255, 247, 230, 0.12) 0%, rgba(255, 247, 230, 0.03) 60%, transparent 100%)',
        pointerEvents: 'none',
        transform: 'perspective(300px) rotateX(40deg)',
      }} />

      {/* Campfire Reflection Glow on Water (Right side) */}
      <div style={{
        position: 'absolute',
        bottom: '0',
        right: '15%',
        width: '280px',
        height: '45%',
        background: 'radial-gradient(ellipse at bottom, rgba(245, 158, 11, 0.22) 0%, rgba(232, 120, 48, 0.08) 50%, transparent 80%)',
        pointerEvents: 'none',
      }} />

      {/* Pirate Ship Drifting on Mid-Left Horizon */}
      <SailingShip top="4%" size={135} delay={0} duration={4} />

      {/* Floating Bottles in Water */}
      <FloatingBottle left="18.5%" top="61%" delay={0} duration={3.5} onClick={onClickSea} />
      <FloatingBottle left="13.5%" top="74%" delay={-1.2} duration={4} onClick={onClickSea} />
      <FloatingBottle left="33.5%" top="78%" delay={-2.5} duration={3.8} onClick={onClickSea} />
      <FloatingBottle left="47.2%" top="52%" delay={-0.8} duration={4.2} isHooked onClick={onClickSea} />

      {/* Interactive Water Prompt: "Tap the sea to fish" with curved arrow pointing to hooked bottle */}
      {state === 'idle' && (
        <div style={{
          position: 'absolute',
          top: '44%',
          left: '32%',
          transform: 'translate(-50%, -100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          pointerEvents: 'none',
          zIndex: 10,
        }}>
          <div style={{
            padding: '9px 20px',
            background: 'rgba(253, 248, 240, 0.96)',
            border: '2px solid rgba(196, 166, 122, 0.8)',
            borderRadius: '24px',
            color: '#3A2A1A',
            fontSize: '0.88rem',
            fontFamily: '"Fredoka", sans-serif',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            boxShadow: '0 3px 0 rgba(196, 166, 122, 0.5), 0 6px 16px rgba(10, 23, 36, 0.25)',
            animation: 'gentle-bob 2.5s steps(8, end) infinite',
          }}>
            🌊 Tap the sea to fish
          </div>
          {/* Curved Arrow Pointer */}
          <svg width="56" height="36" viewBox="0 0 56 36" style={{ marginTop: '2px', marginLeft: '60px' }}>
            <path
              d="M 6 2 Q 28 8 46 28"
              fill="none"
              stroke="#FDF8F0"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <polygon points="46,28 38,23 48,20" fill="#FDF8F0" />
          </svg>
        </div>
      )}
    </div>
  )
}

