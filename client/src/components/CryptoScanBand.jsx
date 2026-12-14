import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowIcon } from '../icons.jsx'

const PILLARS = [
  ['Free to use', 'Open-source scanner, with a hosted version on our website'],
  ['Your code stays yours', 'Run it inside your own network; nothing has to be uploaded'],
  ['Read-only by design', 'Private keys are never extracted, shown or sent'],
]

/* quantum-readiness verdict per algorithm, aligned with NIST FIPS 203, 204 and 205 */
const ALGOS = [
  { name: 'RSA-2048 / 4096', use: 'Certificates, key exchange', level: 'risk', verdict: 'Breakable by a capable quantum computer. Plan to replace.' },
  { name: 'ECC P-256 / P-384', use: 'Certificates, TLS', level: 'risk', verdict: 'Breakable by a capable quantum computer. Plan to replace.' },
  { name: 'ECDSA', use: 'Digital signatures', level: 'risk', verdict: 'Quantum-vulnerable signatures. Move to ML-DSA or SLH-DSA.' },
  { name: 'ECDH', use: 'Key establishment', level: 'risk', verdict: 'Quantum-vulnerable key exchange. Move to ML-KEM.' },
  { name: 'AES-128', use: 'Data encryption', level: 'watch', verdict: 'Reduced margin against quantum search. Consider AES-256.' },
  { name: 'AES-256', use: 'Data encryption', level: 'ok', verdict: 'Generally considered resistant to quantum search.' },
  { name: 'ML-KEM', use: 'Key establishment · FIPS 203', level: 'ok', verdict: 'Post-quantum standard for key establishment.' },
  { name: 'ML-DSA', use: 'Signatures · FIPS 204', level: 'ok', verdict: 'Post-quantum standard for digital signatures.' },
  { name: 'SLH-DSA', use: 'Signatures · FIPS 205', level: 'ok', verdict: 'Post-quantum standard for digital signatures.' },
]

const LEVEL = { risk: 'Quantum-vulnerable', watch: 'Reduced margin', ok: 'Quantum-ready' }

const STEPS = [
  ['Discover', 'Scans source code, repositories and public TLS endpoints for certificates, keys, libraries and cipher suites.'],
  ['Classify', 'Names each algorithm, key size and curve, and tells confirmed use apart from a library that is merely present.'],
  ['Assess', 'Rates every finding for quantum exposure against the NIST post-quantum standards.'],
  ['Prepare', 'Delivers an evidence-linked inventory with migration steps, as a dashboard, PDF or JSON.'],
]

/* CryptoScan: free cryptographic discovery and post-quantum readiness scanning. */
export default function CryptoScanBand({ goTo }) {
  const [pick, setPick] = useState(0)
  const a = ALGOS[pick]

  return (
    <section id="cryptoscan" className="tq cm">
      <div className="tq-grid">
        <div className="tq-copy">
          <p className="eyebrow">FREE TOOL · POST-QUANTUM READINESS</p>
          <h2>CryptoScan finds the encryption <span className="grad">a quantum computer could break.</span></h2>
          <p className="tq-lede">
            Most organisations do not know where RSA and elliptic-curve keys sit in their code and
            servers. CryptoScan maps every certificate, key and algorithm in use, marks what is
            quantum-vulnerable, and shows how to move to post-quantum cryptography.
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
            <Link className="primary" to="/cryptoscan">Run a free scan <ArrowIcon /></Link>
            <button type="button" className="secondary" onClick={() => goTo?.('contact')}>Talk to us about migration</button>
          </div>
        </div>

        <div className="cm-visual">
          <p className="cm-label">Check an algorithm</p>
          <div className="cm-chips" role="tablist" aria-label="Algorithms">
            {ALGOS.map((x, i) => (
              <button
                key={x.name}
                type="button"
                role="tab"
                aria-selected={i === pick}
                className={`cm-chip cm-${x.level}`}
                onClick={() => setPick(i)}
              >
                {x.name}
              </button>
            ))}
          </div>
          <div className={`cm-result cm-${a.level}`} role="tabpanel" aria-live="polite">
            <span className="cm-badge">{LEVEL[a.level]}</span>
            <h3>{a.name}</h3>
            <p className="cm-use">{a.use}</p>
            <p>{a.verdict}</p>
          </div>
          <p className="cm-std">Aligned with NIST FIPS 203 · 204 · 205</p>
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
