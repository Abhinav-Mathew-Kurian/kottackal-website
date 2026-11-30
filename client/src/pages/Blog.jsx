import { useState } from 'react'
import { BLOG_POSTS } from '../data.js'
import BlogCard from '../components/BlogCard.jsx'

const label = (p) => (p.press ? 'In the press' : p.category)
const FILTERS = ['All', ...[...new Set(BLOG_POSTS.map(label))]]

export default function Blog() {
  const [f, setF] = useState('All')
  const posts = f === 'All' ? BLOG_POSTS : BLOG_POSTS.filter((p) => label(p) === f)
  const press = BLOG_POSTS.filter((p) => p.press)

  return (
    <section className="blog">
      <div className="blog-head">
        <p className="eyebrow">NEWS AND FIELD NOTES</p>
        <h1>In the press, and from the build.</h1>
        <p>Coverage of Kottackal and notes on what each product does.</p>
      </div>

      <ul className="press-strip" aria-label="Featured in">
        {press.map((p) => <li key={p.slug}>{p.source.name}</li>)}
      </ul>

      <div className="blog-filters" role="group" aria-label="Filter posts">
        {FILTERS.map((x) => (
          <button key={x} type="button" className="blog-chip" aria-pressed={f === x} onClick={() => setF(x)}>
            {x} <span>{x === 'All' ? BLOG_POSTS.length : BLOG_POSTS.filter((p) => label(p) === x).length}</span>
          </button>
        ))}
      </div>

      <div className="blog-grid">
        {posts.map((post) => <BlogCard key={post.slug} post={post} />)}
      </div>
    </section>
  )
}
