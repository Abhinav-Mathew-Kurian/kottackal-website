import StoryFrame from './StoryFrame.jsx'

/* TRUST-Q in plain words: a power line fails, Town A goes dark, TRUST-Q checks the alarm,
   tests two ways to reroute power, rejects the unsafe one, and the operator approves the
   safe one. Illustrative grid; 951 → 4.3 MW is the IEEE 39-bus test result. */

const N = {
  G1: [70, 110], G2: [70, 300],
  A: [190, 110], B: [190, 205], C: [190, 300],
  D: [330, 110], E: [330, 205], F: [330, 300],
  H: [500, 110], I: [500, 300],
}
const LINES = [
  ['G1', 'A'], ['G2', 'C'], ['A', 'B'], ['B', 'C'], ['A', 'D'], ['B', 'E'],
  ['C', 'F'], ['D', 'E'], ['E', 'F'], ['F', 'I'],
]
const seg = (a, b) => `M${N[a][0]} ${N[a][1]} L${N[b][0]} ${N[b][1]}`
const TRIP = seg('D', 'H')
const TIE_A = 'M330 205 H500 V110'
const TIE_B = 'M500 300 H560 V110 H500'

const BUSINESS = {
  label: 'How TRUST-Q handles a power cut',
  metric: 'Power not reaching customers',
  stages: ['Detect', 'Check', 'Plan', 'Restore'],
  phases: [
    [2600, 0, 'A normal day · every power line running', 0],
    [1400, 0, 'A power line fails · Town A loses power', 951],
    [1900, 1, 'TRUST-Q confirms the fault is real, not a false alarm', 951],
    [1600, 2, 'Option A tested: it would overload another line · rejected', 951],
    [1800, 2, 'Option B: raise Plant 2 and switch to the backup line · safe', 951],
    [1500, 3, 'Safety check passed · the operator approves', 951],
    [2800, 3, 'Town A is back on · loss cut from 951 MW to 4.3 MW', 4.3],
  ],
}
const TECHNICAL = {
  label: 'Simulated incident · one-line view',
  metric: 'Unserved load',
  stages: ['Sense & secure', 'Verify', 'Optimise', 'Decide & act'],
  phases: [
    [2600, 0, 'All lines in service · telemetry on a BB84-keyed link', 0],
    [1400, 0, 'Line L14 tripped · Load 1 lost supply', 951],
    [1900, 1, 'State estimation: alarm confirmed by every sensor', 951],
    [1600, 2, 'Plan A · close the inner tie · overloads a line, rejected', 951],
    [1800, 2, 'Plan B · re-dispatch G2, close the outer tie · feasible', 951],
    [1500, 3, 'AC power flow passed · operator approved', 951],
    [2800, 3, 'Load 1 restored · unserved load 951 → 4.3 MW', 4.3],
  ],
}

export default function GridRecovery({ technical = false }) {
  const t = technical ? TECHNICAL : BUSINESS
  const names = technical
    ? { G1: 'G1', G2: 'G2', H: 'Load 1', I: 'Load 2', fault: 'L14', tie: 'TIE' }
    : { G1: 'Plant 1', G2: 'Plant 2', H: 'Town A', I: 'Town B', fault: 'FAULT', tie: 'BACKUP' }

  return (
    <StoryFrame {...t} unit="MW" viewBox="20 60 570 290" bad={(p) => p >= 1 && p < 6}>
      {(phase) => {
        const tripped = phase >= 1
        const restored = phase >= 6
        return (
          <>
            {LINES.map(([a, b]) => (
              <g key={a + b}>
                <path d={seg(a, b)} className="grec-line" />
                <path d={seg(a, b)} className="grec-flow" />
              </g>
            ))}
            <path d={TRIP} className="grec-line" data-trip={tripped} />
            {!tripped && <path d={TRIP} className="grec-flow" />}
            {(tripped || technical) && <text className="grec-tag" x="415" y="94" textAnchor="middle" data-trip={tripped}>{names.fault}</text>}
            <g className="grec-x" data-on={tripped} transform="translate(415 110)">
              <circle r="9" />
              <path d="M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5" />
            </g>

            <path d={TIE_A} className="grec-tie" data-try={phase === 3} data-bad={phase === 3} />
            {phase === 3 && <g className="grec-x" data-on="true" transform="translate(415 205)"><circle r="8" /><path d="M-3 -3 L3 3 M3 -3 L-3 3" /></g>}
            <path d={TIE_B} className="grec-tie" data-try={phase === 4 || phase === 5} data-closed={restored} />
            {restored && <path d={TIE_B} className="grec-flow" />}
            <text className="grec-tag" x="568" y="210" data-on={phase >= 4}>{names.tie}</text>

            {phase === 2 && <rect className="grec-scan" x="20" y="70" width="2" height="270" />}

            {['A', 'B', 'C', 'D', 'E', 'F'].map((k) => (
              <rect key={k} className="grec-bus" x={N[k][0] - 6} y={N[k][1] - 6} width="12" height="12" />
            ))}
            {['G1', 'G2'].map((k) => (
              <g key={k} transform={`translate(${N[k][0]} ${N[k][1]})`}>
                <circle className="grec-gen" r="13" data-act={k === 'G2' && phase >= 4} />
                <path className="grec-sine" d="M-6 0 q3 -6 6 0 t6 0" data-act={k === 'G2' && phase >= 4} />
                <text className="grec-name" y="32" textAnchor="middle">{names[k]}</text>
              </g>
            ))}
            {['H', 'I'].map((k) => {
              const dark = k === 'H' && tripped && !restored
              return (
                <g key={k} transform={`translate(${N[k][0]} ${N[k][1]})`}>
                  {dark && <circle className="grec-ping" r="12" />}
                  <rect className="grec-load" x="-9" y="-9" width="18" height="18" data-dark={dark} />
                  <text className="grec-name" x="-16" y={k === 'H' ? -18 : 32} textAnchor="end">{names[k]}</text>
                </g>
              )
            })}
          </>
        )
      }}
    </StoryFrame>
  )
}
