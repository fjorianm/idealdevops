import { useEffect, useRef, useState, type MouseEvent } from 'react'

/**
 * Attach to a demo's root element. Intercepts clicks on in-page "#section" links
 * and smooth-scrolls to them, instead of letting HashRouter treat "#section" as a
 * route (which would bounce the user back to the homepage). Leaves tel:/mailto:/
 * router links untouched.
 */
export function handleDemoAnchorClick(e: MouseEvent<HTMLElement>) {
  const a = (e.target as HTMLElement).closest('a')
  if (!a) return
  const href = a.getAttribute('href') || ''
  if (href.startsWith('#') && href.length > 1) {
    const el = document.getElementById(href.slice(1))
    if (el) {
      e.preventDefault()
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }
}

const prefersReduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Reveals any [data-reveal] element in the document when it scrolls into view
 * (adds .rv-in). Optional per-element stagger via data-reveal-delay="0.12s".
 * Call once near the top of a demo component.
 */
export function useScrollReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (prefersReduced()) {
      els.forEach((el) => el.classList.add('rv-in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('rv-in')
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.14, rootMargin: '0px 0px -8% 0px' },
    )
    els.forEach((el) => {
      const d = el.dataset.revealDelay
      if (d) el.style.transitionDelay = d
      io.observe(el)
    })
    return () => io.disconnect()
  }, [])
}

const easeOut = (p: number) => 1 - Math.pow(1 - p, 3)

/** Counts up to `end` when scrolled into view. */
export function CountUp({
  end,
  prefix = '',
  suffix = '',
  duration = 1500,
  className,
}: {
  end: number
  prefix?: string
  suffix?: string
  duration?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const [val, setVal] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReduced()) {
      setVal(end)
      return
    }
    let raf = 0
    let started = false
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !started) {
            started = true
            const t0 = performance.now()
            const step = (t: number) => {
              const p = Math.min(1, (t - t0) / duration)
              setVal(Math.round(easeOut(p) * end))
              if (p < 1) raf = requestAnimationFrame(step)
            }
            raf = requestAnimationFrame(step)
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [end, duration])

  return (
    <span ref={ref} className={className}>
      {prefix}
      {val.toLocaleString()}
      {suffix}
    </span>
  )
}

/**
 * Subtle parallax: translates the element on scroll by `speed` fraction of the
 * viewport offset. CSS-only feel, no library. Disabled for reduced-motion.
 */
export function useParallax(speed = 0.15) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || prefersReduced()) return
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect()
        const offset = rect.top * -speed
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`
        raf = 0
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [speed])
  return ref
}
