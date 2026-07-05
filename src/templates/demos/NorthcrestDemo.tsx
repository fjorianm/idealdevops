import { useState } from 'react'
import { DemoBar } from '../../components/DemoBar'
import { DemoImg, unsplash } from '../../components/DemoImg'
import { useScrollReveal } from '../../components/demoMotion'
import './northcrest.css'

type Project = {
  id: string
  name: string
  location: string
  type: string
  beds: number
  baths: number
  sqft: string
  year: string
  cover: string
  gallery: string[]
  blurb: string
}

const PROJECTS: Project[] = [
  {
    id: 'ravine', name: 'The Ravine House', location: 'Forest Hill, Toronto', type: 'Custom Build',
    beds: 5, baths: 6, sqft: '7,200', year: '2025',
    cover: '1600585154340-be6161a56a0c',
    gallery: ['1600607687939-ce8a6c25118c', '1600566753086-00f18fb6b3ea', '1600210492486-724fe5c67fb0', '1576941089067-2de3c901e126'],
    blurb: 'A modern family estate cantilevered over a protected ravine — floor-to-ceiling glass, white oak throughout, and a spa-grade lower level. Designed and built end to end in 14 months.',
  },
  {
    id: 'lakeshore', name: 'Lakeshore Modern', location: 'Oakville', type: 'Custom Build',
    beds: 4, baths: 5, sqft: '5,400', year: '2024',
    cover: '1564013799919-ab600027ffc6',
    gallery: ['1583608205776-bfd35f0d9f83', '1600607687939-ce8a6c25118c', '1586023492125-27b2c045efd7', '1600566753086-00f18fb6b3ea'],
    blurb: 'Warm minimalism on the water. Limestone, blackened steel, and a seamless indoor-outdoor great room built for entertaining year-round.',
  },
  {
    id: 'heritage', name: 'Heritage Restoration', location: 'Cabbagetown, Toronto', type: 'Restoration',
    beds: 4, baths: 4, sqft: '4,100', year: '2024',
    cover: '1570129477492-45c003edd2be',
    gallery: ['1600210492486-724fe5c67fb0', '1505691938895-1758d7feb511', '1576941089067-2de3c901e126', '1583608205776-bfd35f0d9f83'],
    blurb: 'A century home brought back to life — original brick and trim preserved, while the interior was rebuilt for modern family living. Old soul, new bones.',
  },
  {
    id: 'hilltop', name: 'Hilltop Estate', location: 'King City', type: 'Custom Build',
    beds: 6, baths: 7, sqft: '9,800', year: '2023',
    cover: '1512917774080-9991f1c4c750',
    gallery: ['1600566753086-00f18fb6b3ea', '1586023492125-27b2c045efd7', '1600607687939-ce8a6c25118c', '1600210492486-724fe5c67fb0'],
    blurb: 'A sprawling country estate on five acres — coffered ceilings, a chef’s kitchen, indoor pool, and a six-car garage, all set behind a gated motor court.',
  },
  {
    id: 'midtown', name: 'Midtown Infill', location: 'Davisville, Toronto', type: 'Custom Build',
    beds: 4, baths: 4, sqft: '3,600', year: '2023',
    cover: '1599809275671-b5942cabc7a2',
    gallery: ['1576941089067-2de3c901e126', '1600210492486-724fe5c67fb0', '1583608205776-bfd35f0d9f83', '1505691938895-1758d7feb511'],
    blurb: 'Clever density on a narrow lot — a light-filled, four-storey home with a green roof and a private courtyard, proving small footprints can live large.',
  },
  {
    id: 'bluff', name: 'The Bluff Residence', location: 'Scarborough Bluffs', type: 'Custom Build',
    beds: 5, baths: 5, sqft: '6,100', year: '2022',
    cover: '1518780664697-55e3ad937233',
    gallery: ['1586023492125-27b2c045efd7', '1600607687939-ce8a6c25118c', '1600566753086-00f18fb6b3ea', '1576941089067-2de3c901e126'],
    blurb: 'Perched above the lake, this home frames the horizon from every room. Board-formed concrete, walnut millwork, and a rooftop terrace built for the view.',
  },
]

export default function NorthcrestDemo() {
  useScrollReveal()
  const [selected, setSelected] = useState<Project | null>(null)

  function open(p: Project) {
    setSelected(p)
    window.scrollTo(0, 0)
  }
  function back() {
    setSelected(null)
    setTimeout(() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' }), 50)
  }
  function goSection(id: string) {
    if (selected) {
      setSelected(null)
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 60)
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="t-home">
      <DemoBar name="Northcrest" industry="Home Builder" />

      <nav className="hnav">
        <a className="hlogo" onClick={() => setSelected(null)} style={{ cursor: 'pointer' }}>
          North<b>crest</b>
        </a>
        <div className="hnav-links">
          <a href="#projects" onClick={(e) => { e.preventDefault(); goSection('projects') }}>Projects</a>
          <a href="#journey" onClick={(e) => { e.preventDefault(); goSection('journey') }}>Process</a>
          <a href="#about" onClick={(e) => { e.preventDefault(); goSection('about') }}>About</a>
          <a className="hbtn" onClick={() => goSection('contact')}>Book a consult</a>
        </div>
      </nav>

      {selected ? (
        /* ===== project detail view ===== */
        <div>
          <div className="hd-hero">
            <DemoImg src={unsplash(selected.cover, 1500)} alt={selected.name} className="hhero-img" />
            <div className="wraph cap">
              <div className="loc">{selected.location} · {selected.type}</div>
              <h1>{selected.name}</h1>
            </div>
          </div>
          <div className="wraph" style={{ padding: '20px 26px 0' }}>
            <button className="hd-back" onClick={back}>← All projects</button>
          </div>
          <div className="hd-specs wraph" style={{ marginTop: 18 }}>
            <div><div className="n">{selected.beds}</div><div className="l">Bedrooms</div></div>
            <div><div className="n">{selected.baths}</div><div className="l">Bathrooms</div></div>
            <div><div className="n">{selected.sqft}</div><div className="l">Sq ft</div></div>
            <div><div className="n">{selected.year}</div><div className="l">Completed</div></div>
          </div>
          <div className="wraph hd-body">
            <div>
              <div className="kicker">The brief</div>
              <h2>Built to last generations.</h2>
            </div>
            <div>
              <p>{selected.blurb}</p>
              <p>
                Every Northcrest home is project-managed in-house from first sketch to final walk-through —
                one team, one point of contact, zero surprises.
              </p>
              <a className="hbtn" onClick={() => goSection('contact')} style={{ display: 'inline-block', marginTop: 8 }}>
                Build something like this →
              </a>
            </div>
          </div>
          <div className="wraph hd-gallery">
            {selected.gallery.map((g, i) => (
              <div className={`g ${i === 0 ? 'wide' : ''}`} key={g + i}>
                <DemoImg src={unsplash(g, i === 0 ? 1100 : 700)} alt={`${selected.name} ${i + 1}`} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* ===== landing ===== */
        <div>
          {/* hero */}
          <header className="hhero">
            <DemoImg src={unsplash('1600585154340-be6161a56a0c', 1700)} alt="Custom home" className="hhero-img" />
            <div className="wraph hhero-in">
              <div className="kicker">Custom homes &amp; estates · GTA</div>
              <h1>We build homes people love coming back to.</h1>
              <p>
                Award-quality custom homes, restorations, and infills — designed and built end to end by a
                team that treats your home like our own.
              </p>
              <div className="hhero-cta">
                <a className="hbtn" onClick={() => goSection('projects')}>View our work</a>
                <a className="hbtn hbtn-line" onClick={() => goSection('contact')}>Book a consult</a>
              </div>
            </div>
          </header>
          <div className="hribbon">
            <div><div className="n">120+</div><div className="l">Homes built</div></div>
            <div><div className="n">22 yrs</div><div className="l">Building in the GTA</div></div>
            <div><div className="n">In-house</div><div className="l">Design &amp; project management</div></div>
            <div><div className="n">5★</div><div className="l">Client rating</div></div>
          </div>

          {/* projects */}
          <section id="projects">
            <div className="wraph hhead" data-reveal>
              <div className="kicker">Selected work</div>
              <h2>A portfolio you can walk through.</h2>
              <p>Tap any home to explore the full project — photos, specs, and the story behind it.</p>
            </div>
            <div className="wraph hgrid">
              {PROJECTS.map((p, i) => (
                <div className="hproj" key={p.id} onClick={() => open(p)} data-reveal data-reveal-delay={`${(i % 2) * 0.08}s`}>
                  <div className="ph">
                    <DemoImg src={unsplash(p.cover, 800)} alt={p.name} />
                    <span className="tag">{p.type}</span>
                  </div>
                  <div className="meta">
                    <h3>{p.name}</h3>
                    <div className="loc">{p.location}</div>
                    <div className="specs">
                      <span><b>{p.beds}</b> bed</span>
                      <span><b>{p.baths}</b> bath</span>
                      <span><b>{p.sqft}</b> sq ft</span>
                    </div>
                    <div className="view">View project →</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* journey */}
          <section id="journey" className="hjourney">
            <div className="wraph hhead" data-reveal>
              <div className="kicker">How we build</div>
              <h2>From bare lot to handing you the keys.</h2>
            </div>
            <div className="wraph hsteps">
              {[
                { n: '01', t: 'Design', d: 'We shape your vision with our architects and designers into a buildable plan.' },
                { n: '02', t: 'Permits', d: 'We handle drawings, approvals, and permits — the paperwork is ours, not yours.' },
                { n: '03', t: 'Build', d: 'One in-house crew, weekly updates, and a fixed schedule you can count on.' },
                { n: '04', t: 'Handover', d: 'A spotless final walk-through, full warranty, and a home built to last.' },
              ].map((s, i) => (
                <div className="hstep" key={s.n} data-reveal data-reveal-delay={`${i * 0.08}s`}>
                  <div className="n">{s.n}</div>
                  <h4>{s.t}</h4>
                  <p>{s.d}</p>
                </div>
              ))}
            </div>
          </section>

          {/* about */}
          <section id="about">
            <div className="wraph habout">
              <div className="photo" data-reveal data-reveal-kind="left">
                <DemoImg src={unsplash('1503387762-592deb58ef4e', 800)} alt="Craftsmanship" />
              </div>
              <div data-reveal data-reveal-kind="right">
                <div className="kicker">Our craft</div>
                <h2>A builder you actually enjoy working with.</h2>
                <p>
                  For over two decades we’ve built homes across the Greater Toronto Area — combining
                  old-world craftsmanship with modern project management. No subcontractor chaos, no
                  surprise invoices, no chasing answers.
                </p>
                <p>
                  You get one team, one schedule, and one point of contact from the first sketch to the
                  day you move in.
                </p>
                <div className="sign">— The Northcrest family</div>
              </div>
            </div>
          </section>

          {/* testimonials */}
          <section className="htest">
            <div className="wraph hhead center" data-reveal>
              <div className="kicker">Kind words</div>
              <h2>Homeowners who’d build with us again.</h2>
            </div>
            <div className="wraph htest-grid">
              {[
                { q: 'They made building a custom home feel calm. Every week we knew exactly what was happening.', by: 'The Patels · Forest Hill' },
                { q: 'On budget, on time, and the finish quality is unreal. Worth every penny.', by: 'M. Caruso · Oakville' },
                { q: 'They restored our century home without losing its soul. We’re obsessed.', by: 'J. & R. · Cabbagetown' },
              ].map((t, i) => (
                <div className="htest-card" key={t.by} data-reveal data-reveal-delay={`${i * 0.08}s`}>
                  <div className="q">“{t.q}”</div>
                  <div className="by">{t.by}</div>
                </div>
              ))}
            </div>
          </section>

          {/* consult */}
          <section id="contact" className="hcta">
            <div className="wraph">
              <div className="hhead center" data-reveal style={{ marginBottom: 8 }}>
                <div className="kicker">Start your build</div>
                <h2>Let’s design your home.</h2>
              </div>
              <form className="hform" onSubmit={(e) => e.preventDefault()} data-reveal data-reveal-delay="0.1s">
                <input className="span2" type="text" placeholder="Full name" aria-label="Name" />
                <input type="email" placeholder="Email" aria-label="Email" />
                <input type="tel" placeholder="Phone" aria-label="Phone" />
                <select aria-label="Project type" defaultValue="">
                  <option value="" disabled>Project type</option>
                  <option>New custom home</option>
                  <option>Restoration / renovation</option>
                  <option>Infill / teardown</option>
                </select>
                <select aria-label="Budget" defaultValue="">
                  <option value="" disabled>Budget range</option>
                  <option>$750k – $1.5M</option>
                  <option>$1.5M – $3M</option>
                  <option>$3M+</option>
                </select>
                <button className="hbtn span2" type="submit" style={{ width: '100%' }}>Request a consultation</button>
              </form>
            </div>
          </section>

          <footer className="hfoot">
            <div className="wraph">
              <div className="hlogo">North<b style={{ color: 'var(--h-brass)' }}>crest</b></div>
              © 2026 Northcrest Custom Homes · Greater Toronto Area · (416) 555-0140
            </div>
          </footer>
        </div>
      )}
    </div>
  )
}
