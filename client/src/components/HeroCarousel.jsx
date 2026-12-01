import { Fragment, useEffect, useRef, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useIsPresent } from 'framer-motion'
import { HERO_SLIDES, img } from '../data.js'
import { ArrowIcon, PlayIcon, PauseIcon } from '../icons.jsx'

const SLIDE_MS = 7000
const WIPE = [0.77, 0, 0.175, 1] // ease-in-out: on-screen movement
const LABELS = ['Kottackal', ...HERO_SLIDES.slice(1).map((s) => s.name)]

/* words rise out of masks; gaps shrink as the line goes on (choreograph: a wave, not a queue) */
function Words({ text, start = 0, gradient = false }) {
  let t = start
  let step = 70
  return text.split(' ').map((w, i) => {
    const delay = t
    t += step
    step = Math.max(32, step - 8)
    return (
      <Fragment key={i}>
        <span className="hw">
          <span className={gradient ? 'grad' : undefined} style={{ animationDelay: `${delay}ms` }}>{w}</span>
        </span>{' '}
      </Fragment>
    )
  })
}

function SlideCopy({ s, goTo }) {
  if (s.kind === 'intro') {
    return (
      <div className="hero-copy">
        <p className="eyebrow hc-fade" style={{ animationDelay: '300ms' }}>{s.eyebrow}</p>
        <h1 aria-label="Applied technology for a more resilient tomorrow.">
          <span className="hl"><Words text="Applied technology" start={340} /></span>
          <span className="hl"><Words text="for a more" start={520} /></span>
          <span className="hl"><Words text="resilient tomorrow." start={640} gradient /></span>
        </h1>
        <p className="hero-lede hc-rise" style={{ animationDelay: '860ms' }}>
          Kottackal builds technically serious products for power grids, healthcare, energy and
          trade finance. Four products, each one built to show how it reached its answer.
        </p>
        <div className="hero-fact hc-rise" style={{ animationDelay: '920ms' }}>
          <b className="grad">CO.LAB Q</b>
          <span>One of four startups in the first cohort of Chattanooga’s quantum accelerator, 2026</span>
        </div>
        <div className="btn-row hc-rise" style={{ animationDelay: '960ms' }}>
          <button className="primary" onClick={() => goTo('products')}>
            See the products <ArrowIcon />
          </button>
          <Link className="secondary" to="/about">About Kottackal</Link>
        </div>
      </div>
    )
  }
  return (
    <div className="hero-copy">
      <p className="eyebrow hc-fade" style={{ animationDelay: '300ms' }}>{s.tag}</p>
      <h2 className="hero-product-name" aria-label={s.name}>
        <span className="hl"><Words text={s.name} start={340} /></span>
      </h2>
      <p className="hl hl-sub hero-tagline"><Words text={(s.biz ?? s).headline} start={460} /></p>
      <p className="hero-lede hc-rise" style={{ animationDelay: '820ms' }}>{(s.biz ?? s).summary}</p>
      <div className="btn-row hc-rise" style={{ animationDelay: '900ms' }}>
        <Link className="primary" to={`/products/${s.slug}`}>See {s.name} <ArrowIcon /></Link>
        <button className="secondary" onClick={() => goTo('contact')}>Talk to the team</button>
      </div>
    </div>
  )
}

/* The leaving slide's copy is inert the moment it starts to exit: Tab and screen readers
   never land on a button that is fading out underneath the new slide. */
function CopyWrap({ children }) {
  const present = useIsPresent()
  return (
    <motion.div
      className="hero-copy-wrap"
      inert={present ? undefined : ''}
      aria-hidden={present ? undefined : true}
      variants={{
        enter: { opacity: 1 },
        center: { opacity: 1, transition: { duration: 0.2 } },
        exit: { opacity: 0, pointerEvents: 'none', transition: { duration: 0.14 } },
      }}
    >
      {children}
    </motion.div>
  )
}

export default function HeroCarousel({ goTo }) {
  const [[index, dir], setState] = useState([0, 1])
  const [paused, setPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [reduce, setReduce] = useState(false)
  const drag = useRef(null)
  const trackRef = useRef(null)

  const n = HERO_SLIDES.length
  const go = useCallback((next, d) => setState(([i]) => [((next % n) + n) % n, d ?? (next > i ? 1 : -1)]), [n])
  const next = useCallback(() => setState(([i]) => [(i + 1) % n, 1]), [n])
  const prev = useCallback(() => setState(([i]) => [(i - 1 + n) % n, -1]), [n])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduce(mq.matches)
    const onVis = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  const holding = paused || hover || hidden || reduce

  /* swipe: track 1:1 while the finger is down, decide on release by distance OR velocity */
  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' || drag.current) return
    drag.current = { x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, axis: null }
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.axis) d.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
    if (d.axis !== 'x') return
    d.dx = dx
    trackRef.current.style.transition = 'none'
    trackRef.current.style.transform = `translate3d(${dx}px,0,0)`
  }
  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (!d || d.axis !== 'x') return
    const velocity = Math.abs(d.dx) / (performance.now() - d.t)
    const el = trackRef.current
    el.style.transition = 'transform 320ms cubic-bezier(0.23, 1, 0.32, 1)'
    el.style.transform = 'translate3d(0,0,0)'
    if (Math.abs(d.dx) > 70 || velocity > 0.45) (d.dx < 0 ? next : prev)()
  }

  const onKey = (e) => {
    if (e.key === 'ArrowRight') next()
    if (e.key === 'ArrowLeft') prev()
  }

  const s = HERO_SLIDES[index]

  return (
    <section
      id="home"
      className="hero"
      data-enter
      aria-roledescription="carousel"
      aria-label="Kottackal and its products"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onKeyDown={onKey}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div className="hero-track" ref={trackRef}>
        <AnimatePresence initial={false} custom={dir}>
          <motion.div
            key={index}
            className={`hero-slide ${s.theme}`}
            custom={dir}
            variants={{
              enter: (d) => ({ clipPath: reduce ? 'inset(0% 0% 0% 0%)' : d > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)', opacity: reduce ? 0 : 1, zIndex: 2 }),
              center: { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, zIndex: 2, transition: { duration: reduce ? 0.25 : 1.1, ease: WIPE } },
              exit: { zIndex: 1, opacity: reduce ? 0 : 1, transition: { duration: reduce ? 0.25 : 1.1 } },
            }}
            initial="enter"
            animate="center"
            exit="exit"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${n}: ${LABELS[index]}`}
          >
            <motion.div
              className="hero-slide-media"
              custom={dir}
              variants={{
                enter: (d) => ({ transform: reduce ? 'translateX(0%)' : `translateX(${d * 8}%)` }),
                center: { transform: 'translateX(0%)', transition: { duration: 1.3, ease: WIPE } },
                exit: (d) => ({ transform: reduce ? 'translateX(0%)' : `translateX(${-d * 14}%)`, transition: { duration: 1.1, ease: WIPE } }),
              }}
            >
              <img {...img(s.image, '(max-aspect-ratio: 16/9) 178vh, 100vw')} alt="" className="kb" />
              {s.theme === 'quantum' && <span className="hero-tint" aria-hidden="true" />}
            </motion.div>
            <div className="hero-slide-fade" />
            <CopyWrap>
              <SlideCopy s={s} goTo={goTo} />
            </CopyWrap>
          </motion.div>
        </AnimatePresence>
      </div>

      <button className="hero-nav prev" aria-label="Previous slide" onClick={prev}>
        <ArrowIcon style={{ transform: 'rotate(180deg)' }} />
      </button>
      <button className="hero-nav next" aria-label="Next slide" onClick={next}>
        <ArrowIcon />
      </button>

      {/* keyed by slide: each slide brings its own statement, lines rising in after the wipe */}
      <div className="hero-caption" aria-hidden="true" key={`cap-${index}`} data-holding={holding} data-tone={s.tone ?? 'light'}>
        <span className="cap-index">
          <b>{String(index + 1).padStart(2, '0')}</b> / {String(n).padStart(2, '0')}
          <span className="cap-name">{LABELS[index]}</span>
        </span>
        <p>
          {s.caption.map((line, i) => (
            <span className="cap-line" key={i}>
              <span style={{ animationDelay: `${380 + i * 70}ms` }}>{line}</span>{' '}
            </span>
          ))}
        </p>
        <span className="rule" />
      </div>

      <div className="hero-rail" data-holding={holding}>
        {LABELS.map((label, i) => (
          <button
            key={label}
            className="rail-item"
            data-state={i === index ? 'active' : i < index ? 'done' : 'todo'}
            onClick={() => go(i)}
            aria-label={`Show ${label}`}
            aria-current={i === index ? 'true' : undefined}
          >
            <span className="rail-label">{label}</span>
            <span className="rail-bar">
              {i === index && (
                <i
                  key={`${index}-fill`}
                  style={{ animationDuration: `${SLIDE_MS}ms` }}
                  onAnimationEnd={next}
                />
              )}
            </span>
          </button>
        ))}
        <button className="rail-pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}>
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
      </div>
    </section>
  )
}
