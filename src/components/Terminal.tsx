import { useEffect, useRef } from 'react'
import { TERMINAL_LINES } from '../data'

// Live "deploy sequence" typewriter. Drives the term-body via a ref so the
// per-character animation stays cheap (no React re-render per keystroke).
export function Terminal() {
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const term = bodyRef.current
    if (!term) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const makeLine = () => {
      const div = document.createElement('div')
      div.className = 'term-line'
      return div
    }

    if (reduce) {
      TERMINAL_LINES.forEach((l) => {
        const d = makeLine()
        if (l.t === 'cmd') d.innerHTML = `<span class="pr">$</span> <span class="cmd">${l.s}</span>`
        else if (l.t === 'ok') d.innerHTML = `<span class="ok">${l.s}</span>`
        else d.innerHTML = `<span class="dim">${l.s}</span>`
        term.appendChild(d)
      })
      return
    }

    let li = 0
    let ci = 0
    let current: HTMLDivElement | null = null
    let timer = 0
    let cancelled = false

    const tick = () => {
      if (cancelled) return
      if (li >= TERMINAL_LINES.length) {
        timer = window.setTimeout(() => {
          term.innerHTML = ''
          li = 0
          ci = 0
          tick()
        }, 2600)
        return
      }
      const l = TERMINAL_LINES[li]
      if (ci === 0) {
        current = makeLine()
        if (l.t === 'cmd') current.innerHTML = '<span class="pr">$</span> <span class="cmd"></span><span class="caret"></span>'
        else if (l.t === 'ok') current.innerHTML = '<span class="ok"></span>'
        else current.innerHTML = '<span class="dim"></span>'
        term.appendChild(current)
      }
      const target = current!.querySelector('.cmd, .ok, .dim') as HTMLElement
      if (ci < l.s.length) {
        target.textContent += l.s.charAt(ci)
        ci++
        const speed = l.t === 'cmd' ? 38 : 14
        timer = window.setTimeout(tick, speed + Math.random() * 40)
      } else {
        const caret = current!.querySelector('.caret')
        if (caret && l.t === 'cmd') caret.remove()
        li++
        ci = 0
        timer = window.setTimeout(tick, l.t === 'cmd' ? 380 : 620)
      }
    }
    tick()

    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [])

  return (
    <div className="terminal load ld3" aria-hidden="true">
      <div className="term-bar">
        <span className="dot d1" />
        <span className="dot d2" />
        <span className="dot d3" />
        <span className="path">fjorian@idealdevops:~/projects</span>
      </div>
      <div className="term-body" ref={bodyRef} />
    </div>
  )
}
