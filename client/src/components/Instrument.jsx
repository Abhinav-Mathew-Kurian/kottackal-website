import { useEffect, useRef, useState } from 'react'

/*
  The instrument layer: one motion language for every card on the site.
  - <InstrumentChrome/> drops in the HUD corner brackets, the border beam, the scan line and the
    pointer-lit dot grid. All of it is CSS on transform/opacity, driven by the card's :hover or
    [data-open], so it costs nothing until someone points at a card.
  - spotlight() feeds the pointer position to the dot grid (fine pointers only).
  - <Decode/> resolves a readout from scrambled glyphs, left to right, the way a terminal settles.
*/

const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function spotlight(e) {
  if (e.pointerType !== 'mouse') return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - r.left}px`)
  el.style.setProperty('--my', `${e.clientY - r.top}px`)
}

export function InstrumentChrome() {
  return (
    <>
      <span className="inst-grid" aria-hidden="true" />
      <span className="inst-scan" aria-hidden="true" />
      <span className="inst-beam" aria-hidden="true" />
      <span className="inst-hud inst-hud-t" aria-hidden="true" />
      <span className="inst-hud inst-hud-b" aria-hidden="true" />
    </>
  )
}

const GLYPHS = '0123456789ABCDEF#/<>+=*'

/* Plays when `play` turns true, or when the nearest .inst card is hovered (hover = true).
   The real text is always in the DOM for layout and assistive tech; the scramble is an overlay. */
export function Decode({ text, play, hover = false, duration = 520, className }) {
  const [shown, setShown] = useState(null)
  const ref = useRef(null)
  const raf = useRef(0)

  const run = () => {
    if (reduceMotion()) return
    cancelAnimationFrame(raf.current)
    const start = performance.now()
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration)
      const settled = Math.floor(p * text.length)
      let out = ''
      for (let i = 0; i < text.length; i++) {
        const ch = text[i]
        out += i < settled || ch === ' ' ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]
      }
      setShown(p < 1 ? out : null)
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }

  useEffect(() => {
    if (play) run()
    else { cancelAnimationFrame(raf.current); setShown(null) }
    return () => cancelAnimationFrame(raf.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, text])

  useEffect(() => {
    if (!hover) return
    const card = ref.current?.closest('.inst')
    if (!card) return
    const onEnter = (e) => { if (e.pointerType === 'mouse') run() }
    card.addEventListener('pointerenter', onEnter)
    return () => card.removeEventListener('pointerenter', onEnter)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hover, text])

  return (
    <span ref={ref} className={`decode ${className || ''}`} data-running={shown !== null || undefined}>
      <span className="decode-real">{text}</span>
      {shown !== null && <span className="decode-show" aria-hidden="true">{shown}</span>}
    </span>
  )
}
