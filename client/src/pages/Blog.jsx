import { BLOG_POSTS } from '../data.js'
import Reveal, { Stagger, StaggerItem } from '../components/Reveal.jsx'
import BlogCard from '../components/BlogCard.jsx'

export default function Blog() {
  return (
    <section className="blog">
      <Reveal className="blog-head">
        <p className="eyebrow">OUR BLOG</p>
        <h1>Ideas, notes,<br />and field reports.</h1>
        <p>Writing from inside the build — what we&rsquo;re learning across healthcare, trade finance, energy, and everything in between.</p>
      </Reveal>

      <Stagger className="blog-grid">
        {BLOG_POSTS.map((post) => (
          <StaggerItem key={post.slug}>
            <BlogCard post={post} />
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  )
}
