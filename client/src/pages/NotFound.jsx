import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowIcon } from '../icons.jsx'

/* Any address the site does not have: say so plainly and offer a way on. */
export default function NotFound() {
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  return (
    <section className="not-found">
      <p className="eyebrow">PAGE NOT FOUND</p>
      <h1>This page doesn&rsquo;t exist.</h1>
      <p>The link may be old or mistyped. Everything we do starts from the home page.</p>
      <div className="not-found-actions">
        <Link className="primary" to="/">Go to the home page <ArrowIcon /></Link>
        <Link className="secondary" to="/blog">Read the blog</Link>
      </div>
    </section>
  )
}
