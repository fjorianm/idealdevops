import { Reveal } from './Reveal'
import { STEPS } from '../data'

export function Process() {
  return (
    <section id="process">
      <div className="wrap">
        <Reveal className="sec-head">
          <span className="sec-tag">// how it works</span>
          <h2>Simple process, no surprises.</h2>
        </Reveal>
        <div className="steps">
          {STEPS.map((s) => (
            <Reveal key={s.num}>
              <div className="step">
                <div className="num">{s.num}</div>
                <h4>{s.title}</h4>
                <p>{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
