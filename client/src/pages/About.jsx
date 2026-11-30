import { Link } from 'react-router-dom'
import { PROOF, PARTNERS, heroImage } from '../data.js'
import { ArrowIcon } from '../icons.jsx'
import Reveal from '../components/Reveal.jsx'
import FeatureGrid from '../components/FeatureGrid.jsx'
import TeamGrid from '../components/TeamGrid.jsx'

export default function About() {
  return (
    <>
      <section className="page-hero about-hero">
        <div className="page-hero-image" style={{ backgroundImage: `url(${heroImage})` }} />
        <div className="page-hero-fade" />
        <Reveal className="page-hero-copy">
          <p className="eyebrow">ABOUT KOTTACKAL</p>
          <h1>Applied technology,<br />built with intent.</h1>
          <p className="lede">
            We&rsquo;re a small, technically serious team building deep products in
            healthcare, trade finance, and energy infrastructure — from Kerala, for the world.
          </p>
        </Reveal>
      </section>

      <section className="story">
        <Reveal className="story-copy">
          <p className="eyebrow">OUR STORY</p>
          <h2>Real problems deserve real systems, not demos.</h2>
          <p>
            Kottackal Business Solutions started from a simple frustration: too much of what gets
            called &ldquo;AI&rdquo; or &ldquo;blockchain&rdquo; in high-stakes industries is thin — a prototype dressed
            up for a pitch deck. We build the opposite. Every product we ship is designed to hold up
            under real regulatory, operational, and adversarial pressure, in domains where getting it
            wrong has real consequences.
          </p>
          <p>
            That means deep domain research before a line of code is written, technology chosen because
            it solves a specific problem rather than because it&rsquo;s trending, and a product discipline
            that treats &ldquo;production-grade&rdquo; as the starting bar, not the finish line.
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
          <Reveal><h2>Engineering outcomes<br />that last.</h2></Reveal>
          <Reveal delay={0.08}><p>We combine domain knowledge, modern technology, and product discipline to solve complex, high-stakes problems.</p></Reveal>
        </div>
        <FeatureGrid />
      </section>

      <section className="team">
        <Reveal className="team-head">
          <p className="eyebrow">MEET THE TEAM</p>
          <h2>The people behind the systems.</h2>
          <p>A small team, spread across each product line. Full profiles are on their way — for now, here&rsquo;s the shape of the team.</p>
        </Reveal>

        <TeamGrid />
      </section>

      <Reveal as="section" className="about-cta">
        <div>
          <p className="eyebrow">LET&rsquo;S TALK</p>
          <h2>Have a project, partnership, or role in mind?</h2>
        </div>
        <Link className="primary" to="/" state={{ scrollTo: 'contact' }}>Get in touch <ArrowIcon /></Link>
      </Reveal>
    </>
  )
}
