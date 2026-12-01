import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { NAV, PRODUCTS, CREDITS, CREDITS_FULL, CONTACT_EMAIL, OFFICES } from '../data.js'
import { ArrowIcon } from '../icons.jsx'
import { useGoToSection } from './Header.jsx'
import logoMark from '../assets/logo-mark-light.png'

/* local time at each office, refreshed on the minute */
function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let id
    const tick = () => {
      setNow(new Date())
      id = setTimeout(tick, 60000 - (Date.now() % 60000) + 50)
    }
    id = setTimeout(tick, 60000 - (Date.now() % 60000) + 50)
    return () => clearTimeout(id)
  }, [])
  return now
}

const timeIn = (date, tz) =>
  new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz }).format(date)

export default function Footer() {
  const goToSection = useGoToSection()
  const now = useClock()

  return (
    <footer className="site-foot">
      <div className="sf-lead">
        <div className="sf-brand">
          <div className="logo static">
            <img className="mark" src={logoMark} alt="" width="17" height="32" />
            <span className="wordmark">Kottackal<small>BUSINESS SOLUTIONS</small></span>
          </div>
          <p>Technology for people, industries and a cleaner tomorrow.</p>
        </div>
        <a className="sf-mail" href={`mailto:${CONTACT_EMAIL}`}>
          <span className="sf-kicker">Start a conversation</span>
          <span className="sf-mail-addr">{CONTACT_EMAIL}<ArrowIcon /></span>
        </a>
      </div>

      <div className="sf-grid">
        {OFFICES.map((o) => (
          <div className="sf-office" key={o.region}>
            <p className="sf-label">{o.region}</p>
            <p className="sf-entity">{o.entity}</p>
            <p className="sf-addr">{o.city}<br />{o.place}</p>
            <p className="sf-time">
              <span className="sf-dot" aria-hidden="true" />
              <time>{timeIn(now, o.tz)}</time> {o.tzLabel}
            </p>
          </div>
        ))}

        <nav className="sf-col" aria-label="Footer">
          <p className="sf-label">Explore</p>
          {NAV.map((item) =>
            item.type === 'route' ? (
              <Link key={item.label} to={item.path}>{item.label}</Link>
            ) : (
              <button key={item.label} onClick={() => goToSection(item.id)}>{item.label}</button>
            )
          )}
        </nav>

        <div className="sf-col">
          <p className="sf-label">Products</p>
          {PRODUCTS.map((p) => (
            <Link key={p.slug} to={`/products/${p.slug}`}>{p.name}</Link>
          ))}
        </div>
      </div>

      <div className="sf-word" aria-hidden="true">KOTTACKAL<i>.</i></div>

      <div className="sf-legal">
        <span>© 2026 Kottackal Business Solutions Pvt. Ltd. · Kottackal Technologies QFZ LLC</span>
        <span className="sf-credits" title={CREDITS_FULL}>{CREDITS}</span>
        <button className="sf-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          Back to top <ArrowIcon style={{ transform: 'rotate(-90deg)' }} />
        </button>
      </div>
    </footer>
  )
}
