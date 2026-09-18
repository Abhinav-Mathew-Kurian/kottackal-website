import { motion } from 'framer-motion'

const STEPS = 22
const HEIGHT = 420
const AMP = 48
const CX = 100

const strandPoint = (i, sign) => {
  const t = (i / (STEPS - 1)) * Math.PI * 2.4
  return { x: CX + sign * AMP * Math.sin(t), y: (i / (STEPS - 1)) * HEIGHT }
}

const toPath = (sign) =>
  Array.from({ length: STEPS }, (_, i) => strandPoint(i, sign))
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ')

export default function DnaHelix({ color = '#3ddc9a' }) {
  const rungs = Array.from({ length: STEPS }, (_, i) => i).filter((i) => i % 2 === 0)

  return (
    <svg className="dna-helix" viewBox="0 0 200 420" fill="none" aria-hidden="true">
      <defs>
        <filter id="dna-glow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {rungs.map((i) => {
        const a = strandPoint(i, 1)
        const b = strandPoint(i, -1)
        return (
          <line
            key={i}
            x1={a.x} y1={a.y} x2={b.x} y2={b.y}
            stroke={color} strokeOpacity=".25"
          />
        )
      })}

      <path d={toPath(1)} stroke={color} strokeOpacity=".3" strokeWidth="1.5" />
      <path d={toPath(-1)} stroke={color} strokeOpacity=".3" strokeWidth="1.5" />

      <motion.path
        d={toPath(1)} stroke={color} strokeWidth="2" strokeLinecap="round"
        strokeDasharray="4 18" filter="url(#dna-glow)"
        animate={{ strokeDashoffset: [0, -260] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
      />
      <motion.path
        d={toPath(-1)} stroke={color} strokeWidth="2" strokeLinecap="round"
        strokeDasharray="4 18" filter="url(#dna-glow)"
        animate={{ strokeDashoffset: [0, 260] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
      />

      {rungs.map((i) => {
        const a = strandPoint(i, 1)
        const b = strandPoint(i, -1)
        return (
          <g key={`n${i}`} filter="url(#dna-glow)">
            <circle cx={a.x} cy={a.y} r="2.4" fill={color} />
            <circle cx={b.x} cy={b.y} r="2.4" fill={color} />
          </g>
        )
      })}
    </svg>
  )
}
