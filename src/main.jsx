import { useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { DroneHero } from './hero/DroneHero'
import { ScrollStroke } from './components/ui/scroll-stroke'
import './waves.css'

import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { contact } from './profile'
import { Header } from './components/header'
import { usePageMotion } from './use-page-motion'
import { Projects } from './components/projects'
import { About, Experience, Research, Profile } from './components/profile'
import { ExtraPage, view } from './extras'
import './extras.css'

function Portfolio() {
  const main = useRef(null)
  usePageMotion(main)

  return (
    <>
      <a className="skip-content" href="#about">
        Skip to main content
      </a>
      <Header />
      <main ref={main}>
        <ScrollStroke />
        <DroneHero name="Arnav Bhanage">
          <p>Computer Engineering student at TCET</p>
          <div className="hero-actions">
            <a href="#projects">
              View projects <ArrowDownRight size={17} />
            </a>
            <a href={contact.resume} target="_blank" rel="noopener noreferrer">
              Resume <ArrowUpRight size={17} />
            </a>
          </div>
        </DroneHero>
        <div className="drafts">
          <About />
          <Experience />
          <Research />
          <Projects />
          <Profile />
        </div>
      </main>
    </>
  )
}

if (view)
  document.title =
    { card: 'Business card', changelog: 'Changelog', 404: 'Page not found' }[view] + ' · Arnav Bhanage'

createRoot(document.getElementById('root')).render(
  <>
    <div className="waves" aria-hidden="true">
      <div className="wave sky" />
      <div className="wave swell" />
      <div className="wave crest" />
    </div>
    {view ? <ExtraPage /> : <Portfolio />}
  </>,
)
