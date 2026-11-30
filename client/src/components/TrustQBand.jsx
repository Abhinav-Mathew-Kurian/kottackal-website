import { Link } from 'react-router-dom'
import { ArrowIcon } from '../icons.jsx'
import GridRecovery from './GridRecovery.jsx'

const PILLARS = [
  ['Back on faster', 'A tested recovery plan is ready within seconds of a line failing'],
  ['Hard to attack', 'Every alarm and command travels over a link protected by quantum-safe encryption'],
  ['People stay in charge', 'Nothing changes on the grid until an operator approves the plan'],
]

const STEPS = [
  ['Detect', 'Sensors on the power lines report a fault the moment it happens, over a secure link.'],
  ['Check', 'TRUST-Q checks the alarm against the rest of the grid, so a false or forged alarm never triggers action.'],
  ['Plan', 'It compares many ways to reroute power, using quantum and classical computing, and keeps only plans that pass a full safety check.'],
  ['Restore', 'An operator approves and power is rerouted. Opted-in EV chargers slow down first, before any customer is cut off.'],
]

/* The flagship band: TRUST-Q architecture, live grid topology beside it, and the 4-stage pipeline. */
export default function TrustQBand() {
  return (
    <section className="tq">
      <div className="tq-grid">
        <div className="tq-copy">
          <p className="eyebrow">FLAGSHIP · GRID RESILIENCE</p>
          <h2>TRUST-Q keeps the lights on <span className="grad">when a line fails.</span></h2>
          <p className="tq-lede">
            When a power line fails, homes and businesses lose power and every minute counts. TRUST-Q spots the
            fault, makes sure it is real, works out the safest way to reroute power and hands the control room
            a plan within seconds, so the lights come back on fast.
          </p>

          <dl className="tq-pillars">
            {PILLARS.map(([title, desc]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{desc}</dd>
              </div>
            ))}
          </dl>

          <div className="btn-row">
            <Link className="primary" to="/products/trust-q">See how TRUST-Q works <ArrowIcon /></Link>
          </div>
        </div>

        <div className="tq-visual">
          <GridRecovery />
        </div>
      </div>

      <ol className="tq-pipe">
        {STEPS.map(([title, body], i) => (
          <li key={title} style={{ '--i': i }}>
            <span className="tq-node" />
            <h3>{title}</h3>
            <p>{body}</p>
          </li>
        ))}
        <span className="tq-pipe-line" aria-hidden="true"><i /><b /></span>
      </ol>
    </section>
  )
}
