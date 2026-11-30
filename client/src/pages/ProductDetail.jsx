import { Fragment } from 'react'
import { Link, useParams, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PRODUCTS, CONTACT_EMAIL, img } from '../data.js'
import { ArrowIcon } from '../icons.jsx'
import Reveal, { Stagger, StaggerItem } from '../components/Reveal.jsx'
import ProductStory from '../components/ProductStories.jsx'
import QuantumGrid from '../components/QuantumGrid.jsx'
import SystemDiagram from '../components/SystemDiagram.jsx'
import { InstrumentChrome, Decode, spotlight } from '../components/Instrument.jsx'
import TechDeepDive from '../components/TechDeepDive.jsx'

export default function ProductDetail() {
  const { slug } = useParams()
  const index = PRODUCTS.findIndex((p) => p.slug === slug)
  if (index === -1) return <Navigate to="/" replace />

  const product = PRODUCTS[index]
  const next = PRODUCTS[(index + 1) % PRODUCTS.length]

  return (
    <>
      <section className={`phero ${product.theme}`} style={{ '--c': product.color }}>
        <div className="phero-top">
          <div className="phero-copy">
            <Link className="back-link" to="/" state={{ scrollTo: 'products' }}>
              <ArrowIcon style={{ transform: 'rotate(180deg)' }} /> All products
            </Link>
            <p className="eyebrow phero-tag hc-fade" style={{ animationDelay: '120ms' }}>{product.tag}</p>
            <h1 className="phero-name" aria-label={product.name}>
              <span className="hl">
                {product.name.split(' ').map((w, i) => (
                  <Fragment key={i}><span className="hw"><span style={{ animationDelay: `${160 + i * 70}ms` }}>{w}</span></span>{' '}</Fragment>
                ))}
              </span>
            </h1>
            <p className="phero-line hc-rise" style={{ animationDelay: '420ms' }}>{product.headline}</p>
            <div className="btn-row hc-rise" style={{ animationDelay: '520ms' }}>
              <a className="primary" href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(product.name)}`}>Talk to us about {product.name} <ArrowIcon /></a>
              <a className="secondary" href="#deep-dive">Read the deep dive</a>
            </div>
          </div>
          {product.heroArt === 'story' ? (
            <div className="phero-photo phero-story">
              <ProductStory slug={product.slug} />
            </div>
          ) : (
            <figure className="phero-photo">
              <img {...img(product.pageImage ?? product.image, '(max-width: 900px) 100vw, 50vw')} alt="" />
              {product.theme === 'quantum' && <span className="hero-tint" aria-hidden="true" />}
            </figure>
          )}
        </div>

        {product.metrics && (
          <dl className="phero-readout" style={{ '--n': product.metrics.length }}>
            {product.metrics.map(([v, l], i) => (
              <div key={v} className="hc-rise" style={{ animationDelay: `${640 + i * 80}ms` }}>
                <dt><Decode text={v} play duration={700} /></dt>
                <dd>{l}</dd>
              </div>
            ))}
          </dl>
        )}

        <p className="phero-spec hc-fade" style={{ animationDelay: '900ms' }}>
          {product.tags.map((t) => <span key={t}>{t}</span>)}
        </p>
      </section>

      <section className="product-body" style={{ '--c': product.color }}>
        <div className="product-intro">
          <Reveal className="product-intro-copy">
            <p>{product.body}</p>
          </Reveal>
          {product.heroArt !== 'story' && (
            <Reveal y={0} className="product-art-panel">
              <ProductStory slug={product.slug} />
            </Reveal>
          )}
        </div>

        <section className="sysmap" aria-labelledby="sysmap-h">
          <div className="sec-head">
            <p className="eyebrow">SYSTEM MAP</p>
            <h2 id="sysmap-h">How {product.name} runs, end to end.</h2>
          </div>
          <p className="sysmap-hint" aria-hidden="true">Swipe to follow the flow →</p>
          <div className="sysmap-frame inst" onPointerMove={spotlight}>
            <InstrumentChrome />
            <SystemDiagram slug={product.slug} />
          </div>
        </section>

        <div className="steps-head">
          <p className="eyebrow">HOW IT WORKS</p>
          <h2>From input to outcome.</h2>
        </div>

        <Stagger className="steps">
          {product.steps.map((s, i) => (
            <StaggerItem key={s.title}>
              <div className={`step ${product.theme}`}>
                <b>{String(i + 1).padStart(2, '0')}</b>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>

        <dl className="product-facts">
          {product.facts.map(([v, l]) => (
            <div key={v}>
              <dt>{v}</dt>
              <dd>{l}</dd>
            </div>
          ))}
        </dl>

        {product.quantum && (
          <section className="q-core" id="engineering" aria-labelledby="q-core-h">
            <div className="sec-head">
              <p className="eyebrow">THE Q IN {product.name}</p>
              <h2 id="q-core-h">The Q is quantum.</h2>
              <p>{product.quantum.lede}</p>
            </div>
            <div className="q-core-grid">
              <div className="q-grid-panel">
                <QuantumGrid />
              </div>
              <ol className="q-layers">
                {product.quantum.layers.map((l) => (
                  <li key={l.name}>
                    <p className="stack-spec">{l.spec}</p>
                    <h3>{l.name}</h3>
                    <p>{l.body}</p>
                  </li>
                ))}
              </ol>
            </div>
            <p className="q-hardware"><span className="q-live" aria-hidden="true" />{product.quantum.hardware}</p>
          </section>
        )}

        {product.stack && (
          <section className="stack-sec" id={product.quantum ? undefined : 'engineering'} aria-labelledby="stack-h">
            <div className="sec-head">
              <p className="eyebrow">UNDER THE HOOD</p>
              <h2 id="stack-h">The engineering inside {product.name}.</h2>
            </div>
            <div className="stack-grid">
              {product.stack.map((m) => (
                <article key={m.name} className="stack-card inst" onPointerMove={spotlight}>
                  <InstrumentChrome />
                  <p className="stack-spec"><Decode text={m.spec} hover /></p>
                  <h3>{m.name}</h3>
                  <p>{m.body}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        <TechDeepDive product={product} />

        {product.image2 && (
          <motion.figure
            className="product-photo"
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 1.1, ease: [0.77, 0, 0.175, 1] }}
          >
            <img {...img(product.image2, '(max-width: 1180px) 100vw, 1180px')} alt="" loading="lazy" />
          </motion.figure>
        )}

        <div className="product-close">
          <p>Want {product.name} running on your own systems?</p>
          <a className="primary" href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(product.name)}`}>Talk to us about {product.name} <ArrowIcon /></a>
        </div>

        <Link className={`product-next ${next.theme}`} to={`/products/${next.slug}`} style={{ '--c': next.color }}>
          <img {...img(next.image, '(max-width: 1180px) 100vw, 1180px')} alt="" loading="lazy" />
          <div>
            <p className="eyebrow" style={{ color: `color-mix(in srgb, ${next.color} 60%, #fff)` }}>NEXT PRODUCT</p>
            <p className="next-name">{next.name}</p>
            <p>{(next.biz ?? next).headline}</p>
          </div>
          <span className="round" aria-hidden="true"><ArrowIcon /></span>
        </Link>
      </section>
    </>
  )
}
