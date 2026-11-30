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
        <p>Want the detail behind this? The team will walk you through it.</p>
        <Link className="primary" to="/" state={{ scrollTo: 'contact' }}>Get in touch <ArrowIcon /></Link>
      </Reveal>
    </article>
  )
}
