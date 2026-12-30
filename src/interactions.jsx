import { useEffect, useRef } from 'react'
import { Keyboard, X } from 'lucide-react'
import { gsap, useGSAP, motionAllowed } from './gsap'

export const version = '1.1.0'
export const sections = {
  home: 'Home', about: 'About me', experience: 'Experience', research: 'Research',
  projects: 'Projects', learning: 'Learning', leadership: 'Leadership',
  skills: 'Skills & interests', beyond: 'Beyond engineering', contact: 'Contact',
}

export function useIcon(id, dark) {
  useEffect(() => {
    const icon = document.querySelector('link[rel="icon"]') || document.createElement('link')
    icon.rel = 'icon'
    const label = id && id !== 'home' ? id[0].toUpperCase() : 'A'
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="' +
      (dark ? '#242633' : '#dce6ff') + '"/><text x="16" y="23" text-anchor="middle" font-family="Arial" font-size="21" font-weight="bold" fill="' +
      (dark ? '#fff' : '#151631') + '">' + label + '</text><circle cx="26" cy="24" r="2" fill="#807aff"/></svg>'
    icon.href = !id || id === 'home' ? '/icon.svg' : 'data:image/svg+xml,' + encodeURIComponent(svg)
    if (!icon.isConnected) document.head.append(icon)
  }, [id, dark])
}

export function ReadingProgress() {
  const bar = useRef(null)
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add(motionAllowed, () => {
      gsap.fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: true } })
    })
    return () => media.revert()
  })
  return <div aria-hidden="true" className="reading" ref={bar} />
}

export function useMagnets() {
  useEffect(() => {
    const media = matchMedia(motionAllowed + ' and (hover:hover) and (pointer:fine)')
    const controls = document.querySelectorAll('.switch, .email-link, .document-link, .hero-actions a, .utility .pill, .keys')
    const abort = new AbortController()
    for (const control of controls) {
      const reset = () => control.style.removeProperty('translate')
      control.addEventListener('pointermove', event => {
        if (!media.matches || event.pointerType !== 'mouse') return
        const rect = control.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width - .5
        const y = (event.clientY - rect.top) / rect.height - .5
        control.style.translate = (x * 11) + 'px ' + (y * 9) + 'px'
      }, { signal: abort.signal })
      for (const type of ['pointerleave', 'pointercancel', 'blur']) control.addEventListener(type, reset, { signal: abort.signal })
      media.addEventListener('change', reset, { signal: abort.signal })
    }
    return () => abort.abort()
  }, [])
}

function cycle(event, container, forward) {
  const links = [...container.querySelectorAll('a')]
  const i = links.includes(event.target) ? links.indexOf(event.target) : forward ? -1 : 0
  links[(i + (forward ? 1 : -1) + links.length) % links.length].focus()
  event.preventDefault()
}

export function Shortcuts() {
  const menu = useRef(null)
  useMagnets()
  useEffect(() => {
    const dialog = menu.current
    let input = '', last = 0, timer
    function keys(event) {
      const { key, target } = event
      if (event.defaultPrevented || event.altKey || target.closest('input,textarea,select,[contenteditable]')) return
      if (dialog.open) {
        if (key === 'ArrowDown' || key === 'ArrowUp') cycle(event, dialog, key === 'ArrowDown')
        return
      }
      if (document.querySelector('dialog[open]') || event.ctrlKey || event.metaKey) return
      if (key === '?' && !event.repeat) {
        event.preventDefault()
        dialog.showModal()
      } else if (target.closest('.nav-links') && ['ArrowLeft','ArrowRight'].includes(key)) {
        cycle(event, target.closest('.nav-links'), key === 'ArrowRight')
      } else if (/^[a-z]$/i.test(key) && !event.repeat) {
        const now = performance.now()
        input = ((now - last > 1300 ? '' : input) + key.toLowerCase()).slice(-5)
        last = now
        if (input === 'barca' || input === 'vinyl') {
          clearTimeout(timer)
          document.body.dataset.secret = input
          timer = setTimeout(() => delete document.body.dataset.secret, 5500)
          input = ''
        }
      }
    }
    document.addEventListener('keydown', keys)
    return () => {
      document.removeEventListener('keydown', keys)
      clearTimeout(timer)
      delete document.body.dataset.secret
    }
  }, [])
  return <>
    <button className="keys" onClick={() => menu.current.showModal()} aria-keyshortcuts="?"><Keyboard size={18}/> Shortcuts</button>
    <dialog className="jump" ref={menu} aria-label="Jump to section">
      <div><strong>Jump to section</strong><button aria-label="Close" onClick={() => menu.current.close()}><X size={18}/></button></div>
      {Object.entries(sections).map(([id, title]) => <a key={id} href={'#'+id} onClick={() => {
        menu.current.close()
        const destination = document.getElementById(id)
        destination.tabIndex = -1
        destination.focus({ preventScroll: true })
      }}>{title}</a>)}
      <small>? Open menu · ↑ ↓ Choose · Enter Go · Esc Close</small>
    </dialog>
  </>
}
