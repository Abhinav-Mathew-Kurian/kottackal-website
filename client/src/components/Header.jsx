import { Link, useLocation, useNavigate } from 'react-router-dom'
import { NAV } from '../data.js'
import { ArrowIcon } from '../icons.jsx'

export default function Header() {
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
    <header>
      <Link className="logo" to="/">
        <span className="mark">K</span>
        <span className="wordmark">
          Kottackal
          <small>BUSINESS SOLUTIONS</small>
        </span>
      </Link>

      <nav>
        {NAV.map((item) =>
          item.type === 'route' ? (
            <Link key={item.label} to={item.path}>{item.label}</Link>
          ) : (
            <button key={item.label} onClick={() => goToSection(item.id)}>{item.label}</button>
          )
        )}
      </nav>

      <div className="actions">
        <button className="primary" onClick={() => goToSection('contact')}>
          Get in touch <ArrowIcon />
        </button>
      </div>
    </header>
  )
}
