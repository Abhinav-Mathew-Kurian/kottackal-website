import { useEffect, useRef } from 'react'

/*
  VeriCura AI 3D clinical double-helix & verification graph canvas:
  True 3D-projected rotating helix with depth sorting, glowing base-pair rungs,
  orbiting clinical ontology nodes, and a periodic emerald verification scan wave.
*/
export default function DnaHelix({ color = '#ff6b5e', className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0

    const satNodes = Array.from({ length: 10 }, (_, i) => ({
      angle: (i / 10) * Math.PI * 2,
      yNorm: 0.14 + ((i * 37) % 72) / 100,
      rad: 0.28 + (i % 3) * 0.09,
      speed: (i % 2 ? 1 : -1) * (0.25 + (i % 4) * 0.06),
    }))

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = rect.width; H = rect.height
      if (!W || !H) return
      canvas.width = W * dpr; canvas.height = H * dpr
      canvas.style.width = `${W}px`; canvas.style.height = `${H}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (reduce) draw(1.4)
    }

    const draw = (t) => {
      if (!W || !H) return
      ctx.clearRect(0, 0, W, H)

      const cx = W * 0.54
      const amp = Math.min(W * 0.28, 108)
      const topPad = H * 0.08
      const span = H * 0.84
      const steps = 28
      const scanY = topPad + ((t * 0.22) % 1) * span

      // Ambient core aura
      const aura = ctx.createRadialGradient(cx, H * 0.5, 10, cx, H * 0.5, Math.max(W, H) * 0.48)
      aura.addColorStop(0, 'rgba(255, 107, 94, 0.16)')
      aura.addColorStop(1, 'rgba(255, 107, 94, 0)')
      ctx.fillStyle = aura
      ctx.fillRect(0, 0, W, H)

      // Orbiting ontology satellites
      const sats = satNodes.map((s) => {
        const a = s.angle + t * s.speed
        const r = Math.min(W, H) * s.rad
        const z = Math.cos(a)
        return {
          x: cx + Math.sin(a) * r * 1.15,
          y: topPad + s.yNorm * span + z * 14,
          z,
        }
      })

      // Connect satellites lightly
      for (let i = 0; i < sats.length; i++) {
        const a = sats[i], b = sats[(i + 2) % sats.length]
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y)
        ctx.strokeStyle = color; ctx.globalAlpha = 0.12; ctx.lineWidth = 1; ctx.stroke()
      }
      ctx.globalAlpha = 1

      // Build 3D helix points
      const ptsA = [], ptsB = [], rungs = []
      for (let i = 0; i < steps; i++) {
        const u = i / (steps - 1)
        const y = topPad + u * span
        const theta = u * Math.PI * 3.1 + t * 1.15
        const x1 = Math.sin(theta) * amp
        const z1 = Math.cos(theta)
        const x2 = Math.sin(theta + Math.PI) * amp
        const z2 = Math.cos(theta + Math.PI)
        const p1 = { x: cx + x1 * (1 + z1 * 0.12), y, z: z1, u }
        const p2 = { x: cx + x2 * (1 + z2 * 0.12), y, z: z2, u }
        ptsA.push(p1); ptsB.push(p2)
        if (i % 2 === 0) rungs.push({ a: p1, b: p2, z: (z1 + z2) * 0.5, y })
      }

      // Draw rungs sorted back-to-front
      rungs.sort((r1, r2) => r1.z - r2.z)
      for (const r of rungs) {
        const scanDist = Math.abs(r.y - scanY)
        const lit = Math.max(0, 1 - scanDist / 52)
        ctx.beginPath(); ctx.moveTo(r.a.x, r.a.y); ctx.lineTo(r.b.x, r.b.y)
        ctx.strokeStyle = lit > 0.25 ? '#ff7070' : color
        ctx.globalAlpha = 0.18 + lit * 0.65
        ctx.lineWidth = 1.2 + lit * 1.4
        ctx.stroke()

        if (lit > 0.2) {
          const midX = (r.a.x + r.b.x) * 0.5, midY = (r.a.y + r.b.y) * 0.5
          ctx.beginPath(); ctx.arc(midX, midY, 2 + lit * 2, 0, Math.PI * 2)
          ctx.fillStyle = '#f5f5f4'; ctx.globalAlpha = lit * 0.9; ctx.fill()
        }
      }
      ctx.globalAlpha = 1

      // Draw continuous strand curves
      const drawStrand = (pts, accent) => {
        for (let i = 0; i < pts.length - 1; i++) {
          const p = pts[i], n = pts[i + 1]
          const depth = (p.z + n.z) * 0.5 // -1..1
          const alpha = 0.25 + ((depth + 1) * 0.5) * 0.72
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(n.x, n.y)
          ctx.strokeStyle = accent
          ctx.globalAlpha = alpha
          ctx.lineWidth = 1.5 + ((depth + 1) * 0.5) * 2
          ctx.stroke()
        }
        ctx.globalAlpha = 1
      }
      drawStrand(ptsA, color)
      drawStrand(ptsB, '#ff6969')

      // Draw depth-sorted nodes (helix + satellites)
      const allNodes = [
        ...ptsA.filter((_, i) => i % 2 === 0).map((p) => ({ ...p, r: 3.4, c: color })),
        ...ptsB.filter((_, i) => i % 2 === 0).map((p) => ({ ...p, r: 3.4, c: '#ff7070' })),
        ...sats.map((s) => ({ ...s, r: 2.6, c: '#deddd9', sat: true })),
      ].sort((a, b) => a.z - b.z)

      for (const nd of allNodes) {
        const d = (nd.z + 1) * 0.5
        const scanDist = Math.abs(nd.y - scanY)
        const lit = Math.max(0, 1 - scanDist / 48)
        const rad = (nd.r * (0.65 + d * 0.65)) + lit * 1.4

        ctx.globalAlpha = 0.35 + d * 0.65
        ctx.fillStyle = lit > 0.45 ? '#ffffff' : nd.c
        ctx.shadowColor = nd.c
        ctx.shadowBlur = d > 0.5 || lit > 0.3 ? 12 : 4
        ctx.beginPath(); ctx.arc(nd.x, nd.y, rad, 0, Math.PI * 2); ctx.fill()
        ctx.shadowBlur = 0

        if (lit > 0.55 && !nd.sat) {
          ctx.beginPath(); ctx.arc(nd.x, nd.y, rad + 5 * (1 - lit) + 3, 0, Math.PI * 2)
          ctx.strokeStyle = '#dcdbd7'; ctx.globalAlpha = lit * 0.7; ctx.lineWidth = 1.2; ctx.stroke()
        }
      }
      ctx.globalAlpha = 1

      // Horizontal verification scan beam
      const beam = ctx.createLinearGradient(cx - amp * 1.3, scanY, cx + amp * 1.3, scanY)
      beam.addColorStop(0, 'rgba(255, 107, 94, 0)')
      beam.addColorStop(0.5, 'rgba(215, 214, 210, 0.45)')
      beam.addColorStop(1, 'rgba(255, 107, 94, 0)')
      ctx.strokeStyle = beam; ctx.lineWidth = 1.5
      ctx.beginPath(); ctx.moveTo(cx - amp * 1.3, scanY); ctx.lineTo(cx + amp * 1.3, scanY); ctx.stroke()
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas.parentElement)
    if (reduce) return () => ro.disconnect()

    let raf = 0, last = 0, time = 0, visible = false
    const frame = (now) => {
      raf = 0
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
      last = now; time += dt
      draw(time)
      if (visible && !document.hidden) raf = requestAnimationFrame(frame)
      else last = 0
    }
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame) })
    io.observe(canvas)
    const onVis = () => { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(frame) }
    document.addEventListener('visibilitychange', onVis)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis) }
  }, [color])

  return <canvas ref={ref} className={`dna-helix ${className}`} aria-hidden="true" />
}
