import { DemoBar } from '../../components/DemoBar'
import { useScrollReveal, CountUp, handleDemoAnchorClick } from '../../components/demoMotion'
import './trades.css'

const SERVICES = [
  { ic: '🔧', t: 'Plumbing', d: 'Leaks, repairs, repipes, water heaters — fixed fast.' },
  { ic: '🔥', t: 'HVAC', d: 'Furnace & AC repair, installs, and seasonal tune-ups.' },
  { ic: '⚡', t: 'Electrical', d: 'Panels, wiring, EV chargers, troubleshooting.' },
  { ic: '🚰', t: 'Drains', d: 'Clogs, camera inspection, and trenchless repair.' },
]

const STEPS = [
  { n: '1', t: 'Call or book', d: 'Reach us 24/7 — we answer live, no phone trees.' },
  { n: '2', t: 'We dispatch', d: 'A licensed tech arrives in a marked van, often same-day.' },
  { n: '3', t: 'Fixed right', d: 'Upfront pricing, clean work, and a workmanship guarantee.' },
]

const AREAS = [
  'Toronto', 'Mississauga', 'Brampton', 'Vaughan', 'Markham', 'Richmond Hill',
  'Scarborough', 'Etobicoke', 'North York', 'Oakville', 'Burlington', 'Ajax',
]

const BADGES = ['TSSA Certified', 'WSIB Covered', 'ESA Licensed', 'Gas Technician', '5★ Google', 'Fully Insured']

export default function TradesDemo() {
  useScrollReveal()

  return (
    <div className="t-trades" onClick={handleDemoAnchorClick}>
      <DemoBar name="RapidPro" industry="Trades" />

      <nav className="bnav">
        <div className="blogo">
          <i>⚡</i> Rapid<span>Pro</span>
        </div>
        <div className="bnav-right">
          <span className="bphone">☎ (416) 555-0199</span>
          <a href="#bbook" className="bbtn bbtn-amber">Book online</a>
        </div>
      </nav>

      {/* hero */}
      <header className="bhero">
        <div className="wrapb bhero-inner">
          <div className="balert" data-reveal data-reveal-delay="0s">
            <span className="pdot" /> 24/7 EMERGENCY SERVICE
          </div>
          <h1 data-reveal data-reveal-delay="0.08s">
            Plumbing or HVAC <em>emergency?</em> We're on the way.
          </h1>
          <p data-reveal data-reveal-delay="0.18s">
            Licensed, insured, and fast across the GTA. Same-day service, upfront pricing, and a
            satisfaction guarantee on every job.
          </p>
          <div className="bhero-cta" data-reveal data-reveal-delay="0.28s">
            <a href="tel:4165550199" className="bcall">
              ☎ (416) 555-0199
              <small>Tap to call — we answer live</small>
            </a>
            <a href="#bbook" className="bbtn">Book online →</a>
          </div>
          <div className="btrust" data-reveal data-reveal-delay="0.4s">
            <span><b><CountUp end={820} suffix="+" /></b> 5★ reviews</span>
            <span><b><CountUp end={15} suffix=" min" /></b> avg response</span>
            <span><b><CountUp end={100} suffix="%" /></b> satisfaction</span>
            <span><b>24/7</b> live dispatch</span>
          </div>
        </div>
      </header>

      {/* trust marquee */}
      <div className="bmarq" aria-hidden="true">
        <div className="bmarq-track">
          {[...BADGES, ...BADGES].map((x, i) => (
            <span key={i}>
              <b>✓</b> {x}
            </span>
          ))}
        </div>
      </div>

      {/* services */}
      <section>
        <div className="wrapb bhead" data-reveal>
          <span>What we fix</span>
          <h2>Full-service trades</h2>
        </div>
        <div className="wrapb">
          <div className="bserv">
            {SERVICES.map((s, i) => (
              <div className="card" key={s.t} data-reveal data-reveal-delay={`${i * 0.08}s`}>
                <div className="ic">{s.ic}</div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* steps */}
      <section style={{ background: 'var(--b-bg2)' }}>
        <div className="wrapb bhead" data-reveal>
          <span>How it works</span>
          <h2>Help in three steps</h2>
        </div>
        <div className="wrapb">
          <div className="bsteps">
            {STEPS.map((s, i) => (
              <div className="bstep" key={s.n} data-reveal data-reveal-delay={`${i * 0.12}s`}>
                <div className="n">{s.n}</div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* areas */}
      <section>
        <div className="wrapb bhead" data-reveal>
          <span>Where we work</span>
          <h2>Serving the Greater Toronto Area</h2>
        </div>
        <div className="wrapb bareas">
          {AREAS.map((a, i) => (
            <span key={a} data-reveal data-reveal-kind="zoom" data-reveal-delay={`${(i % 6) * 0.05}s`}>
              {a}
            </span>
          ))}
        </div>
      </section>

      {/* book */}
      <section id="bbook" className="bbook">
        <div className="wrapb box">
          <div data-reveal data-reveal-kind="left">
            <h2>Book a visit</h2>
            <p>Tell us what's going on — we'll confirm a same-day or next-day slot.</p>
          </div>
          <form className="bform" onSubmit={(e) => e.preventDefault()} data-reveal data-reveal-kind="right">
            <div className="two">
              <input type="text" placeholder="Name" aria-label="Name" />
              <input type="tel" placeholder="Phone" aria-label="Phone" />
            </div>
            <select aria-label="Service" defaultValue="">
              <option value="" disabled>
                Select a service…
              </option>
              <option>Plumbing</option>
              <option>HVAC</option>
              <option>Electrical</option>
              <option>Drains</option>
            </select>
            <input type="text" placeholder="Address / city" aria-label="Address" />
            <button type="submit">Request service →</button>
          </form>
        </div>
      </section>

      <footer className="bfoot">
        <div className="wrapb row">
          <div>© 2026 RapidPro Mechanical · GTA · (416) 555-0199</div>
          <div>Licensed · Insured · WSIB · ESA #7000-xxxx</div>
        </div>
      </footer>

      {/* sticky mobile call */}
      <a href="tel:4165550199" className="bcallbar">
        ☎ Call now — 24/7
      </a>
    </div>
  )
}
