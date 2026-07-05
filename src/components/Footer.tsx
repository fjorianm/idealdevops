import { DoveMark } from './Dove'
import { CONTACT_EMAIL } from '../data'

export function Footer() {
  return (
    <footer>
      <div className="wrap foot-inner">
        <a href="#top" className="logo">
          <DoveMark />
          Ideal<span className="lime">DevOps</span>
        </a>
        <div className="foot-links">
          <a href="#services">Services</a>
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href={`mailto:${CONTACT_EMAIL}`}>Contact</a>
        </div>
        <div className="muted">© 2026 IdealDevOps · Toronto, ON</div>
      </div>
    </footer>
  )
}
