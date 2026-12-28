import { useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { DroneHero } from './hero/DroneHero'
import { ScrollStroke } from './components/ui/scroll-stroke'
import './waves.css'

import { BriefcaseBusiness, FolderOpen, Award, Mail } from 'lucide-react'
import { ThemeIcon } from './components/ui/theme-icon'
import { usePageMotion } from './use-page-motion'
import { Projects } from './components/projects'
import './navigation.css'

const links = [
  ['Experience', BriefcaseBusiness, '#347bf6'],
  ['Projects', FolderOpen, '#8654ec'],
  ['Certification', Award, '#ef8631'],
  ['Contact', Mail, '#10ac90'],
]

function useActiveSection() {
  const [active, setActive] = useState('')

  useLayoutEffect(() => {
    const sections = [...document.querySelectorAll('main section')]
    const initial = document.getElementById(location.hash.slice(1))
    if (sections.includes(initial)) initial.scrollIntoView({ behavior: 'instant' })

    function currentId() {
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      if (atBottom) return sections.at(-1).id
      // Read just below the floating nav, even on short landscape screens.
      const marker = Math.max(110, Math.min(window.innerHeight * 0.32, 260))
      return sections.findLast(section => section.getBoundingClientRect().top <= marker)?.id
    }

    let timer
    function update() {
      const id = currentId()
      setActive(id)
      // Wait for smooth anchor jumps to finish before updating the address.
      clearTimeout(timer)
      timer = setTimeout(() => {
        const hash = id && id !== 'home' ? '#' + id : ''
        if (location.hash !== hash) {
          history.replaceState(history.state, '', location.pathname + location.search + hash)
        }
      }, 160)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return active
}

function Header() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  const active = useActiveSection()
  const index = links.findIndex(([label]) => label.toLowerCase() === active)
  // Research has no nav item. Fade the highlight in place until Contact.
  const position = active === 'research' ? 2 : Math.max(0, index)

  function toggleTheme() {
    const mode = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = mode
    setDark(!dark)
    try { localStorage.setItem('theme', mode) } catch { /* Storage may be disabled. */ }
  }

  return (
    <header>
      <nav aria-label="Main">
        <div className="nav-links">
          <span aria-hidden="true" className="nav-highlight" style={{
            transform: `translateX(${position * 100}%)`,
            opacity: index < 0 ? 0 : 1,
          }} />
          {links.map(([label, Icon, tint], i) => (
            <a key={label} href={'#' + label.toLowerCase()} aria-current={index === i ? 'location' : undefined}>
              <span className="glass-icon" style={{ '--tint': tint }} aria-hidden="true">
                <Icon size={18} strokeWidth={1.8} />
              </span>
              {label}
            </a>
          ))}
        </div>
        <button className="switch" onClick={toggleTheme} aria-label="Dark mode" aria-pressed={dark}>
          <ThemeIcon dark={dark} />
        </button>
      </nav>
    </header>
  )
}

function App() {
  const main = useRef(null)
  usePageMotion(main)

  return (
    <>
      <div className="waves" aria-hidden="true">
        <div className="wave sky" />
        <div className="wave swell" />
        <div className="wave crest" />
      </div>
      <Header />
      <main ref={main}>
        <ScrollStroke />
        <DroneHero name="Arnav Bhanage">
          <p>Computer Engineering student at TCET<br/>AI intern at Reliance Jio</p>
        </DroneHero>
        <div className="drafts">
          <section id="experience">
            <h2>Experience</h2>
            <h3>Reliance Jio · AI intern</h3>
            <p>I’m currently interning at Reliance Jio. I’m especially interested in how banks can use applied AI to understand transactions and spot unusual activity.</p>
            <h3>Model United Nations · Research Head</h3>
            <p>I’ve taken on a leadership role as Research Head for Model United Nations.</p>
          </section>
          <Projects />
          <section id="certification">
            <h2>Certification</h2>
            <p>Completed courses and courses in progress. I’ll add course titles and credentials here.</p>
          </section>
          <section id="research">
            <h2>Research interests</h2>
            <p>How do payments move between banks? What can transaction data tell us about risk? These questions guide my interest in FinTech, payment infrastructure and financial intelligence.</p>
            <h3>Currently exploring</h3>
            <p>MCP, RCA, AI agents and financial system architecture.</p>
          </section>
          <section id="contact">
            <h2>Contact</h2>
            <p>I’d be happy to discuss applied AI, payment security and research opportunities.</p>
          </section>
        </div>
      </main>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
