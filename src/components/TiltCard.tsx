import { useRef, type ReactNode } from 'react'

// Pointer-driven faux-3D tilt (CSS transforms only — no WebGL). Respects reduced-motion.
const prefersReduced =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function TiltCard({
  children,
  className = '',
  dataId,
  max = 7,
}: {
  children: ReactNode
  className?: string
  dataId?: string
  max?: number
}) {
  const ref = useRef<HTMLDivElement>(null)

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (prefersReduced) return
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    el.style.transform = `perspective(900px) translateY(-6px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg)`
  }
  function reset() {
    const el = ref.current
    if (el) el.style.transform = ''
  }

  return (
    <div
      ref={ref}
      className={className}
      data-id={dataId}
      onPointerMove={onMove}
      onPointerLeave={reset}
    >
      {children}
    </div>
  )
}
