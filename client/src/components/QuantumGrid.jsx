import { useEffect, useRef, useState } from 'react'

/* TRUST-Q in one incident: a line trips, the alarm is verified, then a QAOA circuit
   chooses the repair. Four qubits, one per switching decision on the grid beside it.
   Hadamards put every plan in superposition (the grid's switches flicker through them),
   ZZ gates entangle decisions that share a bus (their bits flip together), the mixer and
   measurement collapse to one plan, AC power flow checks it, the operator approves and
   Load 1 comes back. Illustrative; the 951 → 4.3 MW figures are the IEEE 39-bus result. */

const WIRES = [100, 150, 200, 250]
const QLABEL = ['close tie', 'line B1–B2', 'G2 output', 'feeder L2']
const IDLE = [0, 1, 0, 1] // the grid as it runs before the fault
const PLAN = [1, 0, 1, 1] // the measured plan

const PHASES = [
  [2400, 0, 'All lines in service · telemetry on a BB84-keyed link'],
  [1300, 0, 'Line L14 tripped · Load 1 lost supply'],
  [1600, 1, 'State estimation: alarm confirmed by every sensor'],
  [2200, 2, 'The quantum search weighs many switching plans at once'],
  [2200, 2, 'Choices that affect each other are weighed together'],
  [1700, 2, 'The circuit is measured · the strongest plan comes out'],
  [1400, 3, 'AC power flow passed · operator approved'],
  [2600, 3, 'Load 1 restored · loss down from 951 MW'],
]
const STAGES = ['Sense & secure', 'Verify', 'Optimise', 'Decide & act']
const LOSS = [0, 951, 951, 951, 951, 951, 951, 4.3]
// where the circuit's time cursor sits at the end of each phase
const CURSOR = [40, 40, 40, 140, 232, 322, 322, 322]

/* grid geometry */
const P = { G1: [400, 100], G2: [400, 250], B1: [470, 100], B2: [470, 175], B3: [470, 250], L1: [590, 100], L2: [590, 250] }
const L = (a, b) => `M${P[a][0]} ${P[a][1]} L${P[b][0]} ${P[b][1]}`
const SW = [
  { d: 'M470 175 H590 V100', label: [532, 168] }, // q0 tie to Load 1
  { d: L('B1', 'B2'), label: [455, 140] }, // q1 line B1–B2
  null, // q2 is the generator, drawn below
  { d: L('B3', 'L2'), label: [532, 243] }, // q3 feeder to Load 2
]

const rnd = () => (Math.random() < 0.5 ? 0 : 1)

export default function QuantumGrid() {
  const [phase, setPhase] = useState(0)
  const [run, setRun] = useState(false)
  const [bits, setBits] = useState(IDLE)
  const root = useRef(null)
  const num = useRef(null)
  const shown = useRef(0)
  const reduce = useRef(false)

  useEffect(() => {
    reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce.current) setPhase(7)
    const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting))
    if (root.current) io.observe(root.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!run || reduce.current) return
    const id = setTimeout(() => setPhase((p) => (p + 1) % PHASES.length), PHASES[phase][0])
    return () => clearTimeout(id)
  }, [phase, run])

  // the bits: fixed before the circuit runs, flickering in superposition,
  // flipping in correlated pairs once entangled, fixed again after measurement
  useEffect(() => {
    if (phase < 3) { setBits(IDLE); return }
    if (phase >= 5) { setBits(PLAN); return }
    if (!run) return
    const id = setInterval(() => {
      if (phase === 3) setBits([rnd(), rnd(), rnd(), rnd()])
      else { const a = rnd(), b = rnd(); setBits([a, 1 - a, b, b]) }
    }, 150)
    return () => clearInterval(id)
  }, [phase, run])

  // unserved-load counter
  useEffect(() => {
    const to = LOSS[phase], from = shown.current
    if (from === to || !num.current) return
    let raf, t0
    const tick = (now) => {
      t0 ??= now
      const k = Math.min(1, (now - t0) / 900)
      const v = from + (to - from) * (1 - Math.pow(1 - k, 3))
      num.current.textContent = to < 10 && v < 10 ? v.toFixed(1) : Math.round(v).toString()
      if (k < 1) raf = requestAnimationFrame(tick)
      else shown.current = to
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); shown.current = to }
  }, [phase])

  const tripped = phase >= 1
  const restored = phase >= 7
  const superposed = phase === 3 || phase === 4
  const entangled = phase === 4
  const measured = phase >= 5
  const stage = PHASES[phase][1]
  const curDur = reduce.current ? 0 : PHASES[phase][0]

  return (
    <div className="grec qg" ref={root} data-run={run} data-phase={phase}>
      <div className="grec-top">
        <p className="grec-label">QAOA circuit · grid it controls</p>
        <div className="grec-loss">
          <span>Unserved load</span>
          <strong data-bad={LOSS[phase] > 100}><b ref={num}>0</b> MW</strong>
        </div>
      </div>

      <svg className="grec-svg" viewBox="0 56 640 222" aria-hidden="true">
        {/* ---------------- circuit ---------------- */}
        <g className="qx">
          {[['superpose', 95], ['entangle', 190], ['mix', 254], ['measure', 306]].map(([t, x]) => (
            <text key={t} className="qx-col" x={x} y="74" textAnchor="middle">{t}</text>
          ))}
          {WIRES.map((y, i) => (
            <g key={y}>
              <text className="qx-ket" x="10" y={y + 4}>q{i}</text>
              <line className="qx-wire" x1="34" y1={y} x2="318" y2={y} data-on={phase >= 3} />
              {/* Hadamard */}
              <g className="qx-gate" data-lit={phase >= 3}>
                <rect x="82" y={y - 13} width="26" height="26" />
                <text x="95" y={y + 5} textAnchor="middle">H</text>
              </g>
              {/* superposition marker: a state vector sweeping between |0⟩ and |1⟩ */}
              <g className="qx-sup" data-on={superposed} transform={`translate(132 ${y})`}>
                <circle r="9" />
                <line className="qx-vec" x1="0" y1="0" x2="0" y2="-9" style={{ animationDelay: `${-i * 0.23}s` }} />
              </g>
              {/* mixer */}
              <g className="qx-gate" data-lit={phase >= 5}>
                <rect x="243" y={y - 13} width="28" height="26" />
                <text x="257" y={y + 5} textAnchor="middle">Rx</text>
              </g>
              {/* measurement */}
              <g className="qx-meter" data-lit={measured}>
                <rect x="287" y={y - 13} width="26" height="26" />
                <path d={`M292 ${y + 6} A8 8 0 0 1 308 ${y + 6}`} />
                <line x1="300" y1={y + 6} x2={measured ? (PLAN[i] ? 306 : 294) : 300} y2={y - 5} />
              </g>
              {/* classical bit out */}
              <text className="qx-bit" x="334" y={y + 6} data-state={measured ? 'set' : superposed ? 'flux' : 'idle'}>
                {phase >= 3 ? bits[i] : '·'}
              </text>
            </g>
          ))}
          {/* ZZ entangling gates (cost layer): pairs whose lines share a bus */}
          {[[0, 1, 172], [2, 3, 190], [1, 2, 208]].map(([a, b, x]) => (
            <g key={x} className="qx-zz" data-lit={phase >= 4}>
              <line x1={x} y1={WIRES[a]} x2={x} y2={WIRES[b]} />
              <circle cx={x} cy={WIRES[a]} r="4.5" />
              <circle cx={x} cy={WIRES[b]} r="4.5" />
            </g>
          ))}
          {/* entanglement links between the qubit states */}
          {[[0, 1], [2, 3]].map(([a, b]) => (
            <path key={a} className="qx-ent" data-on={entangled}
              d={`M141 ${WIRES[a]} C158 ${WIRES[a] + 12} 158 ${WIRES[b] - 12} 141 ${WIRES[b]}`} />
          ))}
          {/* time cursor */}
          <line className="qx-cursor" x1="0" y1="84" x2="0" y2="266" data-on={phase >= 3 && phase <= 5}
            style={{ transform: `translateX(${CURSOR[phase]}px)`, transitionDuration: `${phase === 0 ? 0 : curDur}ms` }} />
        </g>

        {/* bits → grid */}
        <line className="qx-bridge" x1="352" y1="70" x2="352" y2="270" />

        {/* ---------------- grid ---------------- */}
        <g className="gd">
          <path d={L('G1', 'B1')} className="grec-line" />
          <path d={L('G1', 'B1')} className="grec-flow" />
          <path d={L('G2', 'B3')} className="grec-line" />
          <path d={L('G2', 'B3')} className="grec-flow" />
          <path d={L('B2', 'B3')} className="grec-line" />
          <path d={L('B2', 'B3')} className="grec-flow" />

          {/* the line that trips */}
          <path d={L('B1', 'L1')} className="grec-line" data-trip={tripped} />
          {!tripped && <path d={L('B1', 'L1')} className="grec-flow" />}
          <text className="grec-tag" x="530" y="90" textAnchor="middle" data-trip={tripped}>L14</text>
          <g className="grec-x" data-on={tripped} transform="translate(530 100)">
            <circle r="8" />
            <path d="M-3 -3 L3 3 M3 -3 L-3 3" />
          </g>

          {/* switchable elements, each set by one qubit */}
          {SW.map((s, i) => s && (
            <g key={i}>
              <path d={s.d} className="gd-sw" data-closed={bits[i] === 1} data-flux={superposed} />
              {bits[i] === 1 && !superposed && (i !== 0 || restored) && <path d={s.d} className="grec-flow" />}
              <text className="gd-q" x={s.label[0]} y={s.label[1]} textAnchor="middle" data-on={phase >= 3}>q{i}</text>
            </g>
          ))}

          {/* buses */}
          {['B1', 'B2', 'B3'].map((k) => (
            <rect key={k} className="grec-bus" x={P[k][0] - 5} y={P[k][1] - 5} width="10" height="10" />
          ))}
          {/* generators; G2's output is qubit 2 */}
          {['G1', 'G2'].map((k) => {
            const boosted = k === 'G2' && bits[2] === 1
            return (
              <g key={k} transform={`translate(${P[k][0]} ${P[k][1]})`}>
                <circle className="grec-gen" r="12" data-act={boosted} data-flux={k === 'G2' && superposed} />
                <path className="grec-sine" d="M-6 0 q3 -6 6 0 t6 0" data-act={boosted} />
                <text className="grec-name" y="28" textAnchor="middle">{k}</text>
                {k === 'G2' && <text className="gd-q" x="-20" y="-14" data-on={phase >= 3}>q2</text>}
              </g>
            )
          })}
          {/* loads */}
          {[['L1', 'Load 1', -16], ['L2', 'Load 2', 28]].map(([k, name, ty]) => {
            const dark = k === 'L1' && tripped && !restored
            return (
              <g key={k} transform={`translate(${P[k][0]} ${P[k][1]})`}>
                {dark && <circle className="grec-ping" r="11" />}
                <rect className="grec-load" x="-8" y="-8" width="16" height="16" data-dark={dark} />
                <text className="grec-name" y={ty} textAnchor="middle">{name}</text>
              </g>
            )
          })}
          {phase === 2 && <rect className="grec-scan" x="380" y="80" width="2" height="190" />}
        </g>
      </svg>

      <ul className="qg-key" aria-hidden="true">
        {QLABEL.map((t, i) => <li key={t}><b>q{i}</b> {t}</li>)}
      </ul>

      <div className="grec-bottom">
        <ol className="grec-stages">
          {STAGES.map((s, i) => (
            <li key={s} data-state={i < stage ? 'done' : i === stage ? 'on' : 'next'}>{s}</li>
          ))}
        </ol>
        <p className="grec-status" key={phase}>{PHASES[phase][2]}</p>
      </div>
    </div>
  )
}
