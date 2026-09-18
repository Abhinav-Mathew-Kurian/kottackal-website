import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PRODUCTS, HERO_SLIDES, STATS, BLOG_POSTS, earthImage } from '../data.js'
import { ArrowIcon } from '../icons.jsx'
import Reveal, { Stagger, StaggerItem } from '../components/Reveal.jsx'
import FeatureGrid from '../components/FeatureGrid.jsx'
import TeamGrid from '../components/TeamGrid.jsx'
import BlogCard from '../components/BlogCard.jsx'
import OrbitDiagram from '../components/OrbitDiagram.jsx'
import DnaHelix from '../components/DnaHelix.jsx'
import ParticleSwirl from '../components/ParticleSwirl.jsx'
import intelligenceLayerImage from '../assets/intelligence-layer.png'

const CARD_ART = { healthcare: DnaHelix, quantum: ParticleSwirl }

export default function Home() {
  const [hero, setHero] = useState(0)
  const location = useLocation()
  const navigate = useNavigate()

  const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  const nextHero = () => setHero((i) => (i + 1) % HERO_SLIDES.length)
  const prevHero = () => setHero((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)

  useEffect(() => {
    const id = setTimeout(nextHero, 5000)
    return () => clearTimeout(id)
  }, [hero])

  useEffect(() => {
    const target = location.state?.scrollTo
    if (target) {
      requestAnimationFrame(() => goTo(target))
      navigate('.', { replace: true, state: {} })
    }
  }, [location.state])

  return (
    <>
      <section id="home" className="hero">
        <div className="hero-track" style={{ transform: `translateX(-${hero * 100}%)` }}>
          {HERO_SLIDES.map((s, i) => (
            <div className={`hero-slide ${s.theme || ''}`} key={i}>
              <div className="hero-slide-image" style={{ backgroundImage: `url(${s.image})` }} />
              <div className="hero-slide-fade" />
              <div className="hero-copy">
                {s.kind === 'intro' ? (
                  <>
                    <p className="eyebrow">{s.eyebrow}</p>
                    <h1>
                      Applied<br />technology<br />for a more<br />
                      <strong>resilient tomorrow.</strong>
                    </h1>
                    <p>
                      Kottackal Business Solutions builds deep, technically serious products
                      across healthcare, trade finance, and energy infrastructure.
                    </p>
                    <div className="btn-row">
                      <button className="primary" onClick={() => goTo('products')}>
                        Explore our products <ArrowIcon />
                      </button>
                      <Link className="secondary" to="/about">Learn about us</Link>
                    </div>
                    <small>— THIRUVANANTHAPURAM, KERALA, INDIA</small>
                  </>
                ) : (
                  <>
                    <p className="eyebrow">{s.tag}</p>
                    <h1>
                      {s.name}<br />
                      <strong>{s.headline}</strong>
                    </h1>
                    <p>{s.body}</p>
                    <div className="btn-row">
                      <Link className="primary" to={`/products/${s.slug}`}>
                        Explore {s.name} <ArrowIcon />
                      </Link>
                      <Link className="secondary" to="/about">Learn about us</Link>
                    </div>
                    <small>— {s.tag}</small>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        <button className="hero-nav prev" aria-label="Previous slide" onClick={prevHero}>
          <ArrowIcon style={{ transform: 'rotate(180deg)' }} />
        </button>
        <button className="hero-nav next" aria-label="Next slide" onClick={nextHero}>
          <ArrowIcon />
        </button>

        <div className="hero-caption">
          <p>TECHNOLOGY<br />FOR PEOPLE,<br />INDUSTRIES<br />AND A CLEANER<br />TOMORROW.</p>
          <span className="rule" />
        </div>

        <div className="hero-numbers">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              className={i === hero ? 'active' : ''}
              aria-label={`Show slide ${i + 1}`}
              onClick={() => setHero(i)}
            >
              {String(i + 1).padStart(2, '0')}
            </button>
          ))}
          <span>BUILD<br />SOLVE<br />SCALE</span>
        </div>
      </section>

      <section id="products" className="products">
        <div className="products-head-row">
          <Reveal className="products-head">
            <p className="eyebrow">OUR PRODUCTS</p>
            <h2>Different<br />domains.<br /><em>A common<br />purpose.<span className="cursor" /></em></h2>
            <p>Four focused products.<br />Built for real-world impact.</p>
            <button className="scroll-cta" onClick={() => document.querySelector('.cards')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>
              <span className="round small"><ArrowIcon style={{ transform: 'rotate(90deg)' }} /></span>
              Explore our products
            </button>
          </Reveal>
          <motion.div
            className="products-visual"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2 }}
          >
            <OrbitDiagram />
          </motion.div>
        </div>

        <Stagger className="cards">
          {PRODUCTS.map((p) => {
            const Art = CARD_ART[p.theme]
            return (
              <StaggerItem key={p.name}>
                <motion.div whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}>
                  <Link className={`card ${p.theme}`} to={`/products/${p.slug}`}>
                    <div className="card-art" style={{ backgroundImage: `url(${p.image})` }} aria-hidden="true" />
                    {Art && <div className="card-art-overlay" aria-hidden="true"><Art /></div>}
                    <span className="card-arrow"><ArrowIcon /></span>
                    <div className="card-body">
                      <p className="eyebrow">{p.tag}</p>
                      <h3>{p.name}</h3>
                      <p>{p.headline}</p>
                      <p className="fine">{p.body}</p>
                      <div className="chips">
                        {p.tags.map((t) => <span key={t}>{t}</span>)}
                      </div>
                      <span className="card-explore">Explore {p.short} <ArrowIcon /></span>
                    </div>
                  </Link>
                </motion.div>
              </StaggerItem>
            )
          })}
        </Stagger>

        <div className="products-scrollbar">
          <span>ENGINEERING</span>
          <i />
          <span>FOUR DOMAINS. A BRIGHTER TOMORROW.</span>
        </div>
      </section>

      <section id="why" className="why">
        <div className="why-intro">
          <Reveal className="why-copy">
            <p className="eyebrow">OUR INTELLIGENCE LAYER</p>
            <h2>Trusted Intelligence<br />for <em>real-world decisions.</em></h2>
            <p>
              Our proprietary intelligence layer combines domain knowledge, verifiable evidence,
              and calibrated confidence to deliver outcomes you can trust.
            </p>
            <div className="btn-row">
              <Link className="primary dark" to="/about">Our approach <ArrowIcon /></Link>
              <button className="secondary" onClick={() => goTo('products')}>Explore products</button>
            </div>
          </Reveal>

          <motion.div
            className="intel-diagram-wrap"
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <img src={intelligenceLayerImage} alt="Trusted intelligence layer: domain knowledge, real-world data, regulations, research, and live signals feed into decision, confidence, and evidence layers, producing safer decisions, operational impact, and trust at scale." />
          </motion.div>
        </div>

        <FeatureGrid />

        <div className="why-bottombar">
          <span>KOTTACKAL BUSINESS SOLUTIONS</span>
          <i />
          <span>ENGINEERING A MORE RESILIENT TOMORROW.</span>
        </div>
      </section>

      <section className="team-teaser">
        <Reveal className="team-head">
          <p className="eyebrow">OUR TEAM</p>
          <h2>The people behind the systems.</h2>
          <p>A small team, spread across each product line.</p>
        </Reveal>
        <TeamGrid limit={3} />
        <Reveal delay={0.15} className="section-cta">
          <Link className="secondary" to="/about">Meet the full team <ArrowIcon /></Link>
        </Reveal>
      </section>

      <section className="blog-teaser">
        <Reveal className="blog-head">
          <p className="eyebrow">FROM THE BLOG</p>
          <h2>Ideas, notes, and field reports.</h2>
          <p>Writing from inside the build.</p>
        </Reveal>
        <Stagger className="blog-grid">
          {BLOG_POSTS.slice(0, 3).map((post) => (
            <StaggerItem key={post.slug}>
              <BlogCard post={post} />
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal delay={0.15} className="section-cta">
          <Link className="secondary" to="/blog">Read all posts <ArrowIcon /></Link>
        </Reveal>
      </section>

      <section className="impact">
        <div className="impact-glow" aria-hidden="true">
          <svg viewBox="0 0 1200 200" preserveAspectRatio="none">
            <defs>
              <linearGradient id="impactGlow" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#5b8dff" stopOpacity="0" />
                <stop offset="35%" stopColor="#5b8dff" stopOpacity=".9" />
                <stop offset="68%" stopColor="#8a5ef0" stopOpacity=".9" />
                <stop offset="100%" stopColor="#c65ef0" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0,150 C 250,150 300,20 620,20 C 900,20 950,110 1200,90" fill="none" stroke="url(#impactGlow)" strokeWidth="2.5" />
          </svg>
        </div>
        <div className="impact-head">
          <p className="eyebrow">EARLY IMPACT (ILLUSTRATIVE)</p>
          <small>These numbers are placeholders and to be confirmed.</small>
        </div>
        <Reveal><h2>Progress in motion.</h2></Reveal>
        <Stagger className="stats">
          {STATS.map(([n, label]) => (
            <StaggerItem key={label} as="p" y={16}>
              <b>{n}</b> {label}
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section id="contact" className="contact">
        <Reveal className="contact-copy">
          <p className="eyebrow">LET&rsquo;S BUILD WHAT&rsquo;S NEXT</p>
          <h2>Have a project, partnership<br />or role in mind?</h2>
          <p>We&rsquo;re always open to conversations with organizations and individuals who want to build meaningful, real-world solutions.</p>
          <div className="btn-row">
            <a className="primary" href="mailto:hello@kottackal.com">Contact us <ArrowIcon /></a>
            <button className="secondary" onClick={() => goTo('products')}>View our products</button>
          </div>
        </Reveal>
        <div className="globe-atmosphere" aria-hidden="true" />
        <div className="globe" style={{ backgroundImage: `url(${earthImage})` }} aria-hidden="true" />
        <div className="contact-tag">LOCAL ROOTS.<br />GLOBAL PROBLEMS.<br />REAL SOLUTIONS.</div>
      </section>
    </>
  )
}
