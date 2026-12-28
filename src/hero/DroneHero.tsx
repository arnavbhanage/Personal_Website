import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { RotateCcw, SkipForward } from 'lucide-react'
import { layoutName } from './layout'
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

export function DroneHero({ name = 'Arnav Bhanage', children }: { name?: string; children: ReactNode }) {
  const layout = useMemo(() => layoutName(name), [name])
  const heading = useRef<HTMLHeadingElement>(null)
  const [mode, setMode] = useState<'still' | 'playing' | 'complete' | 'disabled'>(() =>
    matchMedia(reduce).matches
      ? 'disabled'
      : location.hash && location.hash !== '#home'
        ? 'still'
        : 'playing',
  )
  const [ready, setReady] = useState(false)
  const [requestedAt, setRequestedAt] = useState(() => performance.now())
  const complete = useCallback(() => setMode('complete'), [])
  const disable = useCallback(() => setMode('disabled'), [])
  const started = useCallback(() => setReady(true), [])
  const playing = mode === 'playing'
  const active = playing || mode === 'complete'

  useEffect(() => {
    const media = matchMedia(reduce)
    function change() {
      setMode(media.matches ? 'disabled' : 'still')
      setReady(false)
    }
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])

  const skip = useCallback(() => setMode(ready ? 'complete' : 'still'), [ready])
  useEffect(() => {
    if (!playing) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') skip()
    }
    const scroll = () => {
      if (scrollY > innerHeight * 0.52) skip()
    }
    const timeout = window.setTimeout(skip, ready ? 10500 : 5500)
    window.addEventListener('keydown', key)
    window.addEventListener('scroll', scroll, { passive: true })
    return () => {
      clearTimeout(timeout)
      window.removeEventListener('keydown', key)
      window.removeEventListener('scroll', scroll)
    }
  }, [playing, skip, ready])

  if (!layout) {
    return (
      <section id="home">
        <h1>{name}</h1>
        {children}
      </section>
    )
  }

  return (
    <section id="home" className="drone-hero" data-flight={mode}>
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
      {active && (
        <SceneBoundary onFail={disable}>
          <Suspense fallback={null}>
            <Stage
              layout={layout}
              heading={heading}
              complete={complete}
              started={started}
              skip={!playing}
              requestedAt={requestedAt}
              disable={disable}
            />
          </Suspense>
        </SceneBoundary>
      )}
      {mode !== 'disabled' && (
        <button
          className="flight-control"
          onClick={() => {
            if (playing) skip()
            else {
              setRequestedAt(performance.now())
              setMode('playing')
            }
          }}
        >
          {playing ? <SkipForward size={15} /> : <RotateCcw size={15} />}
          {playing ? 'Skip intro' : 'Replay assembly'}
        </button>
      )}
    </section>
  )
}
