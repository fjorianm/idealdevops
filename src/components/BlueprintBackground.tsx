import { useEffect } from 'react'

// Cursor-reactive blueprint grid + lime glow. The only "wow" that needs JS:
// a throttled pointermove writes --mx/--my CSS vars consumed by the CSS masks/gradients.
export function BlueprintBackground() {
  useEffect(() => {
    const root = document.documentElement
    let raf = 0
    const onMove = (e: PointerEvent) => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        root.style.setProperty('--mx', `${e.clientX}px`)
        root.style.setProperty('--my', `${e.clientY}px`)
        raf = 0
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="bg-layers" aria-hidden="true">
      <div className="bg-grid" />
      <div className="bg-glow" />
      <div className="bg-grain" />
    </div>
  )
}
