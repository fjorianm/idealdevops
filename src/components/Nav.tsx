import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { DoveMark } from './Dove'
import { NAV_LINKS } from '../data'

// Used on the homepage and the gallery. Section links scroll within the homepage;
// from any other page they route home first, then scroll.
export function Nav() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const onHome = pathname === '/'

  function goToSection(id: string) {
    setOpen(false)
    if (onHome) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate('/', { state: { scrollTo: id } })
    }
  }

  function goHomeTop() {
    setOpen(false)
    if (onHome) window.scrollTo({ top: 0, behavior: 'smooth' })
    else navigate('/')
  }

  return (
    <nav>
      <div className="wrap nav-inner">
        <Link to="/" className="logo load ld1" onClick={goHomeTop}>
          <DoveMark />
          Ideal<span className="lime">DevOps</span>
        </Link>
        <div className={`nav-links load ld2 ${open ? 'open' : ''}`}>
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault()
                goToSection(link.id)
              }}
            >
              {link.label}
            </a>
          ))}
          <Link to="/templates" onClick={() => setOpen(false)}>
            ~/templates
          </Link>
          <Link to="/growth" onClick={() => setOpen(false)}>
            ~/growth
          </Link>
          <a
            href="#contact"
            className="btn nav-cta"
            onClick={(e) => {
              e.preventDefault()
              goToSection('contact')
            }}
          >
            Start a project →
          </a>
        </div>
        <button
          className="nav-toggle"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          ☰
        </button>
      </div>
    </nav>
  )
}
