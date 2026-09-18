import { motion } from 'framer-motion'

const NODES = [
  { x: 130, y: 90, color: '#5b8dff', label: 'HEALTHCARE', name: 'VeriCura AI', anchor: 'end', dy: -1 },
  { x: 570, y: 90, color: '#8a7cff', label: 'TRADE FINANCE', name: 'TradeTrip', anchor: 'start', dy: -1 },
  { x: 130, y: 370, color: '#3ddc9a', label: 'ENERGY', name: 'GreenPoint', anchor: 'end', dy: 1 },
  { x: 570, y: 370, color: '#b56bff', label: 'COMPUTE', name: 'EM Quantum', anchor: 'start', dy: 1 },
]

const EQUATIONS = [
  { x: 40, y: 55, t: '∫ f(x) dx = 0', style: { fontStyle: 'italic' } },
  { x: 660, y: 45, t: 'P(A|B) = P(A∩B)/P(B)', anchor: 'end' },
  { x: 20, y: 235, t: '∇ · F = 0', style: { fontStyle: 'italic' } },
  { x: 680, y: 240, t: 'min f(x), x ∈ X', anchor: 'end' },
  { x: 60, y: 420, t: 'dE/dt = 0', style: { fontStyle: 'italic' } },
  { x: 660, y: 415, t: 'H|ψ⟩ = E|ψ⟩', anchor: 'end' },
]

export default function OrbitDiagram() {
  return (
    <svg className="orbit-diagram" viewBox="0 0 700 460" fill="none" aria-hidden="true">
      <defs>
        <filter id="od-glow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="od-hub" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3f74ff" stopOpacity=".5" />
          <stop offset="70%" stopColor="#3f74ff" stopOpacity=".12" />
          <stop offset="100%" stopColor="#3f74ff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* crosshair */}
      <line x1="350" y1="0" x2="350" y2="460" stroke="#33455f" strokeOpacity=".3" />
      <line x1="0" y1="230" x2="700" y2="230" stroke="#33455f" strokeOpacity=".3" />

      {/* concentric rings */}
      <circle cx="350" cy="230" r="110" stroke="#33455f" strokeOpacity=".3" />
      <circle cx="350" cy="230" r="165" stroke="#33455f" strokeOpacity=".2" />
      <circle cx="350" cy="230" r="215" stroke="#33455f" strokeOpacity=".12" />

      {/* faint equations */}
      {EQUATIONS.map((e, i) => (
        <text
          key={i}
          x={e.x}
          y={e.y}
          fill="#5c7099"
          fillOpacity=".55"
          fontSize="13"
          fontFamily="'DM Mono',monospace"
          textAnchor={e.anchor || 'start'}
          style={e.style}
        >
          {e.t}
        </text>
      ))}

      {/* orbit ellipses (static faint base) */}
      <ellipse cx="350" cy="230" rx="235" ry="90" stroke="#5b8dff" strokeOpacity=".16" transform="rotate(-14 350 230)" />
      <ellipse cx="350" cy="230" rx="235" ry="90" stroke="#8a5ef0" strokeOpacity=".16" transform="rotate(14 350 230)" />

      {/* orbit ellipses (animated flowing dashes) */}
      <motion.ellipse
        cx="350" cy="230" rx="235" ry="90" transform="rotate(-14 350 230)"
        stroke="#5b8dff" strokeWidth="1.4" strokeDasharray="3 16" strokeLinecap="round"
        filter="url(#od-glow)"
        animate={{ strokeDashoffset: [0, -600] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
      />
      <motion.ellipse
        cx="350" cy="230" rx="235" ry="90" transform="rotate(14 350 230)"
        stroke="#8a5ef0" strokeWidth="1.4" strokeDasharray="3 16" strokeLinecap="round"
        filter="url(#od-glow)"
        animate={{ strokeDashoffset: [0, 600] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
      />

      {/* spokes from hub to nodes */}
      {NODES.map((n, i) => (
        <line
          key={i}
          x1="350" y1="230" x2={n.x} y2={n.y}
          stroke={n.color} strokeOpacity=".22" strokeDasharray="1 7"
        />
      ))}

      {/* hub */}
      <circle cx="350" cy="230" r="130" fill="url(#od-hub)" />
      <motion.circle
        cx="350" cy="230" r="58"
        fill="#050914" stroke="#5b8dff" strokeOpacity=".7" strokeWidth="1.2"
        animate={{ opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <text x="350" y="225" textAnchor="middle" fill="#f5f7ff" fontSize="17" fontWeight="800" fontFamily="Inter,sans-serif">KBS</text>
      <text x="350" y="243" textAnchor="middle" fill="#8fa3c9" fontSize="7.5" letterSpacing="1.5" fontFamily="'DM Mono',monospace">A COMMON</text>
      <text x="350" y="253" textAnchor="middle" fill="#8fa3c9" fontSize="7.5" letterSpacing="1.5" fontFamily="'DM Mono',monospace">PURPOSE</text>

      {/* nodes */}
      {NODES.map((n, i) => (
        <g key={i}>
          <g filter="url(#od-glow)">
            <circle cx={n.x} cy={n.y} r="15" fill={n.color} fillOpacity=".18" />
            <circle cx={n.x} cy={n.y} r="6" fill={n.color} />
            <motion.circle
              cx={n.x} cy={n.y} r="6" fill="none" stroke={n.color} strokeWidth="1.4"
              style={{ transformOrigin: `${n.x}px ${n.y}px` }}
              initial={{ opacity: 0.7, scale: 1 }}
              animate={{ opacity: [0.7, 0, 0.7], scale: [1, 3.2, 1] }}
              transition={{ duration: 3.4, repeat: Infinity, delay: i * 0.5, ease: 'easeOut' }}
            />
          </g>
          <text
            x={n.x + (n.anchor === 'end' ? -22 : 22)}
            y={n.y + n.dy * 4}
            textAnchor={n.anchor}
            fill="#c7d3e6"
            fontSize="11"
            letterSpacing="1"
            fontFamily="'DM Mono',monospace"
          >
            {n.label}
          </text>
          <text
            x={n.x + (n.anchor === 'end' ? -22 : 22)}
            y={n.y + n.dy * 4 + 17}
            textAnchor={n.anchor}
            fill="#f5f7ff"
            fontSize="14"
            fontWeight="600"
            fontFamily="Inter,sans-serif"
          >
            {n.name}
          </text>
        </g>
      ))}
    </svg>
  )
}
