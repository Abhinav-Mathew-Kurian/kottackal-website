import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { PROOF, BLOG_POSTS, CONTACT_EMAIL } from '../data.js'
import { ArrowIcon } from '../icons.jsx'
import Reveal, { Stagger, StaggerItem } from '../components/Reveal.jsx'
import HeroCarousel from '../components/HeroCarousel.jsx'
import PartnerMarquee from '../components/PartnerMarquee.jsx'
import ProductShowcase from '../components/ProductShowcase.jsx'
import TrustQBand from '../components/TrustQBand.jsx'
import CryptoScanBand from '../components/CryptoScanBand.jsx'
import TeamGrid from '../components/TeamGrid.jsx'
import BlogCard from '../components/BlogCard.jsx'
import EvidenceFlow from '../components/EvidenceFlow.jsx'
import ContactForm from '../components/ContactForm.jsx'
import IntelligenceLayer from '../components/IntelligenceLayer.jsx'

export default function Home() {
  const [active, setActive] = useState(0)
  const location = useLocation()
  const navigate = useNavigate()

  const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  useEffect(() => {
    const target = location.state?.scrollTo
    if (target) {
      requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView())
      navigate('.', { replace: true, state: {} })
    }
  }, [location.state])

  return (
    <>
      <HeroCarousel goTo={goTo} />
      <PartnerMarquee />

      <section id="products" className="products">
        <div className="products-head-row">
          <Reveal className="products-head">
            <p className="eyebrow">OUR PRODUCTS</p>
            <h2>Different{' '}<br />domains.{' '}<br /><em>A common{' '}<br />purpose.</em></h2>
            <p>Four products, each built for a field where a wrong answer is expensive, and each one shows how it reached its answer.</p>
          </Reveal>
          <div className="products-visual">
            <EvidenceFlow active={active} onSelect={setActive} />
          </div>
        </div>

        <ProductShowcase active={active} setActive={setActive} />
      </section>

      <TrustQBand />
      <CryptoScanBand goTo={goTo} />

      <section id="why" className="why">
        <div className="why-intro">
          <Reveal className="why-copy">
            <p className="eyebrow">OUR INTELLIGENCE LAYER</p>
            <h2>Trusted Intelligence<br />for <em>real-world decisions.</em></h2>
            <p>
              Every product runs on the same layer: domain knowledge, verifiable evidence and
              calibrated confidence, so each answer arrives with the reasons behind it.
            </p>
            <div className="btn-row">
              <Link className="primary" to="/about">How we work <ArrowIcon /></Link>
            </div>
          </Reveal>
          <Reveal y={0} className="intel-reveal intel-card"><IntelligenceLayer /></Reveal>
        </div>
      </section>

      <section className="impact">
        <div className="impact-head">
          <p className="eyebrow">RESULTS SO FAR</p>
        </div>
        <Reveal><h2>What the products have shown.</h2></Reveal>
        <div className="stats">
          {PROOF.map((p) => (
            <p key={p.label}>
              <b>{p.text}</b>
              {p.label}
            </p>
          ))}
        </div>
      </section>

      <section className="team-teaser">
        <Reveal className="team-head">
          <p className="eyebrow">OUR TEAM</p>
          <h2>The people behind the systems.</h2>
          <p>A small team, with a lead for each product line.</p>
        </Reveal>
        <TeamGrid limit={3} />
        <div className="section-cta">
          <Link className="secondary" to="/about">Meet the full team <ArrowIcon /></Link>
        </div>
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
        <div className="section-cta">
          <Link className="secondary" to="/blog">Read all posts <ArrowIcon /></Link>
        </div>
      </section>

      <section id="contact" className="contact">
        <Reveal className="contact-copy">
          <p className="eyebrow">WORK WITH US</p>
          <h2>Have a project, partnership or role in mind?</h2>
          <p className="contact-lede">Utilities, hospitals, banks and research partners: tell us what has to go right, and we will show you how we would check it.</p>
          <p className="contact-direct">Prefer email? <a className="contact-mail" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
        </Reveal>
        <div className="contact-side">
          <ContactForm />
        </div>
      </section>
    </>
  )
}
