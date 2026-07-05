import { Reveal } from './Reveal'
import { PROJECTS } from '../data'

export function Work() {
  return (
    <section id="work">
      <div className="wrap">
        <Reveal className="sec-head">
          <span className="sec-tag">// selected work</span>
          <h2>A few things I've built.</h2>
          <p>
            Real projects, shipped and deployed — from multi-page business sites to full
            applications with custom backends.
          </p>
        </Reveal>
        <div className="work">
          {PROJECTS.map((p) => (
            <Reveal key={p.title}>
              <article className="proj">
                <div className="cat">{p.cat}</div>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
                <div className="stack">{p.stack}</div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
