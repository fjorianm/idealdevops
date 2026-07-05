import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { DoveSymbol } from './components/Dove'
import { HomePage } from './pages/HomePage'

// Gallery + demos are code-split so the homepage stays light.
const Gallery = lazy(() => import('./templates/Gallery'))
const DemoPage = lazy(() => import('./templates/DemoPage'))
const GrowthPage = lazy(() => import('./pages/GrowthPage'))

function RouteFallback() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        fontFamily: "'Space Mono', monospace",
        color: 'var(--muted)',
        background: 'var(--bg)',
      }}
    >
      <span>loading…</span>
    </div>
  )
}

export default function App() {
  return (
    <>
      <DoveSymbol />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/templates" element={<Gallery />} />
          <Route path="/templates/:slug" element={<DemoPage />} />
          <Route path="/growth" element={<GrowthPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </Suspense>
    </>
  )
}
