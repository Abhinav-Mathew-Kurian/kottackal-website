import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { PRODUCTS, img } from '../data.js'
import { ArrowIcon } from '../icons.jsx'
import { Decode } from './Instrument.jsx'

/*
  The product stage. A full-width index of the four products (tabs), and one stage below it:
  the name set large, one line, the proof figure as the hero, and a framed photograph that
  wipes in when the product changes. Hover after a short intent delay, click or arrow keys
  switch; nothing rotates on its own. On a phone the four stack as cards.
*/
const EASE = [0.23, 1, 0.32, 1]

export default function ProductShowcase({ active, setActive }) {
  const timer = useRef(0)
  const tabs = useRef([])
  const reduce = useReducedMotion()
  const p = PRODUCTS[active]
  const intent = (i) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setActive(i), 120)
  }
  const onKey = (e) => {
    const n = PRODUCTS.length
    const to = e.key === 'ArrowRight' ? (active + 1) % n : e.key === 'ArrowLeft' ? (active - 1 + n) % n : null
    if (to === null) return
    e.preventDefault()
    setActive(to)
    tabs.current[to]?.focus()
  }

  return (
    <div className="stage-wrap">
      {/* desktop: tabs + one stage */}
      <div className="stage-desk">
        <div className="stage-tabs" role="tablist" aria-label="Products" onKeyDown={onKey} onMouseLeave={() => clearTimeout(timer.current)}>
          {PRODUCTS.map((q, i) => (
            <button
              key={q.slug}
              ref={(el) => { tabs.current[i] = el }}
              role="tab"
              id={`stage-tab-${q.slug}`}
              aria-selected={i === active}
              aria-controls="stage-panel"
              tabIndex={i === active ? 0 : -1}
              className="stage-tab"
              onMouseEnter={() => intent(i)}
              onClick={() => setActive(i)}
            >
              <span className="stage-tab-tag">{q.tag}</span>
              <span className="stage-tab-name">{q.name}</span>
              <i aria-hidden="true" />
            </button>
          ))}
        </div>

        <div className="stage" id="stage-panel" role="tabpanel" aria-labelledby={`stage-tab-${p.slug}`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={p.slug}
              className="stage-copy"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } }}
              exit={{ opacity: 0, transition: { duration: 0.16 } }}
            >
              <p className="stage-tag">{p.tag}</p>
              <h3 className="stage-name">{p.name}</h3>
              <p className="stage-line">{p.biz.card.line}</p>
              <div className="stage-fact">
                <b><Decode text={p.biz.card.fact[0]} play duration={700} /></b>
                <span>{p.biz.card.fact[1]}</span>
              </div>
              <Link className="primary" to={`/products/${p.slug}`}>Explore {p.name} <ArrowIcon /></Link>
            </motion.div>
          </AnimatePresence>

          <div className="stage-photo">
            <AnimatePresence initial={false}>
              <motion.img
                key={p.slug}
                {...img(p.pageImage ?? p.image, '(max-width: 1000px) 100vw, 60vw')}
                alt=""
                className={`stage-img ${p.theme}`}
                initial={reduce ? { opacity: 0 } : { clipPath: 'inset(0% 0% 0% 100%)', scale: 1.06 }}
                animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, transition: { duration: 0.9, ease: EASE } }}
                exit={{ opacity: 1, transition: { duration: 0.9 } }}
              />
            </AnimatePresence>
            <span className="stage-index" aria-hidden="true">
              {String(active + 1).padStart(2, '0')} <em>/ {String(PRODUCTS.length).padStart(2, '0')}</em>
            </span>
          </div>
        </div>
      </div>

      {/* phone: four cards */}
      <div className="stage-mobile">
        {PRODUCTS.map((q) => (
          <Link key={q.slug} to={`/products/${q.slug}`} className="stage-card">
            <span className="stage-card-photo"><img {...img(q.pageImage ?? q.image, '100vw')} alt="" loading="lazy" className={`stage-img ${q.theme}`} /></span>
            <span className="stage-tag">{q.tag}</span>
            <span className="stage-name">{q.name}</span>
            <span className="stage-line">{q.biz.card.line}</span>
            <span className="stage-fact"><b>{q.biz.card.fact[0]}</b><span>{q.biz.card.fact[1]}</span></span>
            <span className="stage-card-cta">Explore {q.name} <ArrowIcon /></span>
          </Link>
        ))}
      </div>
    </div>
  )
}
