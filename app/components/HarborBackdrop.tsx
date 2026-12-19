'use client'

import { useEffect, useRef } from 'react'
import CustomWatermark from './CustomWatermark'

export default function HarborBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let lastTs = performance.now()
    const ships = [
      { x: 0.18, y: 0.365, vx: 0.0045, scale: 0.85, phase: 0.4 },
      { x: 0.64, y: 0.382, vx: 0.0032, scale: 0.65, phase: 2.1 },
    ]
    const driftBottles = [
      { x: 0.14, y: 0.72, vx: 0.006, phase: 0.2 },
      { x: 0.62, y: 0.81, vx: 0.0048, phase: 1.9 },
    ]

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const w = window.innerWidth
      const h = window.innerHeight
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr)
        canvas.height = Math.floor(h * dpr)
      }
    }

    const render = (now: number) => {
      resize()
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000))
      lastTs = now
      const t = now / 1000
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const W = canvas.width / dpr
      const H = canvas.height / dpr

      ctx.save()
      ctx.scale(dpr, dpr)

      // Atmospheric twilight harbor sky -> open sea
      const sky = ctx.createLinearGradient(0, 0, 0, H)
      sky.addColorStop(0, '#07101A')
      sky.addColorStop(0.36, '#0E2030')
      sky.addColorStop(0.38, '#102A3A')
      sky.addColorStop(1, '#081822')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, W, H)

      const horizonY = H * 0.38

      // Quiet twinkling stars
      for (let i = 0; i < 24; i++) {
        const sx = ((Math.sin(i * 78.233) * 43758.5453) % 1)
        const sy = ((Math.sin(i * 19.19) * 19384.2) % 1)
        const px = Math.abs(sx) * W
        const py = Math.abs(sy) * (horizonY * 0.88)
        const tw = 0.25 + 0.45 * Math.sin(t * 1.8 + i * 1.7)
        ctx.fillStyle = `rgba(246, 239, 228, ${tw.toFixed(2)})`
        ctx.beginPath()
        ctx.arc(px, py, 0.9 + (i % 3) * 0.4, 0, Math.PI * 2)
        ctx.fill()
      }

      // Soft crescent moon & reflection path on sea
      const moonX = W * 0.14
      const moonY = H * 0.14
      const mg = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 68)
      mg.addColorStop(0, 'rgba(255, 244, 214, 0.3)')
      mg.addColorStop(1, 'rgba(255, 244, 214, 0)')
      ctx.fillStyle = mg
      ctx.beginPath()
      ctx.arc(moonX, moonY, 68, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = 'rgba(252, 242, 212, 0.85)'
      ctx.beginPath()
      ctx.arc(moonX, moonY, 17, 0, Math.PI * 2)
      ctx.fill()

      // Moon shimmer on moving swells
      for (let i = 0; i < 28; i++) {
        const frac = i / 28
        const ry = horizonY + 10 + Math.pow(frac, 1.35) * (H - horizonY - 20)
        const rx = moonX + Math.sin(t * 1.5 + i * 2.1) * (8 + frac * 18)
        const rw = 8 + frac * 22
        ctx.fillStyle = `rgba(248, 232, 188, ${(0.08 + 0.12 * Math.sin(t * 2 + i)).toFixed(2)})`
        ctx.beginPath()
        ctx.ellipse(rx, ry, rw, 1.2 + frac, 0, 0, Math.PI * 2)
        ctx.fill()
      }

      // Far coastal hills & faint sweeping lighthouse beam
      ctx.fillStyle = '#091521'
      ctx.beginPath()
      ctx.moveTo(0, horizonY)
      ctx.quadraticCurveTo(W * 0.08, horizonY - 34, W * 0.22, horizonY)
      ctx.closePath()
      ctx.fill()

      const lhX = W * 0.075
      const lhY = horizonY - 22
      const beamSweep = Math.sin(t * 0.45) * 0.12
      ctx.save()
      ctx.translate(lhX, lhY)
      ctx.rotate(beamSweep)
      const bg = ctx.createLinearGradient(0, 0, W * 0.22, 0)
      bg.addColorStop(0, 'rgba(255, 236, 172, 0.28)')
      bg.addColorStop(1, 'rgba(255, 236, 172, 0)')
      ctx.fillStyle = bg
      ctx.beginPath()
      ctx.moveTo(0, -1)
      ctx.lineTo(W * 0.22, -16)
      ctx.lineTo(W * 0.22, 16)
      ctx.lineTo(0, 1)
      ctx.closePath()
      ctx.fill()
      ctx.restore()

      // Horizon sailing vessels (left -> right)
      for (const s of ships) {
        s.x += s.vx * dt
        if (s.x > 1.06) s.x = -0.06
        const sx = s.x * W
        const sy = s.y * H + Math.sin(t * 1.6 + s.phase) * 1.8
        ctx.save()
        ctx.translate(sx, sy)
        ctx.scale(s.scale, s.scale)
        ctx.fillStyle = 'rgba(13, 24, 34, 0.85)'
        ctx.beginPath()
        ctx.moveTo(-16, 0)
        ctx.lineTo(18, 0)
        ctx.lineTo(12, 5)
        ctx.lineTo(-13, 5)
        ctx.closePath()
        ctx.fill()

        ctx.fillStyle = 'rgba(176, 194, 210, 0.38)'
        ctx.beginPath()
        ctx.moveTo(-4, -1)
        ctx.lineTo(-4, -22)
        ctx.quadraticCurveTo(8, -12, 11, -1)
        ctx.closePath()
        ctx.fill()

        ctx.fillStyle = 'rgba(255, 214, 132, 0.7)'
        ctx.beginPath()
        ctx.arc(-11, -2, 1.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // Gentle rolling wave crest lines
      for (let w = 0; w < 8; w++) {
        const wy = horizonY + 35 + w * ((H - horizonY) / 8)
        ctx.strokeStyle = 'rgba(155, 206, 214, 0.08)'
        ctx.lineWidth = 1.2
        ctx.beginPath()
        for (let x = 0; x <= W; x += 28) {
          const y = wy + Math.sin(x * 0.012 - t * 1.1 + w) * (3 + w * 0.5)
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }

      // Faint foreground drifting bottle silhouettes (left -> right)
      for (const b of driftBottles) {
        b.x += b.vx * dt
        if (b.x > 1.05) b.x = -0.05
        const bx = b.x * W
        const by = b.y * H + Math.sin(t * 2 + b.phase) * 3.5
        ctx.save()
        ctx.translate(bx, by)
        ctx.rotate(Math.sin(t * 1.8 + b.phase) * 0.12)
        ctx.globalAlpha = 0.42
        ctx.fillStyle = '#2B706B'
        ctx.beginPath()
        ctx.roundRect(-5, -11, 10, 16, 3)
        ctx.fill()
        ctx.fillStyle = '#C48850'
        ctx.fillRect(-2.5, -14, 5, 3)
        ctx.strokeStyle = 'rgba(200, 232, 236, 0.45)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.ellipse(0, 3, 14 + Math.sin(t * 2 + b.phase) * 3, 3.2, 0, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()
      }

      ctx.restore()
      rafId = window.requestAnimationFrame(render)
    }

    rafId = window.requestAnimationFrame(render)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
      <CustomWatermark placement="backdrop" />
    </div>
  )
}
