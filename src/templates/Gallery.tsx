import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BlueprintBackground } from '../components/BlueprintBackground'
import { Nav } from '../components/Nav'
import { Footer } from '../components/Footer'
import { Reveal } from '../components/Reveal'
import { TemplateCard } from '../components/TemplateCard'
import { TEMPLATES } from './registry'

export default function Gallery() {
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = 'Templates — IdealDevOps'
    return () => {
      document.title = 'IdealDevOps — Fjorian Musaraj · Full-Stack Developer'
    }
  }, [])

  return (
    <>
      <BlueprintBackground />
      <Nav />
      <header style={{ padding: '64px 0 8px' }}>
        <div className="wrap">
          <div className="eyebrow load ld1">
            <span className="pulse" />
            Demo gallery · pick a starting point
          </div>
          <h1 className="load ld2" style={{ maxWidth: 820 }}>
            Templates, ready to <span className="hl">make yours.</span>
          </h1>
          <p className="hero-sub load ld3" style={{ maxWidth: 620 }}>
            These are real, browsable demo sites — one per industry. Click in, look around, and when
            one feels right, hit <strong style={{ color: 'var(--text)' }}>“I want this site.”</strong>{' '}
            I customize it for your business and deploy it live.
          </p>
        </div>
      </header>

      <section style={{ paddingTop: 40 }}>
        <div className="wrap">
          <div className="tmpl-grid tmpl-grid-lg">
            {TEMPLATES.map((t) => (
              <Reveal key={t.slug}>
                <TemplateCard t={t} />
              </Reveal>
            ))}
          </div>

          <Reveal className="tmpl-more">
            <span className="sec-tag">// more on the way</span>
            <p>
              E-commerce, real estate, fitness, and professional-services templates are next. Need
              something specific?{' '}
              <Link to="/" state={{ scrollTo: 'contact' }} style={{ color: 'var(--accent)' }}>
                Tell me what you need →
              </Link>
            </p>
          </Reveal>
        </div>
      </section>

      <Footer />
    </>
  )
}
