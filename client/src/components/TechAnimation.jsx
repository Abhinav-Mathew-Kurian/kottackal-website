import { motion } from 'framer-motion'

const NODES = [
  { cx: 90, cy: 90, r: 5, color: '#5b8dff', delay: 0 },
  { cx: 300, cy: 40, r: 4, color: '#8a5ef0', delay: 0.6 },
  { cx: 520, cy: 100, r: 6, color: '#4dd8c0', delay: 1.1 },
  { cx: 460, cy: 260, r: 4, color: '#5b8dff', delay: 0.3 },
  { cx: 180, cy: 320, r: 5, color: '#8a5ef0', delay: 0.9 },
  { cx: 40, cy: 240, r: 4, color: '#4dd8c0', delay: 1.4 },
]

const PATHS = [
  { d: 'M10,240 C60,140 60,140 90,90 C 130,20 220,10 300,40', color: '#5b8dff', dur: 7 },
  { d: 'M300,40 C 400,60 470,60 520,100 C 560,130 540,200 460,260', color: '#8a5ef0', dur: 9 },
  { d: 'M460,260 C 380,320 260,340 180,320 C 100,300 60,270 40,240', color: '#4dd8c0', dur: 8 },
  { d: 'M90,90 C 180,150 260,150 300,180 C 360,220 400,240 460,260', color: '#5b8dff', dur: 10 },
]

export default function TechAnimation() {
  return (
    <svg
      className="tech-anim"
      viewBox="0 0 600 420"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <filter id="ta-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="ta-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8a5ef0" stopOpacity=".55" />
          <stop offset="100%" stopColor="#8a5ef0" stopOpacity="0" />
        </radialGradient>
      </defs>

      <motion.g
        style={{ transformOrigin: '300px 210px' }}
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
      >
        <circle cx="300" cy="210" r="150" stroke="#33455f" strokeOpacity=".4" strokeDasharray="2 10" />
      </motion.g>
      <motion.g
        style={{ transformOrigin: '300px 210px' }}
        animate={{ rotate: -360 }}
        transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
      >
        <circle cx="300" cy="210" r="195" stroke="#33455f" strokeOpacity=".25" strokeDasharray="1 14" />
      </motion.g>

      <circle cx="300" cy="210" r="120" fill="url(#ta-core)" />

      {PATHS.map((p, i) => (
        <g key={i} filter="url(#ta-glow)">
          <path d={p.d} stroke={p.color} strokeOpacity=".14" strokeWidth="1.5" />
          <motion.path
            d={p.d}
            stroke={p.color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="6 22"
            animate={{ strokeDashoffset: [0, -560] }}
            transition={{ duration: p.dur, repeat: Infinity, ease: 'linear' }}
          />
        </g>
      ))}

      {NODES.map((n, i) => (
        <g key={i} filter="url(#ta-glow)">
          <circle cx={n.cx} cy={n.cy} r={n.r} fill={n.color} />
          <motion.circle
            cx={n.cx}
            cy={n.cy}
            r={n.r}
            fill="none"
            stroke={n.color}
            strokeWidth="1.5"
            initial={{ opacity: 0.7, scale: 1 }}
            animate={{ opacity: [0.7, 0, 0.7], scale: [1, 2.6, 1] }}
            transition={{ duration: 3.2, repeat: Infinity, delay: n.delay, ease: 'easeOut' }}
            style={{ transformOrigin: `${n.cx}px ${n.cy}px` }}
          />
        </g>
      ))}
    </svg>
  )
}
