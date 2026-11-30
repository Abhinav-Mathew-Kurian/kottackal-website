import StoryFrame from './StoryFrame.jsx'

/* The intelligence layer, shown working rather than drawn: a real question from one of the
   products comes in, the sources that matter light up and feed the Evidence layer, the
   Confidence layer weighs them, and the Decision layer hands back an answer with its reasons.
   Then the next product's question. Plain language: this sits on the home page. */

const SOURCES = ['Expert knowledge', 'Real-world data', 'Rules & standards', 'Research', 'Live signals']
const QS = [
  { q: 'Is it safe to reroute power to Town A?', src: [0, 1, 2, 4], ans: ['Yes · reroute through', 'the backup line'], conf: 0.9, why: ['Passes a full safety check', 'Operator signs off first'] },
  { q: 'Can this patient safely take amoxicillin?', src: [0, 2, 3], ans: ['No · penicillin allergy', 'on record'], conf: 0.86, why: ['Same family as the allergy', 'Similar patients reacted'] },
  { q: 'Can these chargers give power back to the grid?', src: [1, 2, 4], ans: ['Yes · all six stations', 'stay above minimum'], conf: 0.8, why: ['Live data from each station', 'Owner limits respected'] },
  { q: 'Do the trade documents match the letter of credit?', src: [0, 1, 2], ans: ['Yes · every document', 'matches the credit'], conf: 0.88, why: ['Every document sealed', 'Checked at every step'] },
]
const PHASES = QS.flatMap((x) => [
  [1700, 0, 'A question comes in', 0],
  [2000, 1, 'Evidence: the sources that matter are gathered and cited', x.src.length],
  [1800, 2, 'Confidence: how sure can we be, and what could go wrong?', x.src.length],
  [3000, 3, 'Decision: a clear answer, with the reasons behind it', x.src.length],
])
const LAYERS = [['Decision', 136], ['Confidence', 198], ['Evidence', 260]]
const slab = (y) => `M262 ${y} L298 ${y - 26} L452 ${y - 26} L416 ${y} Z`

export default function IntelligenceLayer() {
  return (
    <StoryFrame
      className="il"
      label="The layer at work"
      metric="Sources checked"
      stages={['Question', 'Evidence', 'Confidence', 'Decision']}
      phases={PHASES}
      viewBox="0 50 640 270"
    >
      {(phase) => {
        const x = QS[Math.floor(phase / 4)]
        const s = phase % 4
        const layerOn = (name) => (name === 'Evidence' ? s >= 1 : name === 'Confidence' ? s >= 2 : s >= 3)
        const layerNow = ['', 'Evidence', 'Confidence', 'Decision'][s]
        return (
          <>
            {/* the question */}
            <g className="il-q" key={`q${phase - s}`}>
              <rect x="14" y="58" width="612" height="34" />
              <text className="il-q-mark" x="30" y="81">Q</text>
              <text className="il-q-text" x="52" y="81">{x.q}</text>
            </g>

            {/* sources */}
            {SOURCES.map((t, i) => {
              const y = 128 + i * 36
              const on = s >= 1 && x.src.includes(i)
              return (
                <g key={t} className="il-src" data-on={on}>
                  <rect x="14" y={y - 7} width="14" height="14" />
                  <text x="38" y={y + 4}>{t}</text>
                  <path className="il-wire" d={`M156 ${y} C210 ${y} 220 248 268 248`} />
                  {on && <path className="il-dots" d={`M156 ${y} C210 ${y} 220 248 268 248`} style={{ animationDelay: `${i * -0.2}s` }} />}
                </g>
              )
            })}

            {/* the three layers */}
            {LAYERS.map(([name, y]) => (
              <g key={name} className="il-layer" data-state={layerNow === name ? 'now' : layerOn(name) ? 'done' : 'off'}>
                <path className="il-side" d={`M262 ${y} L416 ${y} L416 ${y + 8} L262 ${y + 8} Z`} />
                <path className="il-top" d={slab(y)} />
                <text x="357" y={y - 9} textAnchor="middle">{name}</text>
              </g>
            ))}
            <line className="il-rise" x1="357" y1="252" x2="357" y2="112" data-on={s >= 1}
              style={{ strokeDashoffset: s >= 3 ? 0 : s === 2 ? 70 : s === 1 ? 105 : 140 }} />

            {/* the answer */}
            <g className="il-ans" data-on={s >= 2}>
              <rect x="470" y="112" width="160" height="176" />
              <text className="il-h" x="484" y="134">CONFIDENCE</text>
              <rect className="il-meter" x="484" y="142" width="120" height="6" />
              <rect className="il-meter-fill" x="484" y="142" width="120" height="6" style={{ transform: `scaleX(${s >= 2 ? x.conf : 0})` }} />
              <text className="il-h" x="484" y="176" data-on={s >= 3}>ANSWER</text>
              {x.ans.map((l, i) => <text key={l} className="il-a" x="484" y={196 + i * 17} data-on={s >= 3}>{l}</text>)}
              <text className="il-h" x="484" y="246" data-on={s >= 3}>WHY</text>
              {x.why.map((l, i) => <text key={l} className="il-w" x="484" y={262 + i * 15} data-on={s >= 3}>· {l}</text>)}
            </g>
            <path className="il-wire" d="M440 136 H470" />
          </>
        )
      }}
    </StoryFrame>
  )
}
