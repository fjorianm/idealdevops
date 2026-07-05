import { Link } from 'react-router-dom'
import { Reveal } from './Reveal'

export function GrowthBanner() {
  return (
    <section style={{ paddingTop: 0 }}>
      <div className="wrap">
        <Reveal className="growth-banner">
          <div>
            <span className="gb-tag">// for contractors &amp; local businesses</span>
            <h3>Want it all in one monthly plan?</h3>
            <p>
              Website + 24/7 AI assistant + never-miss-a-lead system + hosting — built and maintained
              for you, from $249/mo. One extra job pays for it.
            </p>
          </div>
          <Link to="/growth" className="btn">
            See the Growth Plan →
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
