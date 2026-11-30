import { LockIcon, LayersIcon, NetworkIcon, ArrowIcon } from '../icons.jsx'
import { FEATURES } from '../data.js'
import { Stagger, StaggerItem } from './Reveal.jsx'
import { InstrumentChrome, Decode, spotlight } from './Instrument.jsx'

const ICONS = { lock: LockIcon, layers: LayersIcon, network: NetworkIcon }

export default function FeatureGrid() {
  return (
    <Stagger className="features">
      {FEATURES.map(({ icon, n, title, body, flow, color }) => {
        const Icon = ICONS[icon]
        return (
          <StaggerItem key={n}>
            <div className="feature-card inst" style={{ '--c': color }} onPointerMove={spotlight}>
              <InstrumentChrome />
              <div className="feature-card-top">
                <i><Icon /></i>
                <span className="feature-arrow"><ArrowIcon style={{ transform: 'rotate(-45deg)' }} /></span>
              </div>
              <b><Decode text={n} hover /></b>
              <h3>{title}</h3>
              <p>{body}</p>
              <div className="feature-flow">
                <Decode text={flow[0]} hover /><span className="flow-wire" aria-hidden="true"><span className="flow-packet" /></span><Decode text={flow[1]} hover duration={700} />
              </div>
            </div>
          </StaggerItem>
        )
      })}
    </Stagger>
  )
}
