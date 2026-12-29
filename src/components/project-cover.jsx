import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

const ConstructionScene = lazy(() => import('../construction/ConstructionScene'))

let supported
function supportsWebGL() {
  if (supported === undefined) {
    const context = document.createElement('canvas').getContext('webgl2')
    supported = Boolean(context)
    context?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return supported
}

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.fail() }
  render() { return this.state.failed ? null : this.props.children }
}

function SiteView({ project, clock, obscured }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(false)
  const [failed, setFailed] = useState(false)
  const fail = useCallback(() => setFailed(true), [])
  const show = useCallback(() => setReady(true), [])

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let inFrame = false
    function sync() {
      const canPlay = inFrame && !document.hidden && !media.matches
      setVisible(canPlay)
      if (canPlay && supportsWebGL()) setLoaded(true)
      if (media.matches) {
        setLoaded(false)
        setReady(false)
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      inFrame = entry.isIntersecting
      sync()
    })
    observer.observe(ref.current)
    document.addEventListener('visibilitychange', sync)
    media.addEventListener('change', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      media.removeEventListener('change', sync)
    }
  }, [])

  const live = loaded && !failed
  return (
    <div className={'project-cover construction ' + project.id} ref={ref}>
      <div className="worksite" aria-hidden="true">
        {(!live || !ready) && <img src={project.poster} loading="lazy" alt="" />}
        {live && <SceneBoundary fail={fail}>
          <Suspense fallback={null}>
            <ConstructionScene site={project.id} status={project.status} active={visible && !paused && !obscured}
              clock={clock} ready={show} fail={fail} />
          </Suspense>
        </SceneBoundary>}
      </div>
      {live && ready && <button type="button" className="scene-toggle" onClick={() => setPaused(!paused)}
        aria-label={(paused ? 'Play ' : 'Pause ') + project.title + ' animation'}>
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>}
    </div>
  )
}

export function ProjectCover(props) {
  const { project } = props
  if (!project.image) return <SiteView {...props} />
  return <div className={'project-cover ' + project.id} aria-hidden="true">
    <img src={project.image} alt="" />
  </div>
}
