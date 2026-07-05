import { Terminal } from './Terminal'
import { STATS } from '../data'

export function Hero() {
  return (
    <header id="top">
      <div className="wrap">
        <div className="hero">
          <div className="hero-copy">
            <div className="eyebrow load ld1">
              <span className="pulse" />
              Available for new projects · Toronto / GTA
            </div>
            <h1 className="load ld2">
              Full-stack development
              <br />
              that <span className="hl">actually ships.</span>
            </h1>
            <p className="hero-sub load ld3">
              I design and build fast, modern websites and custom web apps for businesses, trades,
              and startups across the Greater Toronto Area — from first sketch to live deployment.
            </p>
            <div className="hero-cta load ld4">
              <a href="#contact" className="btn">Start a project →</a>
              <a href="#work" className="btn btn-ghost">See my work</a>
            </div>
            <div className="hero-stats load ld5">
              {STATS.map((s) => (
                <div className="stat" key={s.n + s.l}>
                  <div className="n">{s.n}</div>
                  <div className="l">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
          <Terminal />
        </div>
      </div>
    </header>
  )
}
