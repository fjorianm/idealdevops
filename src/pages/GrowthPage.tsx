import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BlueprintBackground } from '../components/BlueprintBackground'
import { Nav } from '../components/Nav'
import { Footer } from '../components/Footer'
import { Reveal } from '../components/Reveal'
import { GROWTH_PILLARS, GROWTH_STEPS, GROWTH_PLANS, GROWTH_FAQ, CONTACT_EMAIL } from '../data'

export default function GrowthPage() {
  const navigate = useNavigate()

  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = 'Growth Plan — IdealDevOps'
    return () => {
      document.title = 'IdealDevOps — Fjorian Musaraj · Full-Stack Developer'
    }
  }, [])

  const startPlan = (plan: string) =>
    navigate('/', { state: { scrollTo: 'contact', template: `Growth Plan — ${plan}` } })

  return (
    <>
      <BlueprintBackground />
      <Nav />

      {/* hero */}
      <header style={{ padding: '64px 0 8px' }}>
        <div className="wrap">
          <div className="eyebrow load ld1">
            <span className="pulse" />
            For contractors &amp; local service businesses
          </div>
          <h1 className="load ld2" style={{ maxWidth: 940 }}>
            Everything to win more jobs — <span className="hl">in one monthly plan.</span>
          </h1>
          <p className="hero-sub load ld3" style={{ maxWidth: 640 }}>
            A professional website, a 24/7 AI assistant, and a never-miss-a-lead system — built,
            hosted, and maintained for you. You handle the work; I handle getting you found and
            answering every lead in seconds.
          </p>
          <div className="hero-cta load ld4">
            <a
              href="#plans"
              className="btn"
              onClick={(e) => {
                e.preventDefault()
                document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth' })
              }}
            >
              See the plans →
            </a>
            <button className="btn btn-ghost" onClick={() => startPlan('I have questions')}>
              Book a quick call
            </button>
          </div>
        </div>
      </header>

      {/* pillars */}
      <section>
        <div className="wrap">
          <Reveal className="sec-head">
            <span className="sec-tag">// what's included</span>
            <h2>One plan, everything handled.</h2>
            <p>Four pieces that work together to bring you more jobs — tap any to see it in action.</p>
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
        </div>
      </section>

      {/* how it works */}
      <section>
        <div className="wrap">
          <Reveal className="sec-head">
            <span className="sec-tag">// how it works</span>
            <h2>Live in days, not months.</h2>
          </Reveal>
          <div className="steps">
            {GROWTH_STEPS.map((s) => (
              <Reveal key={s.n}>
                <div className="step">
                  <div className="num">{s.n}</div>
                  <h4>{s.t}</h4>
                  <p>{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* plans */}
      <section id="plans">
        <div className="wrap">
          <Reveal className="sec-head">
            <span className="sec-tag">// pick your plan</span>
            <h2>Simple monthly pricing.</h2>
            <p>One extra job a month more than covers it. No long contracts — cancel anytime.</p>
          </Reveal>
          <div className="price-grid two">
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
          <p style={{ color: 'var(--muted)', fontFamily: "'Space Mono'", fontSize: 13.5, marginTop: 18 }}>
            Need multiple locations or something custom?{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: 'var(--accent)' }}>
              Let’s talk →
            </a>
          </p>
        </div>
      </section>

      {/* ROI band */}
      <section>
        <div className="wrap">
          <Reveal className="growth-band">
            <h2>A single extra job pays for months.</h2>
            <p>
              Most trades lose jobs simply because they call back too late. Answer every lead in
              seconds and look professional doing it — that’s the whole plan.
            </p>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section>
        <div className="wrap">
          <Reveal className="sec-head" >
            <span className="sec-tag">// questions</span>
            <h2>Good to know.</h2>
          </Reveal>
          <div className="faq">
            {GROWTH_FAQ.map((f) => (
              <Reveal key={f.q}>
                <details>
                  <summary>{f.q}</summary>
                  <div className="a">{f.a}</div>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* final CTA */}
      <section>
        <div className="wrap">
          <Reveal className="growth-band">
            <h2>Ready to stop missing jobs?</h2>
            <p>Tell me about your business and I’ll set you up — your site, assistant, and lead system, live within the week.</p>
            <div style={{ marginTop: 26, position: 'relative' }}>
              <button className="btn" onClick={() => startPlan('Pro Growth')}>
                Get started →
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </>
  )
}
