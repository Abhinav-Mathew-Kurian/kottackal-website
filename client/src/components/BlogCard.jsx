import { Link } from 'react-router-dom'
import { ArrowIcon, CalendarIcon } from '../icons.jsx'
import { img } from '../data.js'
import { InstrumentChrome, Decode, spotlight } from './Instrument.jsx'

const fmt = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default function BlogCard({ post }) {
  return (
    <Link className={`blog-card inst ${post.theme}`} to={`/blog/${post.slug}`} onPointerMove={spotlight}>
      <InstrumentChrome />
      <div className="blog-card-art">
        <img {...img(post.image, '(max-width: 900px) 100vw, 33vw')} alt="" loading="lazy" />
      </div>
      <div className="blog-card-body">
        <p className="eyebrow"><Decode text={post.press ? 'In the press' : post.category} hover /></p>
        <h3>{post.title}</h3>
        <p>{post.excerpt}</p>
        <div className="blog-meta">
          <span><CalendarIcon /> {fmt(post.date)}</span>
          <span className="read-more">{post.press ? post.source.name : 'Read'} <ArrowIcon /></span>
        </div>
      </div>
    </Link>
  )
}
