import { Reveal } from './Reveal'
import { TiltCard } from './TiltCard'
import { SERVICES, type Service } from '../data'

function ServiceCard({ service }: { service: Service }) {
  return (
    <Reveal>
      <TiltCard className="card" dataId={service.id}>
        <div className="ic">{service.icon}</div>
        <h3>{service.title}</h3>
        <p>{service.body}</p>
        <ul>
          {service.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </TiltCard>
    </Reveal>
  )
}

export function Services() {
  return (
    <section id="services">
      <div className="wrap">
        <Reveal className="sec-head">
          <span className="sec-tag">// what i build</span>
          <h2>Services built for real businesses.</h2>
          <p>
            A clean website that brings in leads, or a custom tool that runs your operation — I
            handle design, build, and deployment.
          </p>
        </Reveal>
        <div className="grid">
          {SERVICES.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      </div>
    </section>
  )
}
