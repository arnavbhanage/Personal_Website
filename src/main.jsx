import { useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { DroneHero } from './hero/DroneHero'
import { ScrollStroke } from './components/ui/scroll-stroke'
import './waves.css'

import { BriefcaseBusiness, FolderOpen, GraduationCap, Mail, BookOpen } from 'lucide-react'
import { ThemeIcon } from './components/ui/theme-icon'
import { usePageMotion } from './use-page-motion'
import { Projects } from './components/projects'
import { About, Experience, Research, Profile } from './components/profile'
import './navigation.css'
import { useIcon, ReadingProgress } from './interactions'
import { ExtraPage, view } from './extras'
import './extras.css'

const links = [
  ['Experience', BriefcaseBusiness, '#347bf6'],
  ['Research', BookOpen, '#147aaf'],
  ['Projects', FolderOpen, '#8654ec'],
  ['Learning', GraduationCap, '#ef8631'],
  ['Contact', Mail, '#10ac90'],
]

function useActiveSection() {
  const [active, setActive] = useState('')

  useLayoutEffect(() => {
    const sections = [...document.querySelectorAll('main section')]
    const initial = document.getElementById(location.hash.slice(1))
    if (initial?.closest('main section')) initial.scrollIntoView({ behavior: 'instant' })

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
  useIcon(active, dark)
  const index = links.findIndex(([label, , , id]) => (id ?? label.toLowerCase()) === active)
  // In between linked sections, fade the highlight where it last rested.
  const [lastIndex, setLastIndex] = useState(0)
  useLayoutEffect(() => {
    if (index >= 0) setLastIndex(index)
  }, [index])
  const position = index < 0 ? lastIndex : index

  function toggleTheme() {
    const mode = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = mode
    setDark(!dark)
    try { localStorage.setItem('theme', mode) } catch { /* Storage may be disabled. */ }
  }

  return (
    <header>
      <ReadingProgress />
      <nav aria-label="Main">
        <div className="nav-links" style={{ '--link-count': links.length }}>
          <span aria-hidden="true" className="nav-highlight" style={{
            transform: `translateX(${position * 100}%)`,
            opacity: index < 0 ? 0 : 1,
          }} />
          {links.map(([label, Icon, tint, id], i) => (
            <a key={label} href={'#' + (id ?? label.toLowerCase())} aria-current={index === i ? 'location' : undefined}>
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

function Portfolio() {
  const main = useRef(null)
  usePageMotion(main)

  return (
    <>
      <Header />
      <main ref={main}>
        <ScrollStroke />
        <DroneHero name="Arnav Bhanage">
          <p>Computer Engineering student at TCET</p>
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

if (view) document.title = { card: 'Business card', changelog: 'Changelog', 404: 'Page not found' }[view] + ' · Arnav Bhanage'

createRoot(document.getElementById('root')).render(<>
  <div className="waves" aria-hidden="true">
    <div className="wave sky" />
    <div className="wave swell" />
    <div className="wave crest" />
  </div>
  {view ? <ExtraPage /> : <Portfolio />}
</>)
