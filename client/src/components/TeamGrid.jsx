import { motion } from 'framer-motion'
import { TEAM } from '../data.js'
import { Stagger, StaggerItem } from './Reveal.jsx'

export default function TeamGrid({ limit }) {
  const members = limit ? TEAM.slice(0, limit) : TEAM

  return (
    <Stagger className="team-grid">
      {members.map((member) => (
        <StaggerItem key={member.role}>
          <motion.div className="team-card" whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}>
            <span className="avatar">{member.role.match(/\b[A-Z]/g)?.slice(0, 2).join('')}</span>
            <h3>{member.role}</h3>
            <p>{member.blurb}</p>
          </motion.div>
        </StaggerItem>
      ))}
    </Stagger>
  )
}
