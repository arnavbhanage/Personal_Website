import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { ArrowDown, RotateCcw, Rotate3D, SkipForward } from 'lucide-react'
import { layoutName } from './layout'
import { supportsWebGL } from '../webgl'
import './hero.css'

const Stage = lazy(() => import('./Stage'))
const reduce = '(prefers-reduced-motion: reduce)'

class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

// A deterministic pixel dissolve, limited to the hero. It reveals the first
// rendered frame and never delays the scene or intercepts navigation.
function PixelCurtain({ ready }: { ready: boolean }) {
  return (
    <div className="pixel-curtain" data-ready={ready} aria-hidden="true">
      {Array.from({ length: 112 }, (_, i) => {
        const x = i % 14,
          y = Math.floor(i / 14)
        const delay = (x + Math.abs(y - 4) * 0.8) * 15 + ((i * 73) % 97)
        return <i key={i} style={{ animationDelay: delay + 'ms' }} />
      })}
      <span>
        {Array.from({ length: 9 }, (_, i) => (
          <b key={i} style={{ animationDelay: -i * 0.129 + 's' }} />
        ))}
      </span>
    </div>
  )
}

type Mode = 'playing' | 'complete' | 'still' | 'disabled' | 'fallback'

export function DroneHero({ name = 'Arnav Bhanage', children }: { name?: string; children: ReactNode }) {
  const layout = useMemo(() => layoutName(name), [name])
  const heading = useRef<HTMLHeadingElement>(null)
  const target = useRef<HTMLButtonElement>(null)
  const [mode, setMode] = useState<Mode>(() =>
    matchMedia(reduce).matches
      ? 'disabled'
      : location.hash && location.hash !== '#home'
        ? 'still'
        : 'playing',
  )
  const [active, setActive] = useState(false)
  const [ready, setReady] = useState(false)
  const [take, setTake] = useState(0)
  const [curtain, setCurtain] = useState(mode === 'playing')
  const complete = useCallback(() => setMode('complete'), [])
  const disable = useCallback(() => setMode('fallback'), [])
  const started = useCallback(() => setReady(true), [])
  const playing = mode === 'playing'
  const fallback = mode === 'fallback'

  useEffect(() => {
    const media = matchMedia(reduce)
    const change = () => setMode((m) => (m === 'fallback' ? m : media.matches ? 'disabled' : 'still'))
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])

  useEffect(() => {
    if (active || fallback || !heading.current) return
    const load = () => (supportsWebGL() ? setActive(true) : disable())
    if (playing) {
      load()
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) load()
      },
      { rootMargin: '180px' },
    )
    observer.observe(heading.current)
    return () => observer.disconnect()
  }, [active, playing, fallback, disable])

  useEffect(() => {
    if (!playing) {
      setCurtain(false)
      return
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('dialog[open]')) complete()
    }
    const scroll = () => {
      if (scrollY > innerHeight * 0.45) complete()
    }
    const timeout = window.setTimeout(complete, ready ? 10500 : 3400)
    const remove = ready ? window.setTimeout(() => setCurtain(false), 700) : undefined
    window.addEventListener('keydown', key)
    window.addEventListener('scroll', scroll, { passive: true })
    return () => {
      clearTimeout(timeout)
      clearTimeout(remove)
      window.removeEventListener('keydown', key)
      window.removeEventListener('scroll', scroll)
    }
  }, [playing, complete, ready])

  if (!layout)
    return (
      <section id="home">
        <h1>{name}</h1>
        {children}
      </section>
    )

  return (
    <section id="home" className="drone-hero" data-flight={mode} data-ready={ready && !fallback}>
      <div className="hero-copy">
        <h1
          ref={heading}
          aria-label={name}
          style={
            {
              '--line-width': layout.width,
              '--line-height': layout.height,
            } as CSSProperties
          }
        >
          {layout.lines.map((line, i) => (
            <span key={i}>{line} </span>
          ))}
        </h1>
        {children}
      </div>
      <button
        className="inspection"
        ref={target}
        disabled={playing || !ready || fallback}
        aria-label="Rotate drone. Drag horizontally or use the arrow keys."
        type="button"
      >
        <span>
          <Rotate3D size={16} />
          Drag to rotate
        </span>
      </button>
      {active && !fallback && (
        <SceneBoundary onFail={disable}>
          <Suspense fallback={null}>
            <Stage
              layout={layout}
              heading={heading}
              target={target}
              complete={complete}
              started={started}
              skip={!playing}
              take={take}
              disable={disable}
              reduced={mode === 'disabled'}
            />
          </Suspense>
        </SceneBoundary>
      )}
      {curtain && playing && <PixelCurtain ready={ready} />}
      <div className="hero-controls">
        <a className="explore" href="#about">
          <ArrowDown size={16} />
          Scroll to explore
        </a>
        {!fallback && mode !== 'disabled' && (
          <button
            className="flight-control"
            onClick={() => {
              if (playing) complete()
              else {
                setTake((value) => value + 1)
                setMode('playing')
              }
            }}
          >
            {playing ? <SkipForward size={15} /> : <RotateCcw size={15} />}
            {playing ? 'Skip intro' : 'Replay assembly'}
          </button>
        )}
      </div>
    </section>
  )
}
