import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { PRODUCTS, img } from '../data.js'
import { ArrowIcon } from '../icons.jsx'
import { Decode } from './Instrument.jsx'

/*
  The product vault: four full-height photographic panels. Closed panels rest dim and in
  monochrome, their names running up the spine. Opening one widens it, brings its photograph
  up into colour as it settles from a slow zoom, draws a red line along its top edge and sweeps
  a band of light across it; then the name rises letter by letter, the line and the proof
  figure follow, and the button arrives last. Hover (after a short intent delay), click, tap
  or keyboard focus opens a panel. On a phone every panel is shown open, stacked.
*/
export default function ProductShowcase({ active, setActive }) {
  const timer = useRef(0)
  const intent = (i) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setActive(i), 110)
  }

  return (
    <div className="vault" onMouseLeave={() => clearTimeout(timer.current)}>
      {PRODUCTS.map((p, i) => {
        const open = i === active
        return (
          <article
            key={p.slug}
            className={`vault-panel ${p.theme}`}
            data-open={open}
            onMouseEnter={() => intent(i)}
            onClick={() => setActive(i)}
          >
            {/* two layers of the same photograph: monochrome beneath, colour above. Only the
                colour layer's opacity and the wrapper's scale animate, both composited. */}
            <div className="vault-media" aria-hidden="true">
              <img className="vault-mono" {...img(p.pageImage ?? p.image, '(max-width: 900px) 100vw, 66vw')} alt="" loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
              <img className="vault-color" {...img(p.pageImage ?? p.image, '(max-width: 900px) 100vw, 66vw')} alt="" loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
            </div>
            <div className="vault-scrim" aria-hidden="true" />
            <span className="vault-beam" aria-hidden="true" />
            <span className="vault-sweep" aria-hidden="true" />

            <div className="vault-spine" aria-hidden="true">
              <span className="vault-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="vault-spine-text">
                <span className="vault-spine-tag">{p.tag}</span>
                <span className="vault-spine-name">{p.name}</span>
              </span>
            </div>

            {!open && (
              <button type="button" className="vault-hit" aria-label={`Show ${p.name}`} onFocus={() => setActive(i)} onClick={() => setActive(i)} />
            )}

            <div className="vault-body">
              <p className="vault-tag">{p.tag}</p>
              <h3 className="vault-name" aria-label={p.name}>
                {[...p.name].map((ch, k) => (
                  <span key={k} className="vault-ch" style={{ '--k': k }} aria-hidden="true">{ch === ' ' ? ' ' : ch}</span>
                ))}
              </h3>
              <p className="vault-line">{p.biz.card.line}</p>
              <div className="vault-fact">
                <b><Decode text={p.biz.card.fact[0]} play={open} duration={900} /></b>
                <span className="vault-fact-label">{p.biz.card.fact[1]}</span>
              </div>
              <Link className="vault-cta" to={`/products/${p.slug}`}>
                Explore {p.name} <ArrowIcon />
              </Link>
            </div>
          </article>
        )
      })}
    </div>
  )
}
