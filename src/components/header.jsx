import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  BriefcaseBusiness,
  FolderOpen,
  GraduationCap,
  Mail,
  BookOpen,
  ArrowUpRight,
  ChevronDown,
  ArrowUp,
  ArrowDownRight,
  FileText,
  ContactRound,
  House,
  UserRound,
} from 'lucide-react'
import { ThemeIcon } from './ui/theme-icon'
import { useIcon, ReadingProgress, sections } from '../interactions'
import { contact } from '../profile'
import '../navigation.css'

const links = [
  ['Experience', BriefcaseBusiness],
  ['Research', BookOpen],
  ['Projects', FolderOpen],
  ['Learning', GraduationCap],
  ['Contact', Mail],
]

function Mark() {
  return (
    <svg width="19" height="19" viewBox="0 0 32 32" className="signature" aria-hidden="true">
      {[0, 90, 180, 270].map((angle) => (
        <path
          key={angle}
          transform={'rotate(' + angle + ' 16 16)'}
          fill="currentColor"
          d="M15 14C10 13 4 9 5 5a4 4 0 0 1 7-1C15 7 15 10 15 14Z"
        />
      ))}
      <circle cx="16" cy="16" r="2.4" fill="currentColor" />
    </svg>
  )
}

function useActiveSection() {
  const [active, setActive] = useState('')

  useLayoutEffect(() => {
    const blocks = [...document.querySelectorAll('main section[id]')]
    const initial = document.getElementById(location.hash.slice(1))
    const listeners = new AbortController()
    const options = { signal: listeners.signal, passive: true }
    const hasScrollEnd = 'onscrollend' in document
    let aligning = Boolean(initial?.closest('main section'))
    if (aligning) {
      initial.scrollIntoView({ behavior: 'instant' })
      // A direct section link can be restored before the typeface has loaded.
      // Keep the link aligned unless the visitor has already moved on.
      const interrupt = () => {
        aligning = false
      }
      for (const event of ['pointerdown', 'keydown', 'wheel', 'touchstart']) {
        window.addEventListener(event, interrupt, { ...options, once: true })
      }
      document.fonts.ready.then(() => {
        if (!aligning || listeners.signal.aborted) return
        initial.scrollIntoView({ behavior: 'instant' })
        aligning = false
        update()
      })
    }

    function currentId() {
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      if (atBottom) return blocks.at(-1).id
      // Read just below the floating nav, even on short landscape screens.
      const marker = Math.max(110, Math.min(window.innerHeight * 0.32, 260))
      return blocks.findLast((section) => section.getBoundingClientRect().top <= marker)?.id
    }

    let timer
    function settle() {
      if (aligning || document.querySelector('.project-dialog[open]')) return
      const id = currentId()
      setActive(id)
      const hash = id && id !== 'home' ? '#' + id : ''
      if (location.hash !== hash) {
        history.replaceState(history.state, '', location.pathname + location.search + hash)
      }
    }
    function update(event) {
      setActive(currentId())
      clearTimeout(timer)
      if (!hasScrollEnd || event?.type === 'resize') timer = setTimeout(settle, 200)
    }

    update()
    window.addEventListener('scroll', update, options)
    document.addEventListener('scrollend', settle, options)
    window.addEventListener('resize', update, options)
    return () => {
      clearTimeout(timer)
      listeners.abort()
    }
  }, [])

  return active
}

export function Header() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  const active = useActiveSection()
  const [panel, setPanel] = useState(null)
  const container = useRef(null)
  const expanded = panel === 'identity'
  const menuOpen = panel === 'navigation'
  const toggle = (id) => setPanel((current) => (current === id ? null : id))

  useEffect(() => {
    if (!panel) return
    const outside = (event) => {
      if (!container.current.contains(event.target)) setPanel(null)
    }
    const escape = (event) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      container.current.querySelector('[aria-expanded=true]')?.focus()
      setPanel(null)
    }
    const resize = matchMedia('(max-width: 900px)')
    const close = () => setPanel(null)
    resize.addEventListener('change', close)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape, true)
    return () => {
      resize.removeEventListener('change', close)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape, true)
    }
  }, [panel])
  useIcon(active, dark)
  const index = links.findIndex(([label]) => label.toLowerCase() === active)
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
    try {
      localStorage.setItem('theme', mode)
    } catch {
      /* Storage may be disabled. */
    }
  }

  return (
    <header
      ref={container}
      data-panel={panel}
      onClick={(event) => {
        if (event.target.closest('a')) setPanel(null)
      }}
    >
      <nav aria-label="Main">
        <div className="name-wrap">
          <div className="name-island">
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls="identity-links"
              onClick={() => toggle('identity')}
            >
              <Mark /> Arnav Bhanage <ChevronDown size={14} strokeWidth={2.3} />
            </button>
            <div id="identity-links" inert={!expanded}>
              <div>
                <a href="#home">
                  <House /> Home <ArrowUp />
                </a>
                <a href="#about">
                  <UserRound /> About me <ArrowDownRight />
                </a>
                <a href={contact.resume} target="_blank" rel="noopener noreferrer">
                  <FileText /> Resume <ArrowUpRight />
                </a>
                <a href="/?card">
                  <ContactRound /> Business card <ArrowUpRight />
                </a>
                <a href={'mailto:' + contact.email}>
                  <Mail /> Email <ArrowUpRight />
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="nav-links" style={{ '--link-count': links.length }}>
          <span
            aria-hidden="true"
            className="nav-highlight"
            style={{
              transform: 'translateX(' + position * 100 + '%)',
              opacity: index < 0 ? 0 : 1,
            }}
          />
          {links.map(([label, Icon], i) => (
            <a
              key={label}
              href={'#' + label.toLowerCase()}
              aria-current={index === i ? 'location' : undefined}
            >
              <Icon size={16} strokeWidth={1.7} aria-hidden="true" /> {label}
            </a>
          ))}
        </div>
        <span className="mobile-current">{active !== 'home' && sections[active]}</span>
        <button
          className="switch"
          onClick={() => {
            setPanel(null)
            toggleTheme()
          }}
          aria-label="Dark mode"
          aria-pressed={dark}
        >
          <ThemeIcon dark={dark} />
        </button>
        <button
          className="mobile-toggle"
          aria-expanded={menuOpen}
          aria-controls="section-menu"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          onClick={() => toggle('navigation')}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            aria-hidden="true"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <path d="M3 8H19" />
            <path d="M3 14H19" />
          </svg>
        </button>
      </nav>
      <div id="section-menu" inert={!menuOpen}>
        <div>
          {Object.entries(sections).map(([id, label]) => (
            <a href={'#' + id} key={id} aria-current={active === id ? 'location' : undefined}>
              {label}
              <ArrowDownRight size={15} />
            </a>
          ))}
        </div>
      </div>
      <ReadingProgress />
    </header>
  )
}
