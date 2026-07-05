import { Link } from 'react-router-dom'
import { Reveal } from './Reveal'
import { TemplateCard } from './TemplateCard'
import { TEMPLATES } from '../templates/registry'

export function TemplatesTeaser() {
  return (
    <section id="templates">
      <div className="wrap">
        <Reveal className="sec-head">
          <span className="sec-tag">// pick a starting point</span>
          <h2>Templates, ready to make yours.</h2>
          <p>
            Browse real demo sites I've built for different industries. Pick the one that fits — I
            customize it for your business and deploy it live.
          </p>
        </Reveal>
        <div className="tmpl-grid">
          {TEMPLATES.map((t) => (
            <Reveal key={t.slug}>
              <TemplateCard t={t} />
            </Reveal>
          ))}
        </div>
        <div style={{ marginTop: 28 }}>
          <Link to="/templates" className="btn">
            Browse all templates →
          </Link>
        </div>
      </div>
    </section>
  )
}
