import { motion } from 'framer-motion'
import { LockIcon, LayersIcon, NetworkIcon, ArrowIcon } from '../icons.jsx'
import { FEATURES } from '../data.js'
import { Stagger, StaggerItem } from './Reveal.jsx'

const ICONS = { lock: LockIcon, layers: LayersIcon, network: NetworkIcon }

export default function FeatureGrid() {
  return (
    <Stagger className="features">
      {FEATURES.map(({ icon, n, title, body, flow, color }) => {
        const Icon = ICONS[icon]
        return (
          <StaggerItem key={n}>
            <motion.div className="feature-card" style={{ '--c': color }} whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}>
              <div className="feature-card-top">
                <i><Icon /></i>
                <span className="feature-arrow"><ArrowIcon style={{ transform: 'rotate(-45deg)' }} /></span>
              </div>
              <b>{n}</b>
              <h3>{title}</h3>
              <p>{body}</p>
              <div className="feature-flow">
                <span>{flow[0]}</span><ArrowIcon /><span>{flow[1]}</span>
              </div>
            </motion.div>
          </StaggerItem>
        )
      })}
    </Stagger>
  )
}
