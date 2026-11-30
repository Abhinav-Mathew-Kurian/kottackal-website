import { useEffect, useRef, useState } from 'react'
import { TECH } from '../techDeep.js'
import { Decode } from './Instrument.jsx'

/*
  The product explorer: chapter tabs, and for the chosen chapter one line plus four steps the
  visitor moves through. A red rail fills to the active step and its description slides in.
  Click, hover, tap or arrow keys move it; it never advances on its own. A strip of proof
  figures closes the section and decodes once it comes into view.
*/
export default function TechDeepDive({ product }) {
  const tech = TECH[product.slug]
  const [ch, setCh] = useState(0)
  const [step, setStep] = useState(0)
  const [seen, setSeen] = useState(false)
  const tabs = useRef([])
  const proofRef = useRef(null)

  useEffect(() => { setCh(0); setStep(0) }, [product.slug])
  useEffect(() => {
    const el = proofRef.current
    if (!el) return undefined
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [product.slug])

  if (!tech) return null
  const c = tech.chapters[ch]
  const pick = (i) => { setCh(i); setStep(0) }
  const onTabKey = (e) => {
    const n = tech.chapters.length
    const to = e.key === 'ArrowRight' ? (ch + 1) % n : e.key === 'ArrowLeft' ? (ch - 1 + n) % n : null
    if (to === null) return
    e.preventDefault(); pick(to); tabs.current[to]?.focus()
  }
  const onStepKey = (e) => {
    const n = c.steps.length
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); setStep((s) => (s + 1) % n) }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); setStep((s) => (s - 1 + n) % n) }
  }

  return (
    <section className="xp" id="deep-dive" aria-labelledby="xp-h">
      <div className="xp-head">
        <p className="eyebrow">INSIDE {product.name.toUpperCase()}</p>
        <h2 id="xp-h">{tech.lede}</h2>
      </div>

      <div className="xp-tabs" role="tablist" aria-label={`${product.name} explorer`} onKeyDown={onTabKey}>
        {tech.chapters.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => { tabs.current[i] = el }}
            role="tab"
            id={`xp-tab-${t.id}`}
            aria-selected={i === ch}
            aria-controls="xp-panel"
            tabIndex={i === ch ? 0 : -1}
            className="xp-tab"
            onClick={() => pick(i)}
          >
            <span className="xp-tab-n">{String(i + 1).padStart(2, '0')}</span>
            <span className="xp-tab-t">{t.title}</span>
          </button>
        ))}
      </div>

      <div className="xp-panel" id="xp-panel" role="tabpanel" aria-labelledby={`xp-tab-${c.id}`} key={c.id}>
        <div className="xp-copy">
          <h3>{c.title}</h3>
          <p>{c.line}</p>
          <p className="xp-hint" aria-hidden="true">Select a step</p>
        </div>

        <ol className="xp-steps" style={{ '--n': c.steps.length, '--a': step }} onKeyDown={onStepKey}>
          <span className="xp-rail" aria-hidden="true"><i /></span>
          {c.steps.map(([k, v], i) => (
            <li key={k} data-on={i === step} data-done={i < step}>
              <button
                type="button"
                className="xp-step"
                aria-expanded={i === step}
                onClick={() => setStep(i)}
                onMouseEnter={() => setStep(i)}
                onFocus={() => setStep(i)}
              >
                <span className="xp-dot" aria-hidden="true" />
                <span className="xp-k">{k}</span>
              </button>
              <div className="xp-v"><p>{v}</p></div>
            </li>
          ))}
        </ol>
      </div>

      <dl className="xp-proof" ref={proofRef}>
        {tech.proof.map(([v, l]) => (
          <div key={l}>
            <dt><Decode text={v} play={seen} duration={800} /></dt>
            <dd>{l}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
