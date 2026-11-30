import { SYSTEMS } from './systems.jsx'

/*
  A product's real architecture, drawn live: zones, components, the links between them and data
  packets travelling every link (SMIL animateMotion along the link's own path, so packets always
  follow the wire). Each product adds its own signature layer (photon stream, kW bars, agent loop).
  Reduced motion hides the packets and stills the signature layers (CSS).
*/

const side = (n, s) => {
  const cx = n.x + n.w / 2
  const cy = n.y + n.h / 2
  if (s === 'r') return [n.x + n.w, cy]
  if (s === 'l') return [n.x, cy]
  if (s === 't') return [cx, n.y]
  return [cx, n.y + n.h]
}

function route(a, b, e) {
  const dx = b.x + b.w / 2 - (a.x + a.w / 2)
  const dy = b.y + b.h / 2 - (a.y + a.h / 2)
  const horiz = e.dir ? e.dir === 'h' : Math.abs(dx) > Math.abs(dy) * 0.9
  let p, q
  if (horiz) {
    p = side(a, dx >= 0 ? 'r' : 'l')
    q = side(b, dx >= 0 ? 'l' : 'r')
    const k = Math.max(30, Math.abs(q[0] - p[0]) / 2)
    const s = dx >= 0 ? 1 : -1
    return `M${p[0]} ${p[1]} C${p[0] + k * s} ${p[1]} ${q[0] - k * s} ${q[1]} ${q[0]} ${q[1]}`
  }
  p = side(a, dy >= 0 ? 'b' : 't')
  q = side(b, dy >= 0 ? 't' : 'b')
  const k = Math.max(24, Math.abs(q[1] - p[1]) / 2)
  const s = dy >= 0 ? 1 : -1
  return `M${p[0]} ${p[1]} C${p[0]} ${p[1] + k * s} ${q[0]} ${q[1] - k * s} ${q[0]} ${q[1]}`
}

function Icon({ kind, x, y }) {
  if (kind === 'store') return (
    <g className="sd-ico" transform={`translate(${x} ${y})`}>
      <ellipse cx="7" cy="2.5" rx="7" ry="2.5" /><path d="M0 2.5v9c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-9M0 7c0 1.4 3.1 2.5 7 2.5S14 8.4 14 7" />
    </g>
  )
  if (kind === 'chain') return (
    <g className="sd-ico" transform={`translate(${x} ${y})`}>
      <rect x="0" y="3" width="8" height="8" rx="2" /><rect x="6" y="0" width="8" height="8" rx="2" />
    </g>
  )
  if (kind === 'quantum') return (
    <g className="sd-ico" transform={`translate(${x} ${y})`}>
      <ellipse cx="7" cy="7" rx="7" ry="2.6" /><ellipse cx="7" cy="7" rx="7" ry="2.6" transform="rotate(60 7 7)" /><ellipse cx="7" cy="7" rx="7" ry="2.6" transform="rotate(-60 7 7)" /><circle cx="7" cy="7" r="1.4" className="sd-ico-fill" />
    </g>
  )
  if (kind === 'agent') return (
    <g className="sd-ico" transform={`translate(${x} ${y})`}>
      <rect x="1" y="3" width="12" height="9" rx="2.5" /><path d="M7 3V0" /><circle cx="4.6" cy="7.5" r="1.1" className="sd-ico-fill" /><circle cx="9.4" cy="7.5" r="1.1" className="sd-ico-fill" />
    </g>
  )
  if (kind === 'proof') return (
    <g className="sd-ico" transform={`translate(${x} ${y})`}>
      <path d="M7 0.5L13 3v4.2c0 3.4-2.5 5.7-6 6.8C3.5 12.9 1 10.6 1 7.2V3z" /><path d="M4.3 7.2l2 2 3.6-3.8" />
    </g>
  )
  if (kind === 'person') return (
    <g className="sd-ico" transform={`translate(${x} ${y})`}>
      <circle cx="7" cy="4" r="3.2" /><path d="M1 14c.6-3.4 3-5 6-5s5.4 1.6 6 5" />
    </g>
  )
  return (
    <g className="sd-ico" transform={`translate(${x} ${y})`}>
      <rect x="0.5" y="0.5" width="13" height="13" rx="3" /><path d="M4 7h6M7 4v6" />
    </g>
  )
}

/* a label that would run past its box is fitted to it instead of overflowing */
const fit = (text, perChar, room) => (text.length * perChar > room ? { textLength: room, lengthAdjust: 'spacingAndGlyphs' } : {})

export default function SystemDiagram({ slug }) {
  const sys = SYSTEMS[slug]
  if (!sys) return null
  const byId = Object.fromEntries(sys.nodes.map((n) => [n.id, { w: 168, h: 60, ...n }]))
  const edges = sys.edges.map((e, i) => ({ ...e, i, d: e.d || route(byId[e.a], byId[e.b], e) }))
  const Extra = sys.extra

  return (
    <div className="sd-scroll">
      <svg className="sd" viewBox={`0 0 ${sys.w} ${sys.h}`} role="img" aria-label={sys.label}>
        <defs>
          <pattern id={`sd-dots-${slug}`} width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" className="sd-dot" />
          </pattern>
          <marker id={`sd-arrow-${slug}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L8 4L0 8z" className="sd-arrowhead" />
          </marker>
        </defs>
        <rect width={sys.w} height={sys.h} fill={`url(#sd-dots-${slug})`} />

        {sys.zones.map((z) => (
          <g key={z.label} className="sd-zone">
            <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="16" />
            <text x={z.x + 16} y={z.y + 22}>{z.label}</text>
          </g>
        ))}

        {edges.map((e) => (
          <g key={e.i} className={`sd-edge${e.dash ? ' dash' : ''}${e.hot ? ' hot' : ''}`}>
            <path d={e.d} markerEnd={e.both ? undefined : `url(#sd-arrow-${slug})`} />
            {e.label && <text x={e.lx} y={e.ly} textAnchor={e.anchor || 'middle'}>{e.label}</text>}
          </g>
        ))}

        {Extra && !sys.extraOver && <Extra nodes={byId} />}

        {edges.filter((e) => !e.dash).map((e) => (
          <circle key={`p${e.i}`} className={`sd-pkt${e.hot ? ' hot' : ''}`} r="3.6">
            <animateMotion dur={`${e.dur || 2.6}s`} begin={`${(e.i * 0.37) % 2.4}s`} repeatCount="indefinite" path={e.d} />
          </circle>
        ))}

        {Object.values(byId).map((n) => (
          <g key={n.id} className={`sd-node k-${n.kind || 'core'}${n.hero ? ' hero' : ''}`}>
            <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="11" />
            <Icon kind={n.kind} x={n.x + 14} y={n.y + n.h / 2 - 7} />
            <text className="sd-t" x={n.x + 38} y={n.y + n.h / 2 - 3} {...fit(n.t, 7.9, n.w - 50)}>{n.t}</text>
            <text className="sd-s" x={n.x + 38} y={n.y + n.h / 2 + 13} {...fit(n.s, 6.4, n.w - 50)}>{n.s}</text>
          </g>
        ))}

        {Extra && sys.extraOver && <Extra nodes={byId} />}
      </svg>
    </div>
  )
}
