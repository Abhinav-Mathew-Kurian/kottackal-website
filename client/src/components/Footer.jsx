import { Link, useLocation, useNavigate } from 'react-router-dom'
import { NAV } from '../data.js'
import { PinIcon, MailIcon, PhoneIcon, LinkedInIcon, XIcon, YouTubeIcon } from '../icons.jsx'

export default function Footer() {
  const location = useLocation()
  const navigate = useNavigate()

  const goToSection = (id) => {
    if (location.pathname === '/') {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate('/', { state: { scrollTo: id } })
    }
  }

  return (
    <footer>
      <div className="foot-brand">
        <div className="logo static">
          <span className="mark">K</span>
          <span className="wordmark">Kottackal<small>BUSINESS SOLUTIONS</small></span>
        </div>
        <span><PinIcon /> Thiruvananthapuram, Kerala, India</span>
        <span><MailIcon /> hello@kottackal.com</span>
        <span><PhoneIcon /> +91 98765 43210</span>
      </div>

      <nav className="foot-nav">
        {NAV.map((item) =>
          item.type === 'route' ? (
            <Link key={item.label} to={item.path}>{item.label}</Link>
          ) : (
            <button key={item.label} onClick={() => goToSection(item.id)}>{item.label}</button>
          )
        )}
      </nav>

      <div className="social">
        <a href="#" aria-label="LinkedIn"><LinkedInIcon /></a>
        <a href="#" aria-label="X"><XIcon /></a>
        <a href="#" aria-label="YouTube"><YouTubeIcon /></a>
      </div>

      <div className="foot-bottom">
        <span>© 2026 Kottackal Business Solutions. All rights reserved.</span>
        <span>Applied Technology for a More Trusted Tomorrow.</span>
      </div>
    </footer>
  )
}
