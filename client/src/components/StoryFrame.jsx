import { useEffect, useRef, useState } from 'react'

/* The shared frame for every product animation: a white card with a label, one live
   number, a line-drawn scene, a four-step rail and a one-line status. It steps through
   `phases` ([ms, stageIndex, status, metricValue]) while on screen, and shows the last
   phase as a still frame for reduced motion. `children(phase, run)` draws the scene. */
export default function StoryFrame({ label, metric, unit = '', stages, phases, viewBox, bad, className = '', children, footer }) {
  const last = phases.length - 1
  const [phase, setPhase] = useState(0)
  const [run, setRun] = useState(false)
  const root = useRef(null)
  const num = useRef(null)
  const shown = useRef(phases[0][3])
  const still = useRef(false)

  useEffect(() => {
    still.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still.current) setPhase(last)
    const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting))
    if (root.current) io.observe(root.current)
    return () => io.disconnect()
  }, [last])

  useEffect(() => {
    if (!run || still.current) return
    const id = setTimeout(() => setPhase((p) => (p + 1) % phases.length), phases[phase][0])
    return () => clearTimeout(id)
  }, [phase, run, phases])

  const target = phases[phase][3]
  useEffect(() => {
    const from = shown.current
    if (from === target || !num.current) return
    const dec = Number.isInteger(target) ? 0 : 1
    let raf, t0
    const tick = (now) => {
      t0 ??= now
      const k = Math.min(1, (now - t0) / 900)
      const v = from + (target - from) * (1 - Math.pow(1 - k, 3))
      num.current.textContent = k < 1 && Math.abs(v) >= 10 ? Math.round(v).toLocaleString('en-GB') : v.toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec })
      if (k < 1) raf = requestAnimationFrame(tick)
      else shown.current = target
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); shown.current = target }
  }, [target])

  const stage = phases[phase][1]
  return (
    <div className={`grec ${className}`} ref={root} data-run={run} data-phase={phase}>
      <div className="grec-top">
        <p className="grec-label">{label}</p>
        <div className="grec-loss">
          <span>{metric}</span>
          <strong data-bad={bad ? bad(phase) : false}><b ref={num}>{phases[0][3].toLocaleString('en-GB')}</b>{unit && ` ${unit}`}</strong>
        </div>
      </div>
      <svg className="grec-svg" viewBox={viewBox} aria-hidden="true">{children(phase, run)}</svg>
      {footer}
      <div className="grec-bottom">
        <ol className="grec-stages">
          {stages.map((s, i) => (
            <li key={s} data-state={i < stage ? 'done' : i === stage ? 'on' : 'next'}>{s}</li>
          ))}
        </ol>
        <p className="grec-status" key={phase}>{phases[phase][2]}</p>
      </div>
    </div>
  )
}
