import { useState } from 'react'
import { DemoBar } from '../../components/DemoBar'
import { useScrollReveal, handleDemoAnchorClick } from '../../components/demoMotion'
import './topshield.css'

const MATERIALS = [
  { key: 'Asphalt', rate: 4.75 },
  { key: 'Metal', rate: 9.5 },
  { key: 'Flat', rate: 6.25 },
]
const PITCHES = [
  { key: 'Low', mult: 1.0 },
  { key: 'Medium', mult: 1.15 },
  { key: 'Steep', mult: 1.35 },
]

function fmt(n: number) {
  return '$' + (Math.round(n / 100) * 100).toLocaleString()
}

const SERVICES = [
  { ic: '🛡️', t: 'Roof Replacement', d: 'New asphalt, metal, or flat roofs with top-brand materials.' },
  { ic: '⚡', t: 'Fast Repairs', d: 'Leaks and storm damage handled — often same week.' },
  { ic: '✅', t: 'Free Inspections', d: 'Honest photo report. No upsell, no pressure, ever.' },
]
const REVIEWS = [
  { p: 'Got an instant estimate online, booked, and they nailed it. Spotless cleanup.', who: 'Dana — Etobicoke' },
  { p: 'Best price of three quotes and the friendliest crew. Highly recommend.', who: 'Marcus — Vaughan' },
  { p: 'Storm took half my shingles — TopShield had it sorted in days.', who: 'Priya — Ajax' },
]

export default function TopShieldDemo() {
  useScrollReveal()
  const [mat, setMat] = useState(MATERIALS[0])
  const [pitch, setPitch] = useState(PITCHES[0])
  const [sqft, setSqft] = useState(1800)

  const base = sqft * mat.rate * pitch.mult
  const low = base * 0.9
  const high = base * 1.12

  return (
    <div className="t-roofb" onClick={handleDemoAnchorClick}>
      <DemoBar name="TopShield" industry="Roofing" />

      <nav className="b2nav">
        <div className="b2logo">
          <i>▲</i> Top<span>Shield</span>
        </div>
        <div className="b2nav-links">
          <a href="#b2est">Estimate</a>
          <a href="#b2serv">Services</a>
          <a href="#b2rev">Reviews</a>
          <a href="#b2book" className="b2btn b2btn-green">Book now</a>
        </div>
      </nav>

      {/* hero + estimator */}
      <header className="b2hero">
        <div className="wrapb2 b2hero-grid">
          <div>
            <div className="b2pill" data-reveal>✓ Instant online estimate — no waiting</div>
            <h1 data-reveal data-reveal-delay="0.08s">
              Your new roof, <em>priced in seconds.</em>
            </h1>
            <p data-reveal data-reveal-delay="0.18s">
              Friendly, fully-licensed roofers serving the GTA. Try the instant estimator, then book
              a free on-site confirmation — zero pressure.
            </p>
            <div className="b2hero-cta" data-reveal data-reveal-delay="0.26s">
              <a href="#b2est" className="b2btn">Try the estimator →</a>
              <a href="#b2book" className="b2btn b2btn-ghost">Book a visit</a>
            </div>
            <div className="b2trust" data-reveal data-reveal-delay="0.34s">
              <span><b>4.9★</b> · 500+ reviews</span>
              <span><b>$0</b> down financing</span>
              <span><b>10-yr</b> warranty</span>
            </div>
          </div>

          {/* interactive estimator (the "backend" of this template — live client-side) */}
          <div className="est" id="b2est" data-reveal data-reveal-kind="zoom" data-reveal-delay="0.15s">
            <h3>🧮 Instant roof estimate</h3>
            <div className="sub">Ballpark pricing in real time — adjust and watch it update.</div>

            <label>Roof material</label>
            <div className="seg">
              {MATERIALS.map((m) => (
                <button key={m.key} className={m.key === mat.key ? 'on' : ''} onClick={() => setMat(m)}>
                  {m.key}
                </button>
              ))}
            </div>

            <label>Roof pitch</label>
            <div className="seg">
              {PITCHES.map((p) => (
                <button key={p.key} className={p.key === pitch.key ? 'on' : ''} onClick={() => setPitch(p)}>
                  {p.key}
                </button>
              ))}
            </div>

            <label>
              Roof size: <span className="rngval">{sqft.toLocaleString()} sq ft</span>
            </label>
            <input
              type="range"
              min={800}
              max={4000}
              step={100}
              value={sqft}
              onChange={(e) => setSqft(Number(e.target.value))}
              aria-label="Roof size"
            />

            <div className="result">
              <div className="lbl">Estimated project cost</div>
              <div className="amt">
                {fmt(low)} – {fmt(high)}
              </div>
              <div className="note">{mat.key} · {pitch.key} pitch · incl. tear-off &amp; disposal</div>
            </div>
            <a href="#b2book" className="b2btn b2btn-green estcta">Lock in this estimate →</a>
          </div>
        </div>
      </header>

      {/* services */}
      <section id="b2serv">
        <div className="wrapb2 b2head" data-reveal>
          <span>What we do</span>
          <h2>Roofing made easy</h2>
        </div>
        <div className="wrapb2 b2serv">
          {SERVICES.map((s, i) => (
            <div className="b2card" key={s.t} data-reveal data-reveal-delay={`${i * 0.08}s`}>
              <div className="ic">{s.ic}</div>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* reviews */}
      <section id="b2rev" style={{ background: 'var(--s2-bg2)' }}>
        <div className="wrapb2 b2head" data-reveal>
          <span>Happy homeowners</span>
          <h2>Loved across the GTA</h2>
        </div>
        <div className="wrapb2 b2rev">
          {REVIEWS.map((r, i) => (
            <div className="b2quote" key={r.who} data-reveal data-reveal-delay={`${i * 0.08}s`}>
              <div className="stars">★★★★★</div>
              <p>“{r.p}”</p>
              <div className="who">{r.who}</div>
            </div>
          ))}
        </div>
      </section>

      {/* book band */}
      <section id="b2book">
        <div className="wrapb2">
          <div className="b2band" data-reveal>
            <h2>Ready for a roof you can forget about?</h2>
            <p>Book a free on-site visit and we'll confirm your estimate the same week.</p>
            <a href="#b2est" className="b2btn b2btn-green" style={{ background: '#fff', color: 'var(--s2-blue2)' }}>
              Get my estimate →
            </a>
          </div>
        </div>
      </section>

      <footer className="b2foot">
        <div className="wrapb2 row">
          <div>© 2026 TopShield Roofing · GTA · (416) 555-8200</div>
          <div>Licensed · Insured · 10-Year Warranty</div>
        </div>
      </footer>
    </div>
  )
}
