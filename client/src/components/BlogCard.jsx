import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowIcon, CalendarIcon } from '../icons.jsx'

const fmt = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default function BlogCard({ post }) {
  return (
    <motion.div whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}>
      <Link className={`blog-card ${post.theme}`} to={`/blog/${post.slug}`}>
        <div className="blog-card-art" style={{ backgroundImage: `url(${post.image})` }} />
        <div className="blog-card-body">
          <p className="eyebrow">{post.category}</p>
          <h3>{post.title}</h3>
          <p>{post.excerpt}</p>
          <div className="blog-meta">
            <span><CalendarIcon /> {fmt(post.date)}</span>
            <span className="read-more">Read <ArrowIcon /></span>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
