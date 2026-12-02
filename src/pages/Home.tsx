import { FloatingHero } from '../components/hero/FloatingHero'
import { SectionRail } from '../components/layout/SectionRail'
import { About } from '../sections/About'
import { Contact } from '../sections/Contact'
import { Publications } from '../sections/Publications'
import { Research } from '../sections/Research'
import { Service } from '../sections/Service'
import { Skills } from '../sections/Skills'

export function Home() {
  return (
    <main className="home-rail-space">
      <SectionRail />
      <FloatingHero />
      <About />
      <Research />
      <Publications />
      <Skills />
      <Service />
      <Contact />
    </main>
  )
}
