import { Reveal } from './Reveal'
import { PACKAGES, CARE_PLAN, AI_PLAN, LEAD_PLAN } from '../data'

export function Pricing() {
  return (
    <section id="pricing">
      <div className="wrap">
        <Reveal className="sec-head">
          <span className="sec-tag">// straightforward pricing</span>
          <h2>Clear pricing, no surprises.</h2>
          <p>
            Honest starting points — every project gets a fixed quote up front. No hourly
            guesswork, no scope games.
          </p>
        </Reveal>

        <div className="price-grid">
          {PACKAGES.map((p) => (
            <Reveal key={p.name}>
              <div className={`price-card ${p.popular ? 'popular' : ''}`}>
                {p.popular && <span className="price-tag">Most popular</span>}
                <h3>{p.name}</h3>
                <div className="price-amt">
                  {p.price} <span>{p.unit}</span>
                </div>
                <p className="price-blurb">{p.blurb}</p>
                <ul>
                  {p.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <a
                  href="#contact"
                  className={`btn ${p.popular ? '' : 'btn-ghost'}`}
                  onClick={(e) => {
                    e.preventDefault()
                    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
                  }}
                >
                  Start here →
                </a>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="care-plan">
          <div>
            <span className="sec-tag">// keep it running</span>
            <h3>
              Care plan — {CARE_PLAN.price}
              <span className="care-unit">{CARE_PLAN.unit}</span>
            </h3>
            <p>{CARE_PLAN.text}</p>
          </div>
          <a
            href="#contact"
            className="btn"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            Add a care plan →
          </a>
        </Reveal>

        <Reveal className="care-plan">
          <div>
            <span className="sec-tag">// add intelligence</span>
            <h3>
              AI assistant — {AI_PLAN.price}
              <span className="care-unit">{AI_PLAN.unit}</span>
            </h3>
            <p>{AI_PLAN.text}</p>
          </div>
          <a
            href="#contact"
            className="btn btn-ghost"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            Add an AI assistant →
          </a>
        </Reveal>

        <Reveal className="care-plan">
          <div>
            <span className="sec-tag">// never miss a job</span>
            <h3>
              Lead system — {LEAD_PLAN.price}
              <span className="care-unit">{LEAD_PLAN.unit}</span>
            </h3>
            <p>{LEAD_PLAN.text}</p>
          </div>
          <a
            href="#contact"
            className="btn btn-ghost"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            Add the lead system →
          </a>
        </Reveal>
      </div>
    </section>
  )
}
