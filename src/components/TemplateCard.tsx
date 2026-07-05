import { Link } from 'react-router-dom'
import type { TemplateMeta } from '../templates/registry'

export function TemplateCard({ t }: { t: TemplateMeta }) {
  return (
    <Link to={`/templates/${t.slug}`} className="tmpl-card">
      <div className="tmpl-thumb" style={{ background: t.thumb, color: t.thumbText }}>
        <span className="tmpl-emoji">{t.emoji}</span>
        <span className="tmpl-name" style={{ color: t.thumbText }}>
          {t.name}
        </span>
        <span className="tmpl-badge" style={{ color: t.accent, borderColor: t.accent }}>
          {t.industry}
        </span>
      </div>
      <div className="tmpl-meta">
        {t.badge && <span className="tmpl-ribbon">{t.badge}</span>}
        <p>{t.tagline}</p>
        <div className="tmpl-feats">
          {t.features.map((f) => (
            <span key={f}>{f}</span>
          ))}
        </div>
        <span className="tmpl-view" style={{ color: t.accent }}>
          View live demo →
        </span>
      </div>
    </Link>
  )
}
