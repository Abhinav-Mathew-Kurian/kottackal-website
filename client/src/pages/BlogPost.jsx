import { Link, useParams, Navigate } from 'react-router-dom'
import { BLOG_POSTS, img } from '../data.js'
import { ArrowIcon, CalendarIcon } from '../icons.jsx'

const fmt = (d) => new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
const ext = { target: '_blank', rel: 'noopener noreferrer' }

export default function BlogPost() {
  const { slug } = useParams()
  const i = BLOG_POSTS.findIndex((p) => p.slug === slug)
  if (i === -1) return <Navigate to="/blog" replace />
  const post = BLOG_POSTS[i]
  const more = BLOG_POSTS.filter((p) => p.slug !== slug).slice(0, 3)

  const figure = (
    <figure className={`post-figure ${post.press ? 'is-press' : post.theme}`}>
      <img {...img(post.image, '(max-width: 900px) 100vw, 900px')} alt={post.press ? `${post.source.name} article: ${post.title.split(': ').pop()}` : ''} />
    </figure>
  )

  return (
    <article className="post">
      <header className="post-head">
        <Link className="back-link" to="/blog"><ArrowIcon style={{ transform: 'rotate(180deg)' }} /> All posts</Link>
        <p className="post-cat">{post.press ? 'In the press' : post.category}</p>
        <h1>{post.title}</h1>
        <p className="post-meta">
          <span><CalendarIcon /> {fmt(post.date)}</span>
          {post.source && <span>{post.source.name}{post.source.author ? ` · ${post.source.author}` : ''}</span>}
        </p>
      </header>

      <div className="post-wrap">
        {post.press ? <a className="post-shot" href={post.source.url} {...ext} aria-label={`Read the article on ${post.source.name}`}>{figure}</a> : figure}

        <div className="post-body">
          <p className="post-lede">{post.excerpt}</p>
          {post.pull && (
            <blockquote className="post-pull">
              <p>{post.pull}</p>
              <cite>{post.source.name}</cite>
            </blockquote>
          )}
          {(post.body || []).map((para, k) => <p key={k}>{para}</p>)}
          {post.quote && (
            <blockquote className="post-quote">
              <p>“{post.quote.text}”</p>
              <cite>{post.quote.by}</cite>
            </blockquote>
          )}
          <div className="post-actions">
            {post.source && <a className="primary" href={post.source.url} {...ext}>Read on {post.source.name} <ArrowIcon /></a>}
            <Link className="secondary" to="/" state={{ scrollTo: 'contact' }}>Talk to the team</Link>
          </div>
        </div>
      </div>

      <aside className="post-more" aria-label="More posts">
        <p className="post-cat">More from the blog</p>
        <ul>
          {more.map((p) => (
            <li key={p.slug}>
              <Link to={`/blog/${p.slug}`}>
                <span className="post-more-cat">{p.press ? 'In the press' : p.category}</span>
                <span className="post-more-t">{p.title}</span>
                <ArrowIcon />
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </article>
  )
}
