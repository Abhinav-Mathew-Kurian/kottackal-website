import { Link } from 'react-router-dom'
import { PROOF, PARTNERS, heroImage } from '../data.js'
import { ArrowIcon } from '../icons.jsx'
import Reveal from '../components/Reveal.jsx'
import FeatureGrid from '../components/FeatureGrid.jsx'

export default function About() {
  return (
    <>
      <section className="page-hero about-hero">
        <div className="page-hero-image" style={{ backgroundImage: `url(${heroImage})` }} />
        <div className="page-hero-fade" />
        <Reveal className="page-hero-copy">
          <p className="eyebrow">ABOUT KOTTACKAL</p>
          <h1>Useful technology,<br />built with care.</h1>
          <p className="lede">
            We&rsquo;re a small team in Kerala building software for hospitals, power grids, energy
            and trade: places where a mistake costs far more than a bad demo.
          </p>
        </Reveal>
      </section>

      <section className="story">
        <Reveal className="story-copy">
          <p className="eyebrow">OUR STORY</p>
          <h2>Real problems deserve real systems, not demos.</h2>
          <p>
            Kottackal began with something that kept bothering us. In healthcare, energy and trade,
            a lot of what gets sold as &ldquo;AI&rdquo; or &ldquo;blockchain&rdquo; looks great in a pitch
            deck and falls apart the moment it meets a real hospital, a real grid or a real bank.
            We wanted to build the other kind: products that keep working when regulators, daily
            operations and attackers all push on them at once.
          </p>
          <p>
            So we start by listening. We sit with the people who do the work and learn their world
            before we write any code. We pick technology because it fixes a specific problem, not
            because it&rsquo;s in the news. And we treat &ldquo;ready for real use&rdquo; as the place a
            product starts, not a finish line we hope to reach.
          </p>
        </Reveal>
        <Reveal delay={0.1} className="story-stats">
          {PROOF.slice(0, 3).map((p) => (
            <div key={p.label}>
              <b>{p.text ?? `${p.value}${p.suffix || ''}`}</b>
              <span>{p.label}</span>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="why">
        <Reveal><p className="eyebrow">WHAT WE VALUE</p></Reveal>
        <div className="why-head">
          <Reveal><h2>Work that holds up,<br />year after year.</h2></Reveal>
          <Reveal delay={0.08}><p>Understand the field first, use the tools that fit, and stay with it until it works for the people using it.</p></Reveal>
        </div>
        <FeatureGrid />
      </section>

      <Reveal as="section" className="about-cta">
        <div>
          <p className="eyebrow">LET&rsquo;S TALK</p>
          <h2>Have a project, a partnership or a role in mind? We&rsquo;d love to hear about it.</h2>
        </div>
        <Link className="primary" to="/" state={{ scrollTo: 'contact' }}>Get in touch <ArrowIcon /></Link>
      </Reveal>
    </>
  )
}
