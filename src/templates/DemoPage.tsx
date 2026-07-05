import { lazy, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getTemplate } from './registry'

// Heavy themed demos — each its own code-split chunk, loaded only when visited.
const DEMOS: Record<string, ReturnType<typeof lazy>> = {
  construction: lazy(() => import('./demos/ConstructionDemo')),
  restaurant: lazy(() => import('./demos/RestaurantDemo')),
  trades: lazy(() => import('./demos/TradesDemo')),
  salon: lazy(() => import('./demos/SalonDemo')),
  northcrest: lazy(() => import('./demos/NorthcrestDemo')),
  summitroof: lazy(() => import('./demos/SummitRoofDemo')),
  topshield: lazy(() => import('./demos/TopShieldDemo')),
  invoice: lazy(() => import('./demos/InvoiceDemo')),
  'ai-agent': lazy(() => import('./demos/AiAgentDemo')),
  speedlead: lazy(() => import('./demos/SpeedLeadDemo')),
}

export default function DemoPage() {
  const { slug } = useParams()
  const meta = getTemplate(slug)
  const Demo = slug ? DEMOS[slug] : undefined

  useEffect(() => {
    window.scrollTo(0, 0)
    if (meta) document.title = `${meta.name} — IdealDevOps template`
    return () => {
      document.title = 'IdealDevOps — Fjorian Musaraj · Full-Stack Developer'
    }
  }, [meta])

  if (!meta || !Demo) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          textAlign: 'center',
          background: 'var(--bg)',
          color: 'var(--text)',
          fontFamily: "'Hanken Grotesk', sans-serif",
          gap: 12,
          padding: 24,
        }}
      >
        <div>
          <h1 style={{ fontFamily: "'Bricolage Grotesque'", marginBottom: 12 }}>
            Template not found
          </h1>
          <Link to="/templates" className="btn">
            ◂ Back to templates
          </Link>
        </div>
      </div>
    )
  }

  return <Demo />
}
