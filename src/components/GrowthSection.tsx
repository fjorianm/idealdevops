import { Link, useNavigate } from 'react-router-dom'
import { Reveal } from './Reveal'
import { GROWTH_PILLARS, GROWTH_PLANS } from '../data'

// The all-in-one bundle, surfaced inline on the homepage. The full pitch
// (how-it-works, ROI, FAQ) lives on the dedicated /growth page.
export function GrowthSection() {
  const navigate = useNavigate()
  const startPlan = (plan: string) =>
    navigate('/', { state: { scrollTo: 'contact', template: `Growth Plan — ${plan}` } })

  return (
    <section id="growth">
      <div className="wrap">
        <Reveal className="sec-head">
          <span className="sec-tag">// the all-in-one plan</span>
          <h2>Or get everything in one plan.</h2>
          <p>
            A website, a 24/7 AI assistant, and a never-miss-a-lead system — built, hosted, and
            maintained for you. Made for contractors and local service businesses.
          </p>
        </Reveal>

        <div className="pillars">
          {GROWTH_PILLARS.map((p) =>
            p.to ? (
              <Reveal key={p.title}>
                <Link to={p.to} className="pillar">
                  <div className="pic">{p.icon}</div>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                  <span className="see">See it live →</span>
                </Link>
              </Reveal>
            ) : (
              <Reveal key={p.title}>
                <div className="pillar">
                  <div className="pic">{p.icon}</div>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                </div>
              </Reveal>
            ),
          )}
        </div>

        <div className="price-grid two" style={{ marginTop: 18 }}>
          {GROWTH_PLANS.map((p) => (
            <Reveal key={p.name}>
              <div className={`price-card ${p.popular ? 'popular' : ''}`}>
                {p.popular && <span className="price-tag">Most popular</span>}
                <h3>{p.name}</h3>
                <div className="price-amt">
                  {p.price} <span>{p.unit}</span>
                </div>
                <div className="price-setup">{p.setup}</div>
                <p className="price-blurb">{p.blurb}</p>
                <ul>
                  {p.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <button className={`btn ${p.popular ? '' : 'btn-ghost'}`} onClick={() => startPlan(p.name)}>
                  {p.cta} →
                </button>
              </div>
            </Reveal>
          ))}
        </div>

        <div style={{ marginTop: 20 }}>
          <Link to="/growth" className="sec-tag" style={{ fontSize: 14 }}>
            See full details, how it works &amp; FAQ →
          </Link>
        </div>
      </div>
    </section>
  )
}
