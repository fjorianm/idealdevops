import { useState, type FormEvent } from 'react'
import { DemoBar } from '../../components/DemoBar'
import { DemoImg, unsplash } from '../../components/DemoImg'
import {
  useScrollReveal,
  useParallax,
  CountUp,
  handleDemoAnchorClick,
} from '../../components/demoMotion'
import './summitroof.css'

const SERVICES = [
  { ic: '🏠', t: 'Roof Replacement', d: 'Full tear-off and re-roof with premium architectural shingles or metal.' },
  { ic: '🔧', t: 'Repairs & Leaks', d: 'Fast, lasting fixes for leaks, storm damage, and missing shingles.' },
  { ic: '🔍', t: 'Inspections', d: 'Detailed drone + on-roof inspection with a written report and photos.' },
  { ic: '💧', t: 'Eaves & Gutters', d: 'Seamless eavestrough, soffit, fascia, and gutter-guard installs.' },
]
const GALLERY = [
  { id: '1632759145351-1d592919f522', b: 'Asphalt Shingle' },
  { id: '1635424709845-3a3b3f6f0f3a', b: 'Metal Roof' },
  { id: '1605276374104-dee2a0ed3cd6', b: 'Flat Roof' },
  { id: '1558036117-15d82a90b9b1', b: 'Re-roof' },
  { id: '1567767292278-a4f21aa2d36e', b: 'Eaves' },
  { id: '1503387762-592deb58ef4e', b: 'Storm Repair' },
]

export default function SummitRoofDemo() {
  useScrollReveal()
  const heroPhoto = useParallax(0.1)
  const [status, setStatus] = useState<{ k: string; m: string }>({ k: '', m: '' })

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    if ((data.get('company') as string)?.length) return // honeypot
    setStatus({ k: '', m: 'Sending…' })
    try {
      const res = await fetch('api/roof-quote.php', { method: 'POST', body: data })
      const j = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
      if (res.ok && j.ok) {
        setStatus({ k: 'ok', m: '✓ Request sent — we’ll call you within the day.' })
        form.reset()
      } else setStatus({ k: 'err', m: j.error || 'Something went wrong — call us instead.' })
    } catch {
      setStatus({ k: 'err', m: '(Demo) Backend not connected here — wired live on deploy.' })
    }
  }

  return (
    <div className="t-roofa" onClick={handleDemoAnchorClick}>
      <DemoBar name="SummitRoof" industry="Roofing" />

      <nav className="knav">
        <div className="klogo">
          <i /> SUMMIT<span>ROOF</span>
        </div>
        <div className="knav-links">
          <a href="#kserv">Services</a>
          <a href="#kwork">Projects</a>
          <a href="#kwar">Warranty</a>
          <a href="#kquote" className="kbtn">Free Quote</a>
        </div>
      </nav>

      {/* hero */}
      <header className="khero">
        <div className="khero-photo" ref={heroPhoto}>
          <DemoImg src={unsplash('1632759145351-1d592919f522', 1500)} alt="New roof" />
        </div>
        <div className="wrapk khero-inner">
          <span className="kpill" data-reveal>★ ★ ★ ★ ★ · 600+ roofs across the GTA</span>
          <h1 data-reveal data-reveal-delay="0.08s">
            A roof built to <em>outlast</em> the weather.
          </h1>
          <p data-reveal data-reveal-delay="0.18s">
            Premium materials, master installers, and a workmanship warranty that actually means
            something. Free inspections, honest quotes, no pressure.
          </p>
          <div className="khero-cta" data-reveal data-reveal-delay="0.28s">
            <a href="#kquote" className="kbtn">Get a free quote →</a>
            <a href="#kwork" className="kbtn kbtn-ghost">View our work</a>
          </div>
          <div className="kstats" data-reveal data-reveal-delay="0.4s">
            <div><div className="n"><CountUp end={600} suffix="+" /></div><div className="l">Roofs installed</div></div>
            <div><div className="n"><CountUp end={25} suffix="yr" /></div><div className="l">Workmanship warranty</div></div>
            <div><div className="n"><CountUp end={4} suffix=".9★" /></div><div className="l">Google rating</div></div>
          </div>
        </div>
      </header>

      {/* services */}
      <section id="kserv">
        <div className="wrapk khead" data-reveal>
          <span>What we do</span>
          <h2>Roofing done properly</h2>
        </div>
        <div className="wrapk">
          <div className="kserv">
            {SERVICES.map((s, i) => (
              <div className="kcard" key={s.t} data-reveal data-reveal-delay={`${i * 0.08}s`}>
                <div className="ic">{s.ic}</div>
                <div>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* gallery */}
      <section id="kwork" style={{ background: 'var(--k-bg2)' }}>
        <div className="wrapk khead" data-reveal>
          <span>Recent projects</span>
          <h2>Workmanship you can see</h2>
        </div>
        <div className="wrapk kgal">
          {GALLERY.map((g, i) => (
            <div className="ktile" key={g.id} data-reveal data-reveal-kind="zoom" data-reveal-delay={`${(i % 3) * 0.08}s`}>
              <DemoImg src={unsplash(g.id, 700)} alt={g.b} />
              <b>{g.b}</b>
            </div>
          ))}
        </div>
      </section>

      {/* warranty */}
      <section id="kwar">
        <div className="wrapk khead" data-reveal>
          <span>Peace of mind</span>
          <h2>Backed in writing</h2>
        </div>
        <div className="wrapk kwar">
          <div data-reveal data-reveal-delay="0s"><div className="big">25-Year</div><div className="s">Workmanship warranty on every full roof</div></div>
          <div data-reveal data-reveal-delay="0.08s"><div className="big">Lifetime</div><div className="s">Manufacturer shingle coverage</div></div>
          <div data-reveal data-reveal-delay="0.16s"><div className="big">$0 Down</div><div className="s">Financing from $99/mo OAC</div></div>
          <div data-reveal data-reveal-delay="0.24s"><div className="big">Fully</div><div className="s">Licensed, insured &amp; WSIB covered</div></div>
        </div>
      </section>

      {/* financing band */}
      <section style={{ paddingTop: 0 }}>
        <div className="wrapk">
          <div className="kfin" data-reveal>
            <div>
              <h2>Storm damage? We handle the insurance paperwork.</h2>
              <p>Free claim assessment and direct billing — we deal with the adjuster, you get a new roof.</p>
            </div>
            <a href="#kquote" className="kbtn kbtn-ghost" style={{ borderColor: '#fff', color: '#fff' }}>
              Start a claim →
            </a>
          </div>
        </div>
      </section>

      {/* quote */}
      <section id="kquote" className="kquote">
        <div className="wrapk kbox">
          <div data-reveal data-reveal-kind="left">
            <div className="khead" style={{ marginBottom: 18 }}>
              <span>Free quote</span>
              <h2>Book your free roof inspection</h2>
            </div>
            <p style={{ color: 'var(--k-mut)', maxWidth: '44ch' }}>
              Tell us about your roof and we'll schedule a no-cost inspection and written quote —
              usually within 48 hours.
            </p>
            <div className="kwar" style={{ marginTop: 22 }}>
              <div><div className="big">48hr</div><div className="s">Typical quote turnaround</div></div>
            </div>
          </div>
          <form className="kform" onSubmit={onSubmit} data-reveal data-reveal-kind="right">
            <div className="two">
              <input type="text" name="name" placeholder="Name" aria-label="Name" required />
              <input type="tel" name="phone" placeholder="Phone" aria-label="Phone" required />
            </div>
            <input type="text" name="address" placeholder="Property address" aria-label="Address" />
            <select name="service" aria-label="Service" defaultValue="">
              <option value="" disabled>What do you need?</option>
              <option>Full replacement</option>
              <option>Repair / leak</option>
              <option>Inspection</option>
              <option>Eaves &amp; gutters</option>
              <option>Storm / insurance claim</option>
            </select>
            <textarea name="message" rows={3} placeholder="Anything we should know?" aria-label="Details" />
            <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
            <button type="submit" className="kbtn" style={{ justifySelf: 'start' }}>
              Request free quote →
            </button>
            <div className={`kstatus ${status.k}`} role="status">{status.m}</div>
          </form>
        </div>
      </section>

      <footer className="kfoot">
        <div className="wrapk row">
          <div>© 2026 SummitRoof Inc. · GTA · (416) 555-7663</div>
          <div>Licensed · Insured · WSIB · 25-Year Warranty</div>
        </div>
      </footer>
    </div>
  )
}
