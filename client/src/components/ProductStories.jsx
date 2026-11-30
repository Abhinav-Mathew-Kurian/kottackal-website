import StoryFrame from './StoryFrame.jsx'
import GridRecovery from './GridRecovery.jsx'

/* One line-drawn story per product, all in the same light frame (StoryFrame).
   Scenes are illustrative; the steps follow each product's real pipeline. */

/* ---------------- VeriCura AI: one prescription, checked and proved ---------------- */
const CASES = Array.from({ length: 35 }, (_, i) => i)
const SIMILAR = new Set([2, 5, 9, 11, 16, 18, 23, 27, 30, 33])
const REACTED = new Set([9, 18, 27])

function CareCheck() {
  return (
    <StoryFrame
      label="One prescription, checked · illustrative"
      metric="Drug classes searched"
      stages={['Resolve', 'Recall', 'Explain', 'Prove']}
      viewBox="0 50 600 240"
      bad={(p) => p === 3 || p === 4}
      phases={[
        [2000, 0, 'A patient record is uploaded and read by clinical NLP', 0],
        [1800, 0, 'Drug and allergy resolved to standard codes', 0],
        [2100, 1, 'Similar cases recalled from vector memory', 733],
        [2000, 2, 'Graph path: amoxicillin → penicillin class → recorded allergy', 733],
        [1900, 2, 'Three agents agree · flagged for the clinician', 733],
        [2600, 3, 'Zero-knowledge proof verified · no identifiers left the system', 733],
      ]}
    >
      {(p) => (
        <>
          {/* the record */}
          <g className="cc-card" data-sealed={p >= 5}>
            <rect x="20" y="64" width="160" height="206" />
            <text className="grec-name" x="34" y="88">Patient record</text>
            {[106, 150, 172, 216, 238, 256].map((y, i) => <rect key={y} className="cc-bar" x="34" y={y} width={[110, 96, 120, 80, 104, 70][i]} height="5" />)}
            <g className="cc-term" data-on={p >= 1}>
              <rect x="30" y="118" width="140" height="22" />
              <text x="38" y="133">Amoxicillin 500 mg</text>
            </g>
            <g className="cc-term" data-on={p >= 1}>
              <rect x="30" y="184" width="140" height="22" />
              <text x="38" y="199">Allergy: penicillin</text>
            </g>
            {p === 0 && <rect className="cc-scan" x="24" y="70" width="152" height="2" />}
          </g>
          <g className="cc-seal" data-on={p >= 5} transform="translate(100 166)">
            <circle r="30" /><path d="M-11 0 l7 7 l14 -15" />
          </g>

          {/* knowledge graph */}
          <path className="cc-link" data-on={p >= 1} d="M170 129 C200 129 205 110 236 110" />
          <path className="cc-link" data-on={p >= 1} d="M170 195 C200 195 205 230 236 230" />
          <path className="cc-edge" data-on={p >= 3} d="M290 118 L330 160" />
          <path className="cc-edge" data-on={p >= 3} d="M330 182 L290 222" />
          {[['Amoxicillin', 236, 98], ['Penicillins', 300, 160], ['Allergy', 236, 218]].map(([t, x, y], i) => (
            <g key={t} className="cc-node" data-hot={p >= 3} style={{ '--d': `${i * 0.25}s` }}>
              <rect x={x} y={y} width="78" height="24" />
              <text x={x + 39} y={y + 16} textAnchor="middle">{t}</text>
            </g>
          ))}
          <text className="grec-tag" x="300" y="80" textAnchor="middle">GRAPH</text>

          {/* similar cases */}
          <text className="grec-tag" x="440" y="80">SIMILAR CASES</text>
          {CASES.map((i) => {
            const x = 446 + (i % 7) * 20, y = 98 + Math.floor(i / 7) * 18
            const state = p >= 3 && REACTED.has(i) ? 'hot' : p >= 2 && SIMILAR.has(i) ? 'on' : 'off'
            return <circle key={i} className="cc-case" data-state={state} cx={x} cy={y} r="4.5" style={{ transitionDelay: `${(i % 7) * 40}ms` }} />
          })}

          {/* three agents */}
          {['Decision', 'Context', 'Evidence'].map((t, i) => (
            <g key={t} className="cc-agent" data-on={p >= 4} style={{ '--d': `${i * 0.3}s` }}>
              <rect x={440 + i * 50} y="208" width="40" height="28" />
              <path d={`M${452 + i * 50} 222 l5 5 l9 -10`} />
              <text x={460 + i * 50} y="252" textAnchor="middle">{t}</text>
            </g>
          ))}
          <text className="cc-flag" x="300" y="268" textAnchor="middle" data-on={p === 4 || p === 3}>Allergy risk · clinician review</text>
        </>
      )}
    </StoryFrame>
  )
}

/* ---------------- GreenPoint: chargers that give power back to the grid ---------------- */
const KW = [90, 112, 70, 124, 62, 104]
const FLOOR = 40
const FLEX = KW.map((k) => Math.max(FLOOR, Math.round(k * 0.45)))
const RELIEF = KW.reduce((s, k, i) => s + k - FLEX[i], 0)

function ChargeFlex() {
  return (
    <StoryFrame
      label="Six stations, one grid request · illustrative"
      metric="Power handed back to the grid"
      unit="kW"
      stages={['Connect', 'Charge', 'Operate', 'Flex']}
      viewBox="0 50 600 240"
      phases={[
        [1900, 0, 'Chargers come online over OCPP 1.6', 0],
        [2100, 1, 'Drivers plug in · live power on every station', 0],
        [1900, 2, 'Operators watch sessions, battery health and temperature', 0],
        [1500, 3, 'TRUST-Q asks for relief · operator and supervisor approve', 0],
        [2100, 3, 'New limits sent · no station drops below its floor', RELIEF],
        [2400, 3, 'Relief confirmed in under a second', RELIEF],
      ]}
    >
      {(p) => {
        const level = (i) => (p === 0 ? 0 : p >= 4 ? FLEX[i] : KW[i])
        return (
          <>
            {/* control bus from TRUST-Q down to each station */}
            <path className="gp-bus" d="M64 92 H452" />
            <path className="gp-signal" data-on={p >= 3} d="M452 92 H64" />
            {KW.map((_, i) => {
              const x = 64 + i * 58
              return (
                <g key={i}>
                  <line className="gp-drop" x1={x + 15} y1="92" x2={x + 15} y2="112" />
                  <circle className="gp-led" cx={x + 15} cy="112" r="4" data-on={p >= 1} />
                  <rect className="gp-track" x={x} y="120" width="30" height="130" />
                  <rect className="gp-fill" x={x} y="120" width="30" height="130"
                    style={{ transform: `scaleY(${level(i) / 130})`, transitionDelay: p === 1 ? `${i * 0.12}s` : p >= 4 ? `${i * 0.08}s` : '0s' }} />
                  <text className="grec-name" x={x + 15} y="268" textAnchor="middle">S{i + 1}</text>
                  {p === 2 && <text className="gp-temp" x={x + 15} y="114" textAnchor="middle" dy="-12">{[31, 29, 34, 30, 28, 33][i]}°</text>}
                </g>
              )
            })}
            <line className="gp-floor" x1="56" y1={250 - FLOOR} x2="408" y2={250 - FLOOR} />
            <text className="grec-tag" x="412" y={254 - FLOOR}>FLOOR</text>

            {/* TRUST-Q and the two approvals */}
            <g className="gp-tq" data-on={p >= 3}>
              <rect x="452" y="72" width="120" height="40" />
              <text x="512" y="97" textAnchor="middle">TRUST-Q</text>
            </g>
            {['Operator', 'Supervisor'].map((t, i) => (
              <g key={t} className="cc-agent" data-on={p >= 3} style={{ '--d': `${0.3 + i * 0.4}s` }}>
                <rect x={458 + i * 60} y="150" width="46" height="28" />
                <path d={`M${472 + i * 60} 164 l5 5 l9 -10`} />
                <text x={481 + i * 60} y="194" textAnchor="middle">{t}</text>
              </g>
            ))}
            <text className="cc-flag" x="512" y="236" textAnchor="middle" data-on={p >= 5} style={{ fill: 'var(--text)' }}>Confirmed &lt; 1 s</text>
          </>
        )
      }}
    </StoryFrame>
  )
}

/* ---------------- TradeTrip: one letter of credit, seven verified phases ---------------- */
const PARTIES = ['Buyer', 'Bank', 'Seller', 'Carrier', 'Port']
const DOC_AT = [0, 1, 2, 2, 3, 3, 4, 4]
const BLOCKS = ['LC issued', 'Docs', 'Compliance', 'Freight', 'Shipped', 'Cleared', 'Settled']

function TradeFlow() {
  return (
    <StoryFrame
      label="One letter of credit · illustrative"
      metric="Phases verified on-chain"
      unit="of 7"
      stages={['Issue', 'Comply', 'Move', 'Settle']}
      viewBox="0 50 600 240"
      phases={[
        [1500, 0, 'The trade opens · every party in its own workspace', 0],
        [1500, 0, 'Letter of credit issued by the bank', 1],
        [1500, 1, 'Documents presented · stored by content hash', 2],
        [1800, 1, 'The agent checks every document against the credit', 3],
        [1400, 2, 'Freight booked with the carrier', 4],
        [1400, 2, 'Goods shipped', 5],
        [1400, 2, 'Port clearance granted', 6],
        [2600, 3, 'Settled · a smart contract verified every phase', 7],
      ]}
    >
      {(p) => {
        const at = DOC_AT[p]
        return (
          <>
            <path className="grec-line" d="M60 120 H540" />
            {PARTIES.map((t, i) => {
              const x = 60 + i * 120
              return (
                <g key={t} className="tt-party" data-state={i === at ? 'on' : i < at || p === 7 ? 'done' : 'next'}>
                  <rect x={x - 10} y="110" width="20" height="20" />
                  <text className="grec-name" x={x} y="152" textAnchor="middle">{t}</text>
                </g>
              )
            })}
            {p === 3 && (
              <g transform="translate(300 120)"><circle className="tt-agent" r="22" /></g>
            )}
            {p === 3 && <text className="grec-tag" x="300" y="88" textAnchor="middle" data-on="true">AI AGENT</text>}
            <g className="tt-doc" style={{ transform: `translate(${60 + at * 120 - 9}px, 70px)` }}>
              <path d="M0 0 H12 L18 6 V24 H0 Z" />
              <path d="M12 0 V6 H18" />
              <line x1="4" y1="12" x2="14" y2="12" /><line x1="4" y1="17" x2="14" y2="17" />
            </g>

            {/* the on-chain record */}
            <text className="grec-tag" x="50" y="190">ON-CHAIN RECORD</text>
            <path className="tt-chain" d="M73 222 H527" />
            {BLOCKS.map((t, i) => {
              const x = 50 + i * 72
              const state = p > i + 1 || (p === 7 && i === 6) ? 'done' : p === i + 1 ? 'new' : 'next'
              return (
                <g key={t} className="tt-block" data-state={state}>
                  <rect x={x} y="206" width="46" height="32" />
                  <path d={`M${x + 16} 222 l4 4 l8 -9`} />
                  <text x={x + 23} y="256" textAnchor="middle">{t}</text>
                </g>
              )
            })}
          </>
        )
      }}
    </StoryFrame>
  )
}

export default function ProductStory({ slug }) {
  if (slug === 'trust-q') return <GridRecovery technical />
  if (slug === 'vericura-ai') return <CareCheck />
  if (slug === 'greenpoint') return <ChargeFlex />
  if (slug === 'tradetrip') return <TradeFlow />
  return null
}
