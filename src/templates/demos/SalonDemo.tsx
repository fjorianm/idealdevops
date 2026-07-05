import { DemoBar } from '../../components/DemoBar'
import { DemoImg, unsplash } from '../../components/DemoImg'
import { useScrollReveal, handleDemoAnchorClick } from '../../components/demoMotion'
import './salon.css'

const HAIR = [
  { nm: "Women's Cut & Style", ds: 'Consultation, wash, cut, finish', pr: '$75' },
  { nm: "Men's Cut", ds: 'Precision cut & styling', pr: '$45' },
  { nm: 'Blowout', ds: 'Wash & professional blow-dry', pr: '$55' },
  { nm: 'Bridal & Events', ds: 'By consultation', pr: '$140+' },
]
const COLOR = [
  { nm: 'Full Colour', ds: 'Single-process, gloss finish', pr: '$110' },
  { nm: 'Balayage', ds: 'Hand-painted, lived-in blonde', pr: '$210' },
  { nm: 'Highlights', ds: 'Partial / full foils', pr: '$160' },
  { nm: 'Spa & Nails', ds: 'Manicure · pedicure · facials', pr: 'from $45' },
]
const GALLERY = [
  '1560066984-138dadb4c035',
  '1522337660859-02fbefca4702',
  '1521590832167-7bcbfaa6381f',
  '1487412947147-5cebf100ffc2',
]
const MARQUEE = ['Hair', 'Colour', 'Balayage', 'Spa', 'Bridal', 'Nails', 'Styling']

export default function SalonDemo() {
  useScrollReveal()

  return (
    <div className="t-salon" onClick={handleDemoAnchorClick}>
      <DemoBar name="Lumière" industry="Salon" />

      <nav className="snav">
        <div className="slogo">
          Lu<b>mi</b>ère
        </div>
        <div className="snav-links">
          <a href="#sserv">Services</a>
          <a href="#sgal">Gallery</a>
          <a href="#sbook">Contact</a>
          <a href="#sbook" className="sbtn">Book now</a>
        </div>
      </nav>

      {/* hero */}
      <header className="wraps shero">
        <div>
          <div className="seyebrow" data-reveal data-reveal-delay="0s">Hair · Colour · Spa — Toronto</div>
          <h1 data-reveal data-reveal-delay="0.08s">
            Beauty, <em>refined.</em>
          </h1>
          <p data-reveal data-reveal-delay="0.2s">
            A calm, modern studio where expert stylists craft a look that's effortlessly you. Walk
            out feeling like the best version of yourself.
          </p>
          <div className="shero-cta" data-reveal data-reveal-delay="0.3s">
            <a href="#sbook" className="sbtn">Book appointment</a>
            <a href="#sserv" className="sbtn sbtn-line">View services</a>
          </div>
        </div>
        <div className="shero-photo" data-reveal data-reveal-kind="zoom" data-reveal-delay="0.15s">
          <DemoImg src={unsplash('1560066984-138dadb4c035', 800)} alt="Salon interior" />
        </div>
      </header>

      {/* gold marquee */}
      <div className="smarq" aria-hidden="true">
        <div className="smarq-track">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i}>
              {m} <b>·</b>
            </span>
          ))}
        </div>
      </div>

      {/* services */}
      <section id="sserv">
        <div className="wraps shead" data-reveal>
          <div className="k">Our menu</div>
          <h2>Services &amp; Pricing</h2>
        </div>
        <div className="wraps sserv">
          <div className="scol" data-reveal data-reveal-kind="left">
            <h3>Hair</h3>
            {HAIR.map((i) => (
              <div className="sitem" key={i.nm}>
                <div>
                  <div className="nm">{i.nm}</div>
                  <div className="ds">{i.ds}</div>
                </div>
                <div className="pr">{i.pr}</div>
              </div>
            ))}
          </div>
          <div className="scol" data-reveal data-reveal-kind="right">
            <h3>Colour &amp; Spa</h3>
            {COLOR.map((i) => (
              <div className="sitem" key={i.nm}>
                <div>
                  <div className="nm">{i.nm}</div>
                  <div className="ds">{i.ds}</div>
                </div>
                <div className="pr">{i.pr}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* gallery */}
      <section id="sgal" style={{ background: 'var(--s-bg2)' }}>
        <div className="wraps shead" data-reveal>
          <div className="k">Our work</div>
          <h2>The Gallery</h2>
        </div>
        <div className="wraps sgal">
          {GALLERY.map((id, i) => (
            <div className="tile" key={id} data-reveal data-reveal-kind="zoom" data-reveal-delay={`${(i % 4) * 0.08}s`}>
              <DemoImg src={unsplash(id, 500)} alt="Salon work" />
            </div>
          ))}
        </div>
      </section>

      {/* quote */}
      <section className="squote">
        <div className="wraps" data-reveal>
          <p>I've never felt more taken care of. The space is gorgeous and the team is incredible.</p>
          <div className="by">— Sofia R., regular guest</div>
        </div>
      </section>

      {/* booking */}
      <section id="sbook" className="sbook">
        <div className="wraps">
          <div className="shead" style={{ marginBottom: 4 }} data-reveal>
            <div className="k">Reserve your spot</div>
            <h2>Book an Appointment</h2>
          </div>
          <form className="sform" onSubmit={(e) => e.preventDefault()} data-reveal data-reveal-delay="0.1s">
            <input className="span2" type="text" placeholder="Full name" aria-label="Name" />
            <input type="tel" placeholder="Phone" aria-label="Phone" />
            <select aria-label="Service" defaultValue="">
              <option value="" disabled>
                Choose a service…
              </option>
              <option>Cut &amp; Style</option>
              <option>Colour</option>
              <option>Balayage</option>
              <option>Spa &amp; Nails</option>
            </select>
            <button type="submit" className="sbtn span2" style={{ width: '100%' }}>
              Request appointment
            </button>
          </form>
        </div>
      </section>

      <footer className="sfoot">
        <div className="wraps">
          <div className="slogo">
            Lu<b style={{ color: 'var(--s-gold)' }}>mi</b>ère
          </div>
          © 2026 Lumière Studio · 64 Ossington Ave, Toronto · (416) 555-0173
        </div>
      </footer>
    </div>
  )
}
