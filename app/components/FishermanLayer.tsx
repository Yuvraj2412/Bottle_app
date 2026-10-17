'use client'

export type SceneState = 'idle' | 'picking-region' | 'casting' | 'waiting' | 'reeling' | 'caught' | 'composing' | 'throwing' | 'thrown'

type FishermanLayerProps = {
  state: SceneState
  onClickFisherman: () => void
}

export default function FishermanLayer({ state, onClickFisherman }: FishermanLayerProps) {
  const isIdle = state === 'idle' || state === 'picking-region'
  const isCasting = state === 'casting'
  const isWaiting = state === 'waiting'
  const isReeling = state === 'reeling' || state === 'caught'
  const isComposing = state === 'composing'
  const isThrowing = state === 'throwing' || state === 'thrown'

  return (
    <div 
      style={{
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: '100vw',
        height: '100dvh',
        zIndex: 4,
        cursor: isIdle ? 'pointer' : 'default',
        pointerEvents: 'none',
      }}
    >
      <svg 
        viewBox="0 0 200 100" 
        width="100%" 
        height="100%"
        preserveAspectRatio="xMaxYMax slice"
        style={{ pointerEvents: 'none' }}
      >
        <g style={{ pointerEvents: 'auto', cursor: isIdle ? 'pointer' : 'default' }} onClick={isIdle ? onClickFisherman : undefined}>
          
          {/* === SHORELINE & LANDMASS === */}
          {/* Water Shadow under Shore */}
          <path d="M 60 100 Q 88 70 128 50 T 200 32 L 200 100 Z" fill="rgba(10,18,28,0.55)" />
          {/* Sand & Soil Layers */}
          <path d="M 72 100 Q 94 72 134 52 T 200 35 L 200 100 Z" fill="#3A281B" />
          <path d="M 80 100 Q 100 74 140 55 T 200 40 L 200 100 Z" fill="#593F2B" />
          <path d="M 88 100 Q 108 76 146 58 T 200 44 L 200 100 Z" fill="#805B3D" />
          <path d="M 96 100 Q 116 80 152 62 T 200 48 L 200 100 Z" fill="#B88A5E" />
          <path d="M 104 100 Q 122 84 156 64 T 200 52 L 200 100 Z" fill="#D9A979" />

          {/* === LUSH GREEN GRASS HILL (Lower Right) === */}
          <path d="M 125 100 Q 142 72 175 58 T 200 44 L 200 100 Z" fill="#1C3D28" />
          <path d="M 134 100 Q 150 74 180 62 T 200 48 L 200 100 Z" fill="#285435" />
          <path d="M 144 100 Q 158 76 186 64 T 200 52 L 200 100 Z" fill="#3D7349" />
          <ellipse cx="174" cy="72" rx="24" ry="12" fill="#52945D" transform="rotate(-15 174 72)" />
          <ellipse cx="158" cy="86" rx="18" ry="9" fill="#3D7349" transform="rotate(-20 158 86)" />

          {/* Smooth Pebbles on Path */}
          <circle cx="114" cy="94" r="1.8" fill="#805B3D" />
          <circle cx="120" cy="96" r="1.2" fill="#593F2B" />
          <circle cx="134" cy="85" r="1.5" fill="#805B3D" />
          <circle cx="140" cy="88" r="1.0" fill="#D9A979" />

          {/* === PINE TREES (Top Right Edge) === */}
          <g transform="translate(192, 38) scale(0.85)">
            <path d="M -1.5 0 L 1.5 0 L 1 -24 L -1 -24 Z" fill="#2B1A0E" />
            <polygon points="-16,-10 16,-10 0,-30" fill="#15331E" />
            <polygon points="-13,-18 13,-18 0,-36" fill="#214A2D" />
            <polygon points="-10,-26 10,-26 0,-42" fill="#326941" />
          </g>
          <g transform="translate(182, 44) scale(0.7)">
            <path d="M -1.5 0 L 1.5 0 L 1 -20 L -1 -20 Z" fill="#2B1A0E" />
            <polygon points="-14,-8 14,-8 0,-26" fill="#15331E" />
            <polygon points="-11,-15 11,-15 0,-32" fill="#214A2D" />
            <polygon points="-8,-22 8,-22 0,-38" fill="#326941" />
          </g>

          {/* === WOODEN DIRECTIONAL SIGNPOST (4 Stacked Arrows) === */}
          <g transform="translate(186, 54) scale(0.65)" filter="drop-shadow(1px 2px 3px rgba(0,0,0,0.35))">
            {/* Wooden Post */}
            <rect x="-2" y="-6" width="4" height="34" fill="#3A2414" rx="1" />
            
            {/* Arrow Plank 1: Good */}
            <path d="M -14 -6 L 10 -6 L 16 -2 L 10 2 L -14 2 Z" fill="#C4956A" stroke="#2B1A0E" strokeWidth="0.8" />
            <text x="-2" y="-1" fill="#2B1A0E" fontSize="4.2" fontFamily="Fredoka, sans-serif" fontWeight="700" textAnchor="middle">Good</text>

            {/* Arrow Plank 2: Stories */}
            <path d="M -16 2 L 8 2 L 14 6 L 8 10 L -16 10 Z" fill="#B88556" stroke="#2B1A0E" strokeWidth="0.8" />
            <text x="-4" y="7" fill="#2B1A0E" fontSize="4" fontFamily="Fredoka, sans-serif" fontWeight="700" textAnchor="middle">Stories</text>

            {/* Arrow Plank 3: Travel */}
            <path d="M -14 10 L 10 10 L 16 14 L 10 18 L -14 18 Z" fill="#A87748" stroke="#2B1A0E" strokeWidth="0.8" />
            <text x="-2" y="15" fill="#2B1A0E" fontSize="4" fontFamily="Fredoka, sans-serif" fontWeight="700" textAnchor="middle">Travel</text>

            {/* Arrow Plank 4: Far */}
            <path d="M -12 18 L 12 18 L 18 22 L 12 26 L -12 26 Z" fill="#96673A" stroke="#2B1A0E" strokeWidth="0.8" />
            <text x="0" y="23" fill="#2B1A0E" fontSize="4" fontFamily="Fredoka, sans-serif" fontWeight="700" textAnchor="middle">Far</text>
          </g>

          {/* === TENT & CAMPFIRE (On Green Grass Hill) === */}
          {/* Campfire Warm Orange Glow on Ground */}
          <ellipse cx="160" cy="86" rx="20" ry="10" fill="url(#campfireGlow)" opacity="0.75" />

          {/* Canvas Tent */}
          <g transform="translate(180, 78) scale(0.92)" filter="drop-shadow(2px 3px 4px rgba(0,0,0,0.35))">
            {/* Outer Tent Triangle */}
            <polygon points="-12,12 0,-8 12,12" fill="#FAF5E8" stroke="#D9C9B0" strokeWidth="0.8" />
            <polygon points="0,-8 18,-12 22,4 12,12" fill="#ECE0C8" stroke="#D9C9B0" strokeWidth="0.8" />
            
            {/* Interior Entrance Glow */}
            <polygon points="0,-3 -4.5,12 4.5,12" fill="#E87830" opacity="0.9" />
            <polygon points="0,-1 -3,12 3,12" fill="#F5C878" />
            <ellipse cx="0" cy="10" rx="4" ry="2" fill="#FFF5D6" />

            {/* Tent Ropes & Pegs */}
            <line x1="-12" y1="12" x2="-15" y2="14" stroke="#8C6B4F" strokeWidth="0.8" />
            <line x1="12" y1="12" x2="14" y2="14" stroke="#8C6B4F" strokeWidth="0.8" />
          </g>

          {/* Campfire */}
          <g transform="translate(160, 85) scale(0.85)" filter="drop-shadow(1px 2px 2px rgba(0,0,0,0.4))">
            {/* Log Base */}
            <line x1="-5" y1="3" x2="5" y2="-1" stroke="#331E10" strokeWidth="2" strokeLinecap="round" />
            <line x1="5" y1="3" x2="-5" y2="-1" stroke="#422917" strokeWidth="2" strokeLinecap="round" />
            {/* Stones Circle */}
            <circle cx="-6" cy="3" r="1.6" fill="#6E6E6E" />
            <circle cx="6" cy="3" r="1.6" fill="#545454" />
            <circle cx="0" cy="4.5" r="1.6" fill="#616161" />
            <circle cx="-3" cy="5" r="1.4" fill="#4D4D4D" />
            <circle cx="3" cy="5" r="1.4" fill="#585858" />
            
            {/* Animated Flames */}
            <path d="M 0 1 Q -3 -3 0 -8 Q 3 -3 0 1 Z" fill="#F5C878" style={{ animation: 'star-twinkle 1.2s ease-in-out infinite' }} />
            <path d="M 0 1 Q -2 -2 0 -5 Q 2 -2 0 1 Z" fill="#E87830" />
            <circle cx="0" cy="0" r="1.5" fill="#FFF5D6" />
          </g>

          {/* === FLAT WOODEN PIER / DOCK STRUCTURE (Matching Reference Image) === */}
          <g transform="translate(110, 60)" filter="drop-shadow(2px 4px 6px rgba(0,0,0,0.4))">
            {/* Vertical Wood Support Posts in Water */}
            <rect x="0" y="2" width="3.5" height="18" fill="#1F130B" rx="0.5" />
            <rect x="14" y="4" width="3.5" height="16" fill="#1F130B" rx="0.5" />
            <rect x="28" y="6" width="3.5" height="14" fill="#2B1A0E" rx="0.5" />
            <rect x="42" y="8" width="3.5" height="12" fill="#2B1A0E" rx="0.5" />

            {/* Heavy Horizontal Support Beam */}
            <rect x="-2" y="1" width="48" height="3" fill="#3D2615" rx="0.8" />

            {/* Flat Wooden Deck Planks */}
            <rect x="-4" y="-2" width="52" height="3.5" rx="1" fill="#6E4C30" stroke="#2B1A0E" strokeWidth="0.6" />
            <rect x="-5" y="-5.5" width="54" height="3.5" rx="1" fill="#805B3D" stroke="#2B1A0E" strokeWidth="0.6" />
          </g>

          {/* === REALISTIC FISHERMAN & BACKPACK (Seated on Flat Dock Deck) === */}
          <g transform={`translate(118, 52) scale(0.26)`} filter="drop-shadow(2px 4px 6px rgba(0,0,0,0.4))">
            <g transform={`translate(${isThrowing ? 4 : 0}, 0)`}>
              
              {/* Leather Backpack Resting Beside Fisherman on Dock */}
              <g transform="translate(26, 0)" filter="drop-shadow(1px 2px 2px rgba(0,0,0,0.3))">
                <rect x="-8" y="-12" width="16" height="20" rx="4" fill="#4D331E" stroke="#301F12" strokeWidth="1" />
                <rect x="-6" y="-8" width="12" height="8" rx="2" fill="#66452B" />
                <rect x="-4" y="2" width="8" height="4" rx="1" fill="#301F12" />
                {/* Straps */}
                <path d="M -6 -12 Q -10 -4 -6 6" stroke="#301F12" strokeWidth="1.5" fill="none" />
              </g>

              {/* Legs in Blue Jeans & White Sneakers */}
              {(isIdle || isWaiting || isReeling || isComposing) && (
                <>
                  {/* Left Leg */}
                  <path d="M -6 10 L -14 24 L -6 26 L 1 12 Z" fill="#233E5C" stroke="#14263B" strokeWidth="0.8" />
                  <ellipse cx="-10" cy="26" rx="4" ry="2.2" fill="#F4F4F4" stroke="#D0D0D0" strokeWidth="0.8" />
                  {/* Right Leg */}
                  <path d="M 4 10 L -2 24 L 6 26 L 11 12 Z" fill="#233E5C" stroke="#14263B" strokeWidth="0.8" />
                  <ellipse cx="0" cy="26" rx="4" ry="2.2" fill="#F4F4F4" stroke="#D0D0D0" strokeWidth="0.8" />
                </>
              )}

              {isCasting && (
                <>
                  <path d="M -6 10 L -10 20 L -4 22 L 0 12 Z" fill="#233E5C" />
                  <ellipse cx="-7" cy="22" rx="4" ry="2" fill="#F4F4F4" />
                  <path d="M 4 10 L 0 20 L 6 22 L 10 12 Z" fill="#233E5C" />
                  <ellipse cx="3" cy="22" rx="4" ry="2" fill="#F4F4F4" />
                </>
              )}

              {/* Red/Orange Hoodie Jacket Body & Arms */}
              <path d="M -14 0 Q -16 -18 0 -22 Q 16 -18 14 0 Q 12 12 0 14 Q -12 12 -14 0 Z" fill="#C85238" stroke="#9E3B24" strokeWidth="1" />
              {/* Inner Collar & Hood Fold */}
              <path d="M -6 -20 L 0 -14 L 6 -20 Z" fill="#E8D5B8" />
              <path d="M -7 -18 Q 0 -10 7 -18" fill="none" stroke="#9E3B24" strokeWidth="1.5" />

              {/* Dark Hair & Neck */}
              <ellipse cx="0" cy="-22" rx="5" ry="4.5" fill="#1C1C1C" />
              <ellipse cx="-1" cy="-21" rx="4" ry="3.5" fill="#F0D0A8" />

              {/* Arms holding Bamboo Fishing Pole reaching out to sea */}
              {isIdle && (
                <>
                  <path d="M -12 -12 Q -25 -10 -30 2" fill="none" stroke="#F0D0A8" strokeWidth="3.8" strokeLinecap="round" />
                  <path d="M 12 -12 Q -18 -8 -26 6" fill="none" stroke="#F0D0A8" strokeWidth="3.8" strokeLinecap="round" />
                  {/* Bamboo Fishing Pole */}
                  <line x1="-25" y1="4" x2="-98" y2="-28" stroke="#6E4C30" strokeWidth="2.5" strokeLinecap="round" />
                  {/* Fishing Line hooked to bottle in lake */}
                  <path d="M -98 -28 Q -105 10 -118 32" fill="none" stroke="#E2E2E2" strokeWidth="0.8" opacity="0.85" />
                  <circle cx="-118" cy="32" r="2.5" fill="#E85238" />
                </>
              )}

              {isCasting && (
                <>
                  <path d="M -12 -12 Q 5 -25 15 -15" fill="none" stroke="#F0D0A8" strokeWidth="3.8" strokeLinecap="round" />
                  <path d="M 12 -12 Q 15 -20 22 -10" fill="none" stroke="#F0D0A8" strokeWidth="3.8" strokeLinecap="round" />
                  <line x1="15" y1="-15" x2="80" y2="-60" stroke="#6E4C30" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M 80 -60 Q -20 -80 -98 10" fill="none" stroke="#E2E2E2" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.6" />
                </>
              )}

              {isWaiting && (
                <>
                  <path d="M -12 -12 Q -22 -15 -35 -2" fill="none" stroke="#F0D0A8" strokeWidth="3.8" strokeLinecap="round" />
                  <path d="M 12 -12 Q -15 -12 -28 2" fill="none" stroke="#F0D0A8" strokeWidth="3.8" strokeLinecap="round" />
                  <line x1="-30" y1="0" x2="-90" y2="-18" stroke="#6E4C30" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="-90" y1="-18" x2="-90" y2="40" stroke="#E2E2E2" strokeWidth="0.8" opacity="0.85" />
                  <circle cx="-90" cy="40" r="2.5" fill="#E85238" />
                </>
              )}

              {isReeling && (
                <>
                  <path d="M -12 -12 Q -20 -5 -25 5" fill="none" stroke="#F0D0A8" strokeWidth="3.8" strokeLinecap="round" />
                  <path d="M 12 -12 Q -10 -5 -18 8" fill="none" stroke="#F0D0A8" strokeWidth="3.8" strokeLinecap="round" />
                  <path d="M -20 5 Q -65 -30 -78 -15" fill="none" stroke="#6E4C30" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="-78" y1="-15" x2="-78" y2="35" stroke="#E2E2E2" strokeWidth="1" opacity="0.85" />
                  <circle cx="-78" cy="35" r="5" fill="none" stroke="#7BC8C0" strokeWidth="2" opacity="0.7" />
                </>
              )}

              {isComposing && (
                <>
                  <path d="M -12 -12 Q -22 -15 -28 -2" fill="none" stroke="#F0D0A8" strokeWidth="3.8" strokeLinecap="round" />
                  <rect x="-34" y="-8" width="12" height="16" rx="1.5" fill="#FDF8F0" stroke="#C4956A" strokeWidth="0.8" />
                  <path d="M 12 -12 Q -12 -10 -18 2" fill="none" stroke="#F0D0A8" strokeWidth="3.8" strokeLinecap="round" />
                  <line x1="-18" y1="2" x2="-22" y2="0" stroke="#D4A87A" strokeWidth="2" />
                </>
              )}

              {isThrowing && (
                <>
                  <path d="M -12 -12 Q -30 -20 -45 -8" fill="none" stroke="#F0D0A8" strokeWidth="3.8" strokeLinecap="round" />
                  <g transform="translate(-50, -12) rotate(-45)">
                    <rect x="0" y="0" width="5" height="10" rx="2" fill="#6AAF6A" opacity="0.85" />
                    <rect x="1" y="-3" width="3" height="3" rx="0.8" fill="#C4956A" />
                  </g>
                  <line x1="-45" y1="-8" x2="-60" y2="-20" stroke="#E8D5B8" strokeWidth="1.2" opacity="0.5" strokeLinecap="round" />
                </>
              )}

              {/* Layered Woven Straw Hat */}
              <ellipse cx="-6" cy="-25" rx="16" ry="14" fill="#C4956A" stroke="#9E7348" strokeWidth="0.8" />
              <ellipse cx="-6" cy="-25" rx="10" ry="8" fill="#A67B52" />
              <ellipse cx="-6" cy="-25" rx="5" ry="3.5" fill="#8C6645" opacity="0.6" />

            </g>
          </g>

          {/* === FRAMING FOREGROUND LEAVES (Bottom Corners) === */}
          {/* Bottom Left Foreground Plant */}
          <g transform="translate(0, 75)" filter="drop-shadow(2px -2px 4px rgba(0,0,0,0.4))">
            <path d="M -5 30 Q 12 10 28 25 Q 15 32 -5 30 Z" fill="#0D2418" />
            <path d="M 0 30 Q 22 2 38 18 Q 20 28 0 30 Z" fill="#173B28" />
            <path d="M 5 30 Q 30 -5 48 12 Q 26 24 5 30 Z" fill="#245238" />
            <path d="M 12 30 Q 35 12 45 28 Q 28 32 12 30 Z" fill="#173B28" />
          </g>

          {/* Bottom Right Foreground Plant */}
          <g transform="translate(180, 80)" filter="drop-shadow(-2px -2px 4px rgba(0,0,0,0.4))">
            <path d="M 25 25 Q 8 8 -8 20 Q 5 28 25 25 Z" fill="#0D2418" />
            <path d="M 25 25 Q 2 0 -15 12 Q 0 24 25 25 Z" fill="#173B28" />
          </g>
        </g>

        {/* Gradients */}
        <defs>
          <radialGradient id="campfireGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.8" />
            <stop offset="60%" stopColor="#E87830" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#E87830" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

      {/* Interactive Prompt Bubble: "✏️ Tap to write" on Dock */}
      {isIdle && (
        <div style={{
          position: 'absolute',
          top: '42%',
          left: '57%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          pointerEvents: 'none',
          zIndex: 10,
        }}>
          <div style={{
            padding: '8px 18px',
            background: 'rgba(253, 248, 240, 0.96)',
            border: '2px solid rgba(196, 166, 122, 0.75)',
            borderRadius: '22px',
            color: '#3A2A1A',
            fontSize: '0.82rem',
            fontFamily: '"Fredoka", sans-serif',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            boxShadow: '0 3px 0 rgba(196, 166, 122, 0.4), 0 6px 16px rgba(10, 23, 36, 0.22)',
            animation: 'gentle-bob 2.2s steps(8, end) infinite',
          }}>
            ✏️ Tap to write
          </div>
          {/* Bubble Pointer */}
          <svg width="10" height="6" viewBox="-5 0 10 6" style={{ marginTop: '-1px' }}>
            <polygon points="0,0 -5,6 5,6" fill="rgba(196, 166, 122, 0.75)" />
          </svg>
        </div>
      )}
    </div>
  )
}
