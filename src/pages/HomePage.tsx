import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { BlueprintBackground } from '../components/BlueprintBackground'
import { Nav } from '../components/Nav'
import { Hero } from '../components/Hero'
import { Marquee } from '../components/Marquee'
import { Services } from '../components/Services'
import { Work } from '../components/Work'
import { TemplatesTeaser } from '../components/TemplatesTeaser'
import { About } from '../components/About'
import { Process } from '../components/Process'
import { GrowthSection } from '../components/GrowthSection'
import { Pricing } from '../components/Pricing'
import { Contact } from '../components/Contact'
import { Footer } from '../components/Footer'

type HomeState = { scrollTo?: string } | null

export function HomePage() {
  const loc = useLocation()

  // When arriving from another page (e.g. a demo's "I want this site"),
  // scroll to the requested section once rendered.
  useEffect(() => {
    const state = loc.state as HomeState
    if (state?.scrollTo) {
      const id = state.scrollTo
      const t = setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
      }, 60)
      return () => clearTimeout(t)
    }
  }, [loc])

  return (
    <>
      <BlueprintBackground />
      <Nav />
      <Hero />
      <Marquee />
      <Services />
      <Work />
      <TemplatesTeaser />
      <About />
      <Process />
      <GrowthSection />
      <Pricing />
      <Contact />
      <Footer />
    </>
  )
}
