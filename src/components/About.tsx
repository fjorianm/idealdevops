import { Reveal } from './Reveal'
import { CREDS } from '../data'

export function About() {
  return (
    <section id="about">
      <div className="wrap">
        <div className="about">
          <Reveal>
            <span className="sec-tag">// about me</span>
            <h2 className="about-head">Developer with a builder's mindset.</h2>
            <p>
              I'm <strong>Fjorian Musaraj</strong>, a full-stack developer based in the Greater
              Toronto Area. I hold a <strong>Bachelor's degree in Informatics</strong> and a{' '}
              <strong>Blockchain Development certificate from George Brown College</strong>.
            </p>
            <p>
              I come from a hands-on background in construction and business, so I don't just write
              code — I understand how real businesses run and what actually moves the needle for
              them. That means websites and tools that are practical, fast, and built to last.
            </p>
            <p>
              Every project is built end to end: clean design, solid engineering, and a deployment
              that just works.
            </p>
          </Reveal>
          <Reveal className="creds">
            <div className="creds-bar">
              <span className="dot" />
              ~/credentials.json
            </div>
            <div className="creds-list">
              {CREDS.map((c) => (
                <div className="cred" key={c.title}>
                  <div className="yr">{c.yr}</div>
                  <div>
                    <div className="t">{c.title}</div>
                    <div className="s">{c.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
