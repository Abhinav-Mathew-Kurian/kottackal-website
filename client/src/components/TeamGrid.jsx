import { TEAM } from '../data.js'
import { Stagger, StaggerItem } from './Reveal.jsx'
import { InstrumentChrome, spotlight } from './Instrument.jsx'

export default function TeamGrid({ limit }) {
  const members = limit ? TEAM.slice(0, limit) : TEAM

  return (
    <Stagger className="team-grid">
      {members.map((member) => (
        <StaggerItem key={member.role}>
          <div className="team-card inst" onPointerMove={spotlight}>
            <InstrumentChrome />
            <span className="avatar">{member.role.match(/\b[A-Z]/g)?.slice(0, 2).join('')}</span>
            <h3>{member.role}</h3>
            <p>{member.blurb}</p>
          </div>
        </StaggerItem>
      ))}
    </Stagger>
  )
}
