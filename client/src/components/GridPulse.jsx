import { useEffect, useRef } from 'react'

/*
  TRUST-Q live power-grid topology canvas:
  Meshed substations and generator buses with multi-speed directional energy packets,
  subtle concentric telemetry rings, live line-trip fault detection (crimson shockwaves +
  neighbor thermal surge), solver scan sweep, and automated corrective rerouting.
*/
function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function build(count, seed) {
  const r = rng(seed)
  const nodes = []
  while (nodes.length < count) {
    let best = null, bestD = -1
    for (let i = 0; i < 14; i++) {
      const c = { x: 0.08 + r() * 0.84, y: 0.08 + r() * 0.84 }
      let d = Infinity
      for (const n of nodes) d = Math.min(d, Math.hypot(n.x - c.x, n.y - c.y))
      if (d > bestD) { bestD = d; best = c }
    }
    nodes.push({ ...best, gen: r() < 0.24, phase: r() * Math.PI * 2 })
  }
  const pairs = []
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      pairs.push([i, j, Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y)])
    }
  }
  pairs.sort((a, b) => a[2] - b[2])
  const parent = nodes.map((_, i) => i)
  const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])))
  const edges = []
  const deg = new Array(count).fill(0)
  for (const [a, b] of pairs) {
    const ra = find(a), rb = find(b)
    if (ra !== rb) { parent[ra] = rb; edges.push({ a, b }); deg[a]++; deg[b]++ }
  }
  for (const [a, b, d] of pairs) {
    if (edges.length >= count * 1.5) break
    if (d > 0.34 || deg[a] > 3 || deg[b] > 3 || edges.some((e) => e.a === a && e.b === b)) continue
    edges.push({ a, b }); deg[a]++; deg[b]++
  }
  edges.forEach((e) => {
    e.dir = r() > 0.5 ? 1 : -1
    e.flow = 0.55 + r() * 0.65
    e.phase = r()
    e.heat = 0
    e.boost = 0
    e.state = 'live'
  })
  return { nodes, edges, r }
}

export default function GridPulse({ count = 24, seed = 39, color = '#e60000', trip = '#ff3b30', className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const { nodes, edges, r } = build(count, seed)
    let W = 0, H = 0
    const P = (n) => ({ x: 18 + n.x * (W - 36), y: 18 + n.y * (H - 36) })
    const near = (e) => edges.filter((x) => x !== e && (x.a === e.a || x.b === e.a || x.a === e.b || x.b === e.b))
    let tripped = null, opened = null, t0 = 0, step = 0, ring = 0, scan = 0

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = rect.width; H = rect.height
      if (!W || !H) return
      canvas.width = W * dpr; canvas.height = H * dpr
      canvas.style.width = `${W}px`; canvas.style.height = `${H}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (reduce) draw(0, 0)
    }

    const script = (t) => {
      const c = t - t0
      if (step === 0 && c > 1.8) {
        const cand = edges.filter((e) => near(e).length >= 2)
        tripped = cand[Math.floor(r() * cand.length)]
        tripped.state = 'tripped'; ring = 1; scan = 0.01
        near(tripped).forEach((e) => { e.heat = 1; e.flow = 1.75 })
        step = 1
      } else if (step === 1 && c > 3.1) {
        const pool = near(tripped).flatMap(near).filter((e) => e !== tripped && e.state === 'live')
        opened = pool[Math.floor(r() * pool.length)] || null
        if (opened) {
          opened.state = 'opened'
          near(opened).forEach((e) => { if (e.state === 'live') e.boost = 1 })
        }
        step = 2
      } else if (step === 2 && c > 3.9) {
        edges.forEach((e) => {
          if (e.heat > 0) e.cool = true
          if (e.state === 'live') e.flow = 0.55 + r() * 0.65
        })
        step = 3
      } else if (step === 3 && c > 6.6) {
        if (tripped) tripped.state = 'live'
        if (opened) opened.state = 'live'
        edges.forEach((e) => { e.boost = 0 })
        tripped = opened = null; step = 0; t0 = t; scan = 0
      }
    }

    const draw = (dt, time) => {
      if (!W || !H) return
      ctx.clearRect(0, 0, W, H)

      // Subtle concentric control-room radar rings
      const cx = W * 0.52, cy = H * 0.5
      const maxR = Math.min(W, H) * 0.46
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath()
        ctx.arc(cx, cy, (maxR / 3) * i, 0, Math.PI * 2)
        ctx.strokeStyle = color
        ctx.globalAlpha = 0.08
        ctx.lineWidth = 1
        ctx.stroke()
      }
      ctx.globalAlpha = 1

      // Solver verification sweep ring expanding from tripped fault
      if (tripped && scan > 0 && scan < 1.2) {
        const A = P(nodes[tripped.a]), B = P(nodes[tripped.b])
        const fx = (A.x + B.x) * 0.5, fy = (A.y + B.y) * 0.5
        ctx.beginPath()
        ctx.arc(fx, fy, scan * maxR * 1.4, 0, Math.PI * 2)
        ctx.strokeStyle = '#ff6e6e'
        ctx.globalAlpha = Math.max(0, (1 - scan / 1.2) * 0.42)
        ctx.lineWidth = 1.6
        ctx.stroke()
        ctx.globalAlpha = 1
        scan += dt * 0.85
      }

      for (const e of edges) {
        if (e.cool) {
          e.heat = Math.max(0, e.heat - dt * 1.25)
          e.flow += (0.75 - e.flow) * dt * 2
          if (!e.heat) e.cool = false
        }
        if (e.boost > 0) e.boost = Math.max(0, e.boost - dt * 0.35)

        const A = P(nodes[e.a]), B = P(nodes[e.b])
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y)
        if (e.state === 'tripped') {
          ctx.setLineDash([4, 5]); ctx.strokeStyle = trip; ctx.globalAlpha = 0.95; ctx.lineWidth = 2
        } else if (e.state === 'opened') {
          ctx.setLineDash([3, 6]); ctx.strokeStyle = '#ff7070'; ctx.globalAlpha = 0.48; ctx.lineWidth = 1.4
        } else {
          ctx.setLineDash([])
          ctx.strokeStyle = e.heat > 0.03 ? trip : e.boost > 0.05 ? '#ff7070' : color
          ctx.globalAlpha = e.heat > 0.03 ? 0.35 + e.heat * 0.6 : e.boost > 0.05 ? 0.38 + e.boost * 0.45 : 0.3
          ctx.lineWidth = 1.2 + e.heat * 1.4 + e.boost * 0.9
        }
        ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1

        if (e.state !== 'live') continue
        const len = Math.hypot(B.x - A.x, B.y - A.y)
        const k = Math.max(1, Math.round(len / 38))
        e.phase = (e.phase + dt * e.flow * 0.42 * (70 / Math.max(len, 60))) % 1
        const pktColor = e.heat > 0.05 ? trip : e.boost > 0.05 ? '#ff7070' : '#dbdad6'

        for (let i = 0; i < k; i++) {
          let u = (e.phase + i / k) % 1
          if (e.dir < 0) u = 1 - u
          const px = A.x + (B.x - A.x) * u
          const py = A.y + (B.y - A.y) * u

          // Trailing comet tail
          const uTail = (u - e.dir * 0.08 + 1) % 1
          const tx = A.x + (B.x - A.x) * uTail
          const ty = A.y + (B.y - A.y) * uTail
          ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(px, py)
          ctx.strokeStyle = pktColor; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.8; ctx.stroke()

          ctx.globalAlpha = 1
          ctx.fillStyle = '#ffffff'
          ctx.shadowColor = pktColor; ctx.shadowBlur = 10
          ctx.beginPath(); ctx.arc(px, py, 2, 0, Math.PI * 2); ctx.fill()
          ctx.shadowBlur = 0
        }
      }

      if (tripped && ring > 0) {
        const A = P(nodes[tripped.a]), B = P(nodes[tripped.b])
        const fx = (A.x + B.x) * 0.5, fy = (A.y + B.y) * 0.5
        for (let w = 0; w < 2; w++) {
          const rProg = Math.min(1, 1 - ring + w * 0.18)
          ctx.beginPath(); ctx.arc(fx, fy, 6 + rProg * 46, 0, Math.PI * 2)
          ctx.strokeStyle = trip; ctx.globalAlpha = Math.max(0, (1 - rProg) * 0.85); ctx.lineWidth = 1.6; ctx.stroke()
        }
        ctx.globalAlpha = 1
        ring = Math.max(0, ring - dt * 0.78)
      }

      for (const nd of nodes) {
        const p = P(nd)
        const pulse = 0.5 + 0.5 * Math.sin(time * 2.4 + nd.phase)
        if (nd.gen) {
          ctx.beginPath(); ctx.arc(p.x, p.y, 9 + pulse * 3, 0, Math.PI * 2)
          ctx.strokeStyle = color; ctx.globalAlpha = 0.28 + pulse * 0.2; ctx.lineWidth = 1; ctx.stroke()
          ctx.globalAlpha = 1
          ctx.fillStyle = '#f9f9f8'
          ctx.shadowColor = color; ctx.shadowBlur = 12
          ctx.fillRect(p.x - 4, p.y - 4, 8, 8)
          ctx.shadowBlur = 0
        } else {
          ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2)
          ctx.fillStyle = '#080707'; ctx.fill()
          ctx.lineWidth = 1.4; ctx.strokeStyle = '#e6e5e2'; ctx.stroke()
        }
      }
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
      script(time); draw(dt, time)
      if (visible && !document.hidden) raf = requestAnimationFrame(frame)
      else last = 0
    }
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame) })
    io.observe(canvas)
    const onVis = () => { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(frame) }
    document.addEventListener('visibilitychange', onVis)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis) }
  }, [count, seed, color, trip])

  return <canvas ref={ref} className={`grid-pulse ${className}`} aria-hidden="true" />
}
