import { DemoBar } from '../../components/DemoBar'
import { DemoImg, unsplash } from '../../components/DemoImg'
import { useScrollReveal, useParallax, CountUp, handleDemoAnchorClick } from '../../components/demoMotion'
import './construction.css'

const SERVICES = [
  { n: '01', t: 'New Builds', d: 'Custom homes and commercial structures, built to spec and to code.' },
  { n: '02', t: 'Renovations', d: 'Kitchens, basements, additions — modern finishes, zero shortcuts.' },
  { n: '03', t: 'Restoration', d: 'Fire, water, and storm damage restored fast and done right.' },
  { n: '04', t: 'Concrete & Site', d: 'Foundations, driveways, retaining walls, and site prep.' },
]

const GALLERY = [
  { id: '1503387762-592deb58ef4e', label: 'Custom Home' },
  { id: '1541888946425-d81bb19240f5', label: 'Framing' },
  { id: '1416339306562-f3d12fefd36f', label: 'Renovation' },
  { id: '1504307651254-35680f356dfd', label: 'Commercial' },
  { id: '1581094288338-2314dddb7ece', label: 'Concrete' },
  { id: '1503594384566-461fe158e797', label: 'Restoration' },
]

const MARQUEE = ['New Builds', 'Renovations', 'Restoration', 'Concrete', 'Additions', 'Commercial']

export default function ConstructionDemo() {
  useScrollReveal()
  const heroPhoto = useParallax(0.12)

  return (
    <div className="t-cons" onClick={handleDemoAnchorClick}>
      <DemoBar name="Crown Build" industry="Construction" />

      <nav className="cnav">
        <div className="clogo">
          <i /> CROWN BUILD
        </div>
        <div className="cnav-links">
          <a href="#cserv">Services</a>
          <a href="#cwork">Projects</a>
          <a href="#cwhy">Why Us</a>
          <a href="#cquote" className="cbtn">Get a Quote</a>
        </div>
      </nav>
      <div className="chazard" />

      {/* hero */}
      <header className="chero">
        <div className="chero-photo" ref={heroPhoto}>
          <DemoImg src={unsplash('1503387762-592deb58ef4e', 1400)} alt="Construction site" />
        </div>
        <div className="wrapc chero-inner">
          <span className="ctag" data-reveal data-reveal-delay="0s">
            Licensed & Insured · Serving the GTA
          </span>
          <h1 data-reveal data-reveal-delay="0.08s">
            We build it <em>right</em> the first time.
          </h1>
          <p data-reveal data-reveal-delay="0.18s">
            From custom homes to full restorations — Crown Build delivers durable, on-time, on-budget
            construction across the Greater Toronto Area.
          </p>
          <div className="chero-cta" data-reveal data-reveal-delay="0.28s">
            <a href="#cquote" className="cbtn">Get a free quote →</a>
            <a href="#cwork" className="cbtn cbtn-ghost">See our work</a>
          </div>
          <div className="cstrip" data-reveal data-reveal-delay="0.38s">
            <div><div className="n"><CountUp end={18} suffix="+" /></div><div className="l">Years building</div></div>
            <div><div className="n"><CountUp end={450} suffix="+" /></div><div className="l">Projects done</div></div>
            <div><div className="n"><CountUp end={100} suffix="%" /></div><div className="l">Licensed & insured</div></div>
            <div><div className="n">5★</div><div className="l">Avg. rating</div></div>
          </div>
        </div>
      </header>

      {/* capability marquee */}
      <div className="cmarq" aria-hidden="true">
        <div className="cmarq-track">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i} className={i % 3 === 1 ? 'hot' : ''}>
              {m} ✦
            </span>
          ))}
        </div>
      </div>

      {/* services */}
      <section id="cserv">
        <div className="wrapc chead" data-reveal>
          <span>What we do</span>
          <h2>Built for every job</h2>
        </div>
        <div className="wrapc">
          <div className="cserv">
            {SERVICES.map((s, i) => (
              <div className="cell" key={s.n} data-reveal data-reveal-delay={`${i * 0.08}s`}>
                <div className="num">{s.n}</div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* gallery */}
      <section id="cwork" style={{ background: 'var(--c-bg2)' }}>
        <div className="wrapc chead" data-reveal>
          <span>Recent projects</span>
          <h2>Work we stand behind</h2>
        </div>
        <div className="wrapc">
          <div className="cgal">
            {GALLERY.map((g, i) => (
              <div className="tile" key={g.id} data-reveal data-reveal-delay={`${(i % 3) * 0.08}s`}>
                <DemoImg src={unsplash(g.id, 700)} alt={g.label} />
                <span>{g.label}</span>
                <div className="ov">
                  <b>View project →</b>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* trust band */}
      <section id="cwhy" className="ctrust">
        <div className="wrapc row">
          <h2 data-reveal data-reveal-kind="left">On time. On budget. No surprises.</h2>
          <div className="badges" data-reveal data-reveal-kind="right">
            <span>✔ Free Quotes</span>
            <span>✔ Warranty</span>
            <span>✔ Licensed</span>
            <span>✔ WSIB Covered</span>
          </div>
        </div>
      </section>

      {/* quote */}
      <section id="cquote" className="cquote">
        <div className="wrapc box">
          <div data-reveal data-reveal-kind="left">
            <div className="chead">
              <span>Get started</span>
              <h2>Request your free quote</h2>
            </div>
            <p style={{ color: 'var(--c-mut)', maxWidth: '46ch' }}>
              Tell us about your project and we'll get back to you within one business day with a
              clear, no-obligation estimate.
            </p>
          </div>
          <form className="cform" onSubmit={(e) => e.preventDefault()} data-reveal data-reveal-kind="right">
            <div className="two">
              <input type="text" placeholder="Name" aria-label="Name" />
              <input type="tel" placeholder="Phone" aria-label="Phone" />
            </div>
            <input type="text" placeholder="Project type (e.g. kitchen reno)" aria-label="Project type" />
            <textarea rows={4} placeholder="Project details" aria-label="Project details" />
            <button type="submit" className="cbtn" style={{ justifySelf: 'start' }}>
              Send request →
            </button>
          </form>
        </div>
      </section>

      <footer className="cfoot">
        <div className="wrapc row">
          <div>© 2026 Crown Build · Toronto, ON · (416) 555-0142</div>
          <div>Licensed &amp; Insured · WSIB Covered</div>
        </div>
      </footer>
    </div>
  )
}
