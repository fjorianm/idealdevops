import { Link, useNavigate } from 'react-router-dom'

// The IdealDevOps frame that sits above every client demo. Stays neutral/dark so
// it reads as "this is a demo by IdealDevOps", regardless of the demo's own theme.
export function DemoBar({ name, industry }: { name: string; industry: string }) {
  const navigate = useNavigate()

  function wantThis() {
    navigate('/', { state: { scrollTo: 'contact', template: `${name} (${industry})` } })
  }

  return (
    <div className="demobar">
      <Link to="/templates" className="demobar-back">
        ◂ Back to templates
      </Link>
      <div className="demobar-tag">
        DEMO · <strong>{name}</strong>
      </div>
      <button className="demobar-cta" onClick={wantThis}>
        I want this site →
      </button>
    </div>
  )
}
