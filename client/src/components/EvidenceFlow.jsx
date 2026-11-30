import { useEffect, useRef } from 'react'
import { PRODUCTS } from '../data.js'

/* Four products, one standard of evidence.
   Each product is a lane. An input enters from the left, stops at the shared
   Kottackal verification gate, passes three checks, and leaves as a verified
   decision. The selected product runs faster and in red; the rest idle in grey. */

const LANE_TEXT = [
  { input: 'Line trip', proof: 'AC power-flow check' },
  { input: 'Prescription', proof: 'Zero-knowledge proof' },
  { input: 'Charging session', proof: 'Confirmed in < 1 s' },
  { input: 'Letter of credit', proof: 'On-chain checkpoint' },
]
const LANES = PRODUCTS.slice(0, 4).map((p, i) => ({ ...p, ...LANE_TEXT[i], y: 128 + i * 82 }))

const X0 = 168, GATE_L = 372, GATE_R = 448, X1 = 640
const CHECKS = [386, 404, 422]
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2)
const RED = '#e60000', INK = '#1c1c1c', GREY = '#b9b5a9', FAINT = '#d6d3c9'

export default function EvidenceFlow({ active = 0, onSelect }) {
  const refs = useRef([])
  const activeRef = useRef(active)
  activeRef.current = active

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lanes = refs.current
    const offsets = [0, 0.37, 0.71, 0.18]

    // Write a value only when it changes: most attributes hold still for most frames, and an
    // unchanged write still costs a style pass. Positions are rounded to whole pixels.
    const last = new WeakMap()
    const set = (el, k, v) => {
      let m = last.get(el)
      if (!m) { m = {}; last.set(el, m) }
      if (m[k] === v) return
      m[k] = v
      if (k === 'opacity-style') el.style.opacity = v
      else el.setAttribute(k, v)
    }
    const paint = (t) => {
      const cur = activeRef.current
      lanes.forEach((l, i) => {
        if (!l) return
        const on = i === cur
        const period = on ? 2.8 : 4.6
        const u = reduce ? 0.62 : ((t / period) + offsets[i]) % 1
        let x, packetColor = on ? INK : GREY, packetOpacity = 1
        if (u < 0.38) { x = X0 + (GATE_L - 10 - X0) * ease(u / 0.38) }
        else if (u < 0.62) { x = GATE_L - 10; packetOpacity = 0 }
        else { x = GATE_R + 4 + (X1 - 14 - GATE_R - 4) * ease((u - 0.62) / 0.34); packetColor = on ? RED : '#8f8b7f' }
        if (u > 0.96) packetOpacity = 0
        if (packetOpacity) set(l.packet, 'x', String(Math.round(x)))
        set(l.packet, 'fill', packetColor)
        set(l.packet, 'opacity', String(packetOpacity))
        // the three checks light in turn while the input is inside the gate
        l.checks.forEach((c, k) => {
          const lit = u > 0.43 + k * 0.055 && u < 0.985
          set(c, 'fill', lit ? (on ? RED : '#8f8b7f') : 'transparent')
          set(c, 'stroke', lit ? (on ? RED : '#8f8b7f') : FAINT)
        })
        // trail: the line fills behind the packet once it has been verified
        const trail = u >= 0.62 && u < 0.985 ? Math.max(0, x - GATE_R) : 0
        set(l.trail, 'width', String(Math.round(trail)))
        set(l.trail, 'fill', on ? RED : GREY)
        // the verified mark answers when the packet arrives
        const arrived = u > 0.9 && u < 0.995
        set(l.done, 'stroke', arrived ? (on ? RED : '#8f8b7f') : FAINT)
        set(l.doneTick, 'stroke', arrived ? (on ? RED : '#8f8b7f') : FAINT)
        const ring = arrived && on ? (u - 0.9) / 0.095 : -1
        set(l.ring, 'opacity-style', ring < 0 ? '0' : (1 - ring).toFixed(2))
        set(l.ring, 'r', ring < 0 ? '9' : (9 + 10 * ring).toFixed(1))
      })
    }

    if (reduce) { paint(0); return }
    let raf = 0, start = 0, visible = false
    const frame = (now) => {
      if (!start) start = now
      paint((now - start) / 1000)
      raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0
    }
    const el = lanes[0]?.packet.ownerSVGElement
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame) })
    if (el) io.observe(el)
    const onVis = () => { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(frame) }
    document.addEventListener('visibilitychange', onVis)
    return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener('visibilitychange', onVis) }
  }, [])

  const setLane = (i) => (node) => {
    if (!node) return
    refs.current[i] = {
      packet: node.querySelector('.ef-packet'),
      checks: [...node.querySelectorAll('.ef-check')],
      trail: node.querySelector('.ef-trail'),
      done: node.querySelector('.ef-done'),
      doneTick: node.querySelector('.ef-done-tick'),
      ring: node.querySelector('.ef-ring'),
    }
  }

  return (
    <div className="evflow">
      <svg viewBox="0 0 700 460" className="evflow-svg" aria-hidden="true">
        {/* column heads */}
        <text className="ef-head" x={X0} y="56">INPUT</text>
        <text className="ef-head" x={(GATE_L + GATE_R) / 2} y="56" textAnchor="middle">VERIFY</text>
        <text className="ef-head" x={X1 + 10} y="56" textAnchor="end">DECISION</text>
        <line x1="0" y1="72" x2="700" y2="72" stroke={FAINT} />

        {/* the shared gate */}
        <rect x={GATE_L} y="84" width={GATE_R - GATE_L} height="350" fill="#f4f3ee" stroke="#e0ded8" />
        <rect x={GATE_L} y="84" width={GATE_R - GATE_L} height="3" fill={RED} />
        <text className="ef-gate" x={(GATE_L + GATE_R) / 2} y="452" textAnchor="middle">One standard of evidence</text>

        {LANES.map((l, i) => {
          const on = i === active
          return (
            <g
              key={l.slug}
              ref={setLane(i)}
              className="ef-lane"
              data-active={on}
              onMouseEnter={() => onSelect?.(i)}
              onClick={() => onSelect?.(i)}
            >
              <rect x="0" y={l.y - 40} width="700" height="80" fill="transparent" />
              <text className="ef-tag" x="0" y={l.y - 6}>{l.tag}</text>
              <text className="ef-name" x="0" y={l.y + 14}>{l.name}</text>

              <line x1={X0} y1={l.y} x2={GATE_L} y2={l.y} stroke={on ? INK : FAINT} strokeWidth={on ? 1.4 : 1} />
              <line x1={GATE_R} y1={l.y} x2={X1 - 10} y2={l.y} stroke={FAINT} />
              <rect className="ef-trail" x={GATE_R} y={l.y - (on ? 1 : 0.5)} height={on ? 2 : 1} width="0" />
              <text className="ef-in" x={X0} y={l.y - 10}>{l.input}</text>
              <text className="ef-proof" x={X1 - 22} y={l.y - 10} textAnchor="end">{l.proof}</text>

              {CHECKS.map((cx) => (
                <rect key={cx} className="ef-check" x={cx - 4} y={l.y - 4} width="8" height="8" fill="transparent" stroke={FAINT} strokeWidth="1.2" />
              ))}

              <rect className="ef-packet" x={X0} y={l.y - 3.5} width="10" height="7" fill={GREY} />

              <circle className="ef-ring" cx={X1} cy={l.y} r="9" fill="none" stroke={RED} strokeWidth="1" style={{ opacity: 0 }} />
              <circle className="ef-done" cx={X1} cy={l.y} r="9" fill="#fff" stroke={FAINT} strokeWidth="1.3" />
              <path className="ef-done-tick" d={`M${X1 - 4} ${l.y} l3 3 l5 -6`} fill="none" stroke={FAINT} strokeWidth="1.5" strokeLinecap="square" />
            </g>
          )
        })}
      </svg>
    </div>
  )
}
