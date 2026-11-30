import { useEffect, useRef, useState } from 'react'
import { PARTNERS } from '../data.js'
import { PlayIcon, PauseIcon } from '../icons.jsx'

/* Partner logos drift left in a seamless loop. Hover or the button pauses it;
   reduced motion shows a still row. Two copies make the loop seamless; the copy is hidden from AT. */
export default function PartnerMarquee() {
  const [paused, setPaused] = useState(false)
  const [near, setNear] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '0px' })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  const row = (copy) => (
    <ul className="marquee-row" aria-hidden={copy || undefined}>
      {[...PARTNERS, ...PARTNERS].map((p, i) => (
        <li key={`${p.name}-${i}`}>
          {(() => {
            const hidden = copy || i >= PARTNERS.length
            const logo = <img src={p.logo} alt={hidden ? '' : p.name} width={p.w} height={p.nh} style={{ height: p.h, width: 'auto' }} loading={near ? 'eager' : 'lazy'} decoding="async" />
            return p.url
              ? <a href={p.url} target="_blank" rel="noopener noreferrer" tabIndex={hidden ? -1 : undefined} title={p.name}>{logo}</a>
              : logo
          })()}
        </li>
      ))}
    </ul>
  )
  return (
    <section className="partners" aria-label="Partners" ref={ref}>
      <div className="partners-head">
        <p className="partners-title">Built with partners in India, the US, Qatar and Scotland</p>
        <button className="marquee-pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play partner logos' : 'Pause partner logos'}>
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
      </div>
      <div className="marquee" data-paused={paused}>
        <div className="marquee-track">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </section>
  )
}
