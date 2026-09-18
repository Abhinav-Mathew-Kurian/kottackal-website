import { Link, useParams, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PRODUCTS } from '../data.js'
import { ArrowIcon } from '../icons.jsx'
import Reveal, { Stagger, StaggerItem } from '../components/Reveal.jsx'
import VideoEmbed from '../components/VideoEmbed.jsx'

export default function ProductDetail() {
  const { slug } = useParams()
  const index = PRODUCTS.findIndex((p) => p.slug === slug)
  if (index === -1) return <Navigate to="/" replace />

  const product = PRODUCTS[index]
  const next = PRODUCTS[(index + 1) % PRODUCTS.length]

  return (
    <>
      <section className={`product-hero ${product.theme}`}>
        <div className="product-hero-image" style={{ backgroundImage: `url(${product.image})` }} />
        <div className="product-hero-fade" />
        <div className="product-hero-copy">
          <Link className="back-link" to="/" state={{ scrollTo: 'products' }}>
            <ArrowIcon style={{ transform: 'rotate(180deg)' }} /> All products
          </Link>
          <p className="eyebrow">{product.tag}</p>
          <h1>{product.name}</h1>
          <p className="lede">{product.headline}</p>
          <div className="chips">
            {product.tags.map((t) => <span key={t}>{t}</span>)}
          </div>
        </div>
      </section>

      <section className="product-body">
        <Reveal className="product-intro">
          <p>{product.body}</p>
          <a className="primary" href="mailto:hello@kottackal.com">Talk to us about {product.name} <ArrowIcon /></a>
        </Reveal>

        <Reveal delay={0.1}>
          <VideoEmbed poster={product.image} title={`${product.name} walkthrough`} theme={product.theme} vimeoId={product.vimeoId} />
        </Reveal>

        <div className="steps-head">
          <Reveal><p className="eyebrow">HOW IT WORKS</p></Reveal>
          <Reveal delay={0.05}><h2>From input to outcome.</h2></Reveal>
        </div>

        <Stagger className="steps">
          {product.steps.map((s, i) => (
            <StaggerItem key={s.title}>
              <motion.div className={`step ${product.theme}`} whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}>
                <b>{String(i + 1).padStart(2, '0')}</b>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </motion.div>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal className={`product-next ${next.theme}`}>
          <div>
            <p className="eyebrow">NEXT PRODUCT</p>
            <h3>{next.name}</h3>
            <p>{next.headline}</p>
          </div>
          <Link className="round" to={`/products/${next.slug}`} aria-label={`View ${next.name}`}>
            <ArrowIcon />
          </Link>
        </Reveal>
      </section>
    </>
  )
}
