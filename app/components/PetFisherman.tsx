'use client'

import { useEffect, useState, useRef } from 'react'
import { usePathname } from 'next/navigation'

type Expression = 'idle' | 'blink' | 'smile' | 'surprised'

export default function PetFisherman() {
  const pathname = usePathname()
  const containerRef = useRef<HTMLDivElement>(null)
  
  const [expression, setExpression] = useState<Expression>('idle')
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 })

  // Mouse tracking
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect()
        const eyeCenterScreenX = rect.left + (rect.width * (34 / 64))
        const eyeCenterScreenY = rect.top + (rect.height * (30 / 64))
        const angle = Math.atan2(e.clientY - eyeCenterScreenY, e.clientX - eyeCenterScreenX)

        setPupilOffset({
          x: Math.cos(angle) * 1.5,
          y: Math.sin(angle) * 1.5,
        })
      }
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  // Random expressions timer
  useEffect(() => {
    const interval = setInterval(() => {
      const rand = Math.random()
      if (rand < 0.1) {
        setExpression('blink')
        setTimeout(() => setExpression('idle'), 200)
      } else if (rand < 0.2) {
        setExpression('smile')
        setTimeout(() => setExpression('idle'), 2000)
      } else if (rand < 0.3) {
        setExpression('surprised')
        setTimeout(() => setExpression('idle'), 1500)
      }
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  // Hide on the main island scene page after all hooks have run.
  if (pathname === '/') return null

  return (
    <div 
      ref={containerRef}
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        width: '128px', 
        height: '128px',
        zIndex: 100,
        pointerEvents: 'none',
        filter: 'drop-shadow(3px 4px 4px rgba(58, 42, 26, 0.25))',
      }}
    >
      <svg 
        viewBox="0 0 64 64" 
        width="100%" 
        height="100%"
      >
        {/* Hat */}
        <ellipse cx="32" cy="28" rx="8" ry="2" fill="#C4956A" />
        <path d="M 27 28 Q 27 21 32 21 Q 37 21 37 28" fill="#D4A87A" />
        <ellipse cx="32" cy="21.5" rx="5" ry="2.5" fill="#C4956A" />
        
        {/* Head */}
        <ellipse cx="32" cy="30" rx="4.5" ry="4" fill="#F0D0A8" />
        {/* Cheek blush */}
        <circle cx="29" cy="31" r="1.2" fill="#E8A888" opacity="0.4" />
        
        {/* Eye Base (White) */}
        <ellipse cx="34" cy="30" rx="2" ry="1.8" fill="#FFFFFF" />
        
        {/* Pupil */}
        {expression !== 'blink' && (
          <circle 
            cx={33.5 + pupilOffset.x} 
            cy={30 + pupilOffset.y} 
            r="1.2" 
            fill="#3A2A1A" 
          />
        )}
        {expression !== 'blink' && (
          <circle 
            cx={34 + pupilOffset.x * 0.5} 
            cy={29.5 + pupilOffset.y * 0.5} 
            r="0.4" 
            fill="#FFFFFF" 
          />
        )}
        {expression === 'blink' && (
          <line x1="32" y1="30.5" x2="36" y2="30.5" stroke="#3A2A1A" strokeWidth="0.8" strokeLinecap="round" />
        )}

        {/* Mouth expressions */}
        {expression === 'smile' && (
          <path d="M 33 33 Q 34.5 34.5 36 33" fill="none" stroke="#3A2A1A" strokeWidth="0.7" strokeLinecap="round" />
        )}
        {expression === 'surprised' && (
          <ellipse cx="34.5" cy="33.5" rx="1" ry="1.2" fill="#3A2A1A" />
        )}

        {/* Body / shirt */}
        <path d="M 27 34 Q 27 32 32 32 Q 37 32 37 34 L 38 42 L 26 42 Z" fill="#C4654A" />
        
        {/* Arms */}
        <path d="M 29 36 Q 32 38 35 36" fill="none" stroke="#C4654A" strokeWidth="2.5" strokeLinecap="round" />

        {/* Barrel / base he sits in */}
        <path d="M 22 44 L 24 42 L 40 42 L 42 44 L 42 60 Q 42 62 40 62 L 24 62 Q 22 62 22 60 Z" fill="#A67B52" />
        {/* Barrel bands */}
        <line x1="22" y1="48" x2="42" y2="48" stroke="#7A5A3A" strokeWidth="1.5" />
        <line x1="22" y1="56" x2="42" y2="56" stroke="#7A5A3A" strokeWidth="1.5" />
        {/* Barrel planks */}
        <line x1="28" y1="42" x2="28" y2="62" stroke="#8A6A42" strokeWidth="0.5" opacity="0.3" />
        <line x1="36" y1="42" x2="36" y2="62" stroke="#8A6A42" strokeWidth="0.5" opacity="0.3" />
      </svg>
    </div>
  )
}
