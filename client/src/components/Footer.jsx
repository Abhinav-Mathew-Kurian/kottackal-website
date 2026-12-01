import { Link } from 'react-router-dom'
import { NAV, PRODUCTS, CREDITS, CREDITS_FULL, CONTACT_EMAIL } from '../data.js'
import { PinIcon, MailIcon } from '../icons.jsx'
import { useGoToSection } from './Header.jsx'
import logoMark from '../assets/logo-mark.png'

export default function Footer() {
  const goToSection = useGoToSection()

  return (
    <footer>
      <div className="foot-top">
        <div className="foot-brand">
          <div className="logo static">
            <img className="mark" src={logoMark} alt="" width="17" height="32" />
            <span className="wordmark">Kottackal<small>BUSINESS SOLUTIONS</small></span>
          </div>
          <span><PinIcon /> Thiruvananthapuram, Kerala, India</span>
          <a href={`mailto:${CONTACT_EMAIL}`}><MailIcon /> {CONTACT_EMAIL}</a>
        </div>

        <nav className="foot-nav" aria-label="Footer">
          {NAV.map((item) =>
            item.type === 'route' ? (
              <Link key={item.label} to={item.path}>{item.label}</Link>
            ) : (
              <button key={item.label} onClick={() => goToSection(item.id)}>{item.label}</button>
            )
          )}
        </nav>

        <ul className="foot-products">
          {PRODUCTS.map((p) => (
            <li key={p.slug}><Link to={`/products/${p.slug}`} style={{ '--c': p.color }}>{p.name}</Link></li>
          ))}
        </ul>
      </div>

      <div className="foot-word" aria-hidden="true">KOTTACKAL</div>

      <div className="foot-bottom">
        <span>© 2026 Kottackal Business Solutions. All rights reserved.</span>
        <span className="foot-credits" title={CREDITS_FULL}>{CREDITS}</span>
      </div>
    </footer>
  )
}
