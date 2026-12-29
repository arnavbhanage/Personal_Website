import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrthographicCamera } from '@react-three/drei/core/OrthographicCamera'
import type { OrthographicCamera as Camera } from 'three'
import { flowora } from './flowora'
import { pqc } from './pqc'
import { aml } from './aml'
import type { Site } from './studio'

// An operational set can be registered one project at a time. Until then
// completed projects display their poster or dedicated screenshot.
type Status = 'development' | 'completed'
const sites: Record<Status, Partial<Record<Site, typeof flowora>>> = {
  development: { flowora, pqc, aml },
  completed: {},
}
type Props = {
  site: Site
  status?: Status
  active: boolean
  clock: RefObject<number>
  ready: () => void
  fail: () => void
  mobile: boolean
}

function SetDesign({ create, active, clock, ready, fail, mobile }: Props & { create: typeof flowora }) {
  const model = useMemo(() => create(mobile), [create, mobile])
  const camera = useRef<Camera>(null)
  const { gl, size, invalidate, setDpr } = useThree()
  const zoom = useRef(1)
  const previous = useRef(0)
  const first = useRef(true)
  const sample = useRef({ frames: 0, seconds: 0 })
  useLayoutEffect(() => () => model.dispose(), [model])
  useLayoutEffect(() => {
    const canvas = gl.domElement
    const tile = canvas.closest('.tilt, .project-dialog') || canvas
    function enter() {
      model.cursor.hover = true
    }
    function leave() {
      model.cursor.hover = false
    }
    function point(e: MouseEvent) {
      const r = canvas.getBoundingClientRect()
      model.cursor.x = ((e.clientX - r.left) / r.width) * 2 - 1
      model.cursor.y = 1 - ((e.clientY - r.top) / r.height) * 2
    }
    function click(e: MouseEvent) {
      if (!active || !camera.current) return
      point(e)
      const act = model.pick(camera.current, model.cursor.x, model.cursor.y)
      if (act) {
        e.stopPropagation()
        act()
      }
    }
    model.cursor.hover = tile.matches(':hover')
    canvas.addEventListener('webglcontextlost', fail)
    // On the grid every part of the model opens the project. Inside the
    // expanded view the crew and machinery retain their own click targets.
    if (tile.matches('.project-dialog')) canvas.addEventListener('click', click)
    canvas.addEventListener('mousemove', point)
    tile.addEventListener('mouseenter', enter)
    tile.addEventListener('mouseleave', leave)
    previous.current = 0
    invalidate()
    return () => {
      canvas.removeEventListener('webglcontextlost', fail)
      canvas.removeEventListener('click', click)
      canvas.removeEventListener('mousemove', point)
      tile.removeEventListener('mouseenter', enter)
      tile.removeEventListener('mouseleave', leave)
    }
  }, [gl, model, active, invalidate, fail])

  useFrame(() => {
    const cam = camera.current
    if (!cam) return
    const now = performance.now()
    const delta = previous.current && active ? (now - previous.current) / 1000 : 0
    previous.current = now
    if (active) clock.current += delta
    model.frame(clock.current)
    zoom.current += ((model.cursor.hover && !mobile ? 1.043 : 1) - zoom.current) * (1 - Math.exp(-delta * 6))
    cam.zoom = Math.min(size.width / 12.78, size.height / 8.25) * zoom.current
    cam.lookAt(0, 1.61, 0)
    cam.updateProjectionMatrix()
    if (first.current) {
      first.current = false
      ready()
    }
    const perf = sample.current
    if (delta > 0 && delta < 0.24 && perf.frames < 40) {
      perf.seconds += delta
      if (++perf.frames === 40 && perf.seconds > 1.16) setDpr(1)
    }
    if (active) invalidate()
  })
  return (
    <>
      <OrthographicCamera ref={camera} makeDefault position={[5.2, 9.81, 16]} near={0.1} far={60} />
      <hemisphereLight args={['#fffaff', '#a5b5da', 1.47]} />
      <directionalLight position={[-5, 9, 4]} intensity={2.23} color="#fff2d9" />
      <directionalLight position={[3, 5, -6]} intensity={2.64} color="#c2e6ff" />
      <directionalLight position={[5, 1, 4]} intensity={0.71} color="#e2ecff" />
      <primitive object={model.display} />
    </>
  )
}

export default function ConstructionScene(props: Omit<Props, 'mobile'>) {
  const mobile = useMemo(() => matchMedia('(pointer:coarse), (max-width:740px)').matches, [])
  const create = sites[props.status ?? 'development'][props.site]
  if (!create) return null
  // Measure the layout box, independent of the card tilt and GSAP Flip scale.
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, mobile ? 1.25 : 1.65]}
      resize={{ scroll: false, offsetSize: true }}
      gl={{ alpha: true, antialias: true, powerPreference: mobile ? 'low-power' : 'default' }}
    >
      <SetDesign {...props} mobile={mobile} create={create} />
    </Canvas>
  )
}
