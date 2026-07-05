import { MARQUEE } from '../data'

export function Marquee() {
  const line = MARQUEE.join(' · ') + ' · '
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        <span>{line}&nbsp;</span>
        <span>{line}&nbsp;</span>
      </div>
    </div>
  )
}
