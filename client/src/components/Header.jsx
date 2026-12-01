import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { NAV, PRODUCTS } from '../data.js'
import { ArrowIcon } from '../icons.jsx'
import logoMark from '../assets/logo-mark.png'

export function useGoToSection() {
  const location = useLocation()
  const navigate = useNavigate()
  return (id) => {
    if (location.pathname === '/') document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    else navigate('/', { state: { scrollTo: id } })
  }
}

export default function Header() {
  const location = useLocation()
  const goToSection = useGoToSection()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => setOpen(false), [location.pathname])
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const go = (item) => { setOpen(false); goToSection(item.id) }

  return (
    <>
      <header className="site-header" data-scrolled={scrolled || open}>
        <Link
          className="logo"
          to="/"
          aria-label="Kottackal Business Solutions, home"
          onClick={() => {
            setOpen(false)
            if (location.pathname === '/') window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        >
          <img className="mark" src={logoMark} alt="" width="17" height="32" />
          <span className="wordmark">
            Kottackal
            <small>BUSINESS SOLUTIONS</small>
          </span>
        </Link>

        <nav aria-label="Main">
          {NAV.map((item) =>
            item.type === 'route' ? (
              <Link key={item.label} to={item.path} aria-current={location.pathname.startsWith(item.path) ? 'page' : undefined}>{item.label}</Link>
            ) : (
              <button key={item.label} onClick={() => go(item)}>{item.label}</button>
            )
          )}
        </nav>

        <div className="actions">
          <button className="primary" onClick={() => goToSection('contact')}>
            Get in touch <ArrowIcon />
          </button>
          <button className="menu-toggle" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            <i /><i />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            initial={{ opacity: 0, transform: 'translateY(-12px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)', transition: { duration: 0.24, ease: [0.23, 1, 0.32, 1] } }}
            exit={{ opacity: 0, transform: 'translateY(-8px)', transition: { duration: 0.16, ease: [0.23, 1, 0.32, 1] } }}
          >
            <nav aria-label="Menu">
              {NAV.map((item) =>
                item.type === 'route' ? (
                  <Link key={item.label} to={item.path}>{item.label}</Link>
                ) : (
                  <button key={item.label} onClick={() => go(item)}>{item.label}</button>
                )
              )}
            </nav>
            <ul>
              {PRODUCTS.map((p) => (
                <li key={p.slug}><Link to={`/products/${p.slug}`} style={{ '--c': p.color }}>{p.name}</Link></li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
