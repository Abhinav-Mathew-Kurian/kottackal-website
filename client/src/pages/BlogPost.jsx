import { Link, useParams, Navigate } from 'react-router-dom'
import { BLOG_POSTS } from '../data.js'
import { ArrowIcon, CalendarIcon } from '../icons.jsx'
import Reveal from '../components/Reveal.jsx'

const fmt = (d) => new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

export default function BlogPost() {
  const { slug } = useParams()
  const post = BLOG_POSTS.find((p) => p.slug === slug)
  if (!post) return <Navigate to="/blog" replace />

  return (
    <article className="post">
      <section className={`post-hero ${post.theme}`}>
        <div className="post-hero-image" style={{ backgroundImage: `url(${post.image})` }} />
        <div className="post-hero-fade" />
        <Reveal className="post-hero-copy">
          <Link className="back-link" to="/blog">
            <ArrowIcon style={{ transform: 'rotate(180deg)' }} /> All posts
          </Link>
          <p className="eyebrow">{post.category}</p>
          <h1>{post.title}</h1>
          <span className="post-date"><CalendarIcon /> {fmt(post.date)}</span>
        </Reveal>
      </section>

      <Reveal className="post-body">
        <p className="lede">{post.excerpt}</p>
        <p>
          This is a placeholder for the full write-up on &ldquo;{post.title}.&rdquo; We&rsquo;re publishing
          longer field notes here as our products move from proof of concept to pilot — check back soon,
          or reach out if you&rsquo;d like to talk to the team directly about this one.
        </p>
        <Link className="primary" to="/" state={{ scrollTo: 'contact' }}>Get in touch <ArrowIcon /></Link>
      </Reveal>
    </article>
  )
}
