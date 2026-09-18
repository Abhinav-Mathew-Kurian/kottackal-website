import { motion } from 'framer-motion'

const COUNT = 180
const CX = 100
const CY = 210

const POINTS = Array.from({ length: COUNT }, (_, i) => {
  const t = i / COUNT
  const angle = t * Math.PI * 10
  const radius = 8 + t * 230
  const x = CX + radius * Math.cos(angle)
  const y = CY + radius * Math.sin(angle) * 0.95
  const size = 0.6 + (1 - t) * 2.4
  const opacity = 0.15 + (1 - t) * 0.75
  return { x, y, size, opacity, key: i }
})

export default function ParticleSwirl({ color = '#a67bf5' }) {
  return (
    <svg className="particle-swirl" viewBox="0 0 200 420" fill="none" aria-hidden="true">
      <defs>
        <filter id="ps-glow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="2.4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <motion.g
        style={{ transformOrigin: `${CX}px ${CY}px` }}
        animate={{ rotate: 360 }}
        transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
        filter="url(#ps-glow)"
      >
        {POINTS.map((p) => (
          <circle key={p.key} cx={p.x} cy={p.y} r={p.size} fill={color} fillOpacity={p.opacity} />
        ))}
      </motion.g>
    </svg>
  )
}
