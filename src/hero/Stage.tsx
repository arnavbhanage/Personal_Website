import { useLayoutEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera } from '@react-three/drei/core/PerspectiveCamera'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import type { InstancedMesh, PerspectiveCamera as Camera } from 'three'
import type { Layout } from './layout'
import { operation } from './operation'

gsap.registerPlugin(useGSAP)

type Props = {
  layout: Layout
  heading: RefObject<HTMLHeadingElement | null>
  complete: () => void
  started: () => void
  disable: () => void
  skip: boolean
  requestedAt: number
}

function Scene({
  layout,
  heading,
  complete,
  started,
  skip,
  requestedAt,
  disable,
  light,
}: Props & { light: boolean }) {
  const camera = useRef<Camera>(null)
  const startTime = useRef(0)
  const playTime = useRef(7350)
  const sequence = useRef<gsap.core.Timeline>(null)
  const { gl, invalidate, size, setDpr } = useThree()
  const model = useMemo(() => operation(layout, light), [layout, light])
  const placement = useRef({ cx: 0, cy: 0, unit: 1 })
  const perf = useRef({ frames: 0, time: 0 })
  useLayoutEffect(() => {
    const label = heading.current!
    const measure = () => {
      const box = label.getBoundingClientRect()
      const viewport = gl.domElement.getBoundingClientRect()
      placement.current = {
        cx: box.left - viewport.left + box.width / 2,
        cy: box.top - viewport.top + box.height / 2,
        unit: box.width / layout.width,
      }
      invalidate()
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(label)
    const theme = () => {
      model.paint(document.documentElement.dataset.theme === 'dark')
      invalidate()
    }
    theme()
    const colors = new MutationObserver(theme)
    colors.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    gl.domElement.addEventListener('webglcontextlost', disable)
    return () => {
      gl.domElement.removeEventListener('webglcontextlost', disable)
      observer.disconnect()
      colors.disconnect()
    }
  }, [model, size, gl, invalidate, heading, layout, disable])

  useLayoutEffect(
    () => () => {
      const resources = new Set<{ dispose(): void }>()
      model.root.traverse((obj) => {
        const mesh = obj as InstancedMesh
        if (!mesh.isMesh) return
        if (mesh.isInstancedMesh) resources.add(mesh)
        resources.add(mesh.geometry)
        if (!Array.isArray(mesh.material)) resources.add(mesh.material)
      })
      resources.forEach((resource) => resource.dispose())
    },
    [model],
  )

  useGSAP(
    () => {
      sequence.current = model.schedule()
      startTime.current = performance.now()
      // Budget for cold WebGL startup without rushing the choreography on
      // a slow network. A warm replay always gets the full sequence.
      const setupTime = startTime.current - requestedAt
      playTime.current = Math.max(5400, Math.min(7350, 7400 - setupTime))
      started()
      invalidate()
    },
    { dependencies: [model, requestedAt], revertOnUpdate: true },
  )

  useLayoutEffect(() => {
    if (skip) {
      sequence.current?.pause().progress(1, true)
      invalidate()
    }
  }, [skip, invalidate, model])

  useGSAP(
    () => {
      if (!skip || light) return
      const moveX = gsap.quickTo(model.pointer, 'x', {
        duration: 0.8,
        ease: 'power2.out',
        onUpdate: invalidate,
      })
      const moveY = gsap.quickTo(model.pointer, 'y', {
        duration: 0.8,
        ease: 'power2.out',
        onUpdate: invalidate,
      })
      const move = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || scrollY > size.height) return
        moveX((e.clientX / size.width) * 2 - 1)
        moveY((e.clientY / size.height) * 2 - 1)
      }
      window.addEventListener('pointermove', move, { passive: true })
      return () => window.removeEventListener('pointermove', move)
    },
    { dependencies: [model, skip, light, size], revertOnUpdate: true },
  )

  useFrame((_, delta) => {
    if (!camera.current) return
    // Sample a single paused GSAP timeline from the render clock. A slow
    // GPU can drop a frame without extending a sortie or losing sync.
    if (!skip && sequence.current) {
      const progress = Math.min(1, (performance.now() - startTime.current) / playTime.current)
      sequence.current.progress(progress, true)
      if (progress < 1) invalidate()
      else complete()
    }
    const { cx, cy, unit } = placement.current
    model.frame(camera.current, size.width, size.height, unit, cx, cy)
    const sample = perf.current
    if (!skip && sample.frames < 30 && delta < 0.2) {
      sample.frames++
      sample.time += delta
      if (sample.frames === 30 && sample.time > 1.05) setDpr(light ? 0.85 : 1)
    }
  })

  return (
    <>
      <PerspectiveCamera ref={camera} makeDefault manual near={0.1} far={60} />
      <hemisphereLight args={[0xdbe9ff, 0x8392ac, 1.03]} />
      <directionalLight position={[-4, 6, 5]} intensity={1.65} />
      <directionalLight position={[4, 1, -3]} intensity={2.5} color="#a1c5ff" />
      <directionalLight position={[2, -4, 3]} intensity={0.42} color="#dbdcff" />
      <primitive object={model.root} />
    </>
  )
}

export default function Stage(props: Props) {
  const light = useMemo(() => matchMedia('(max-width: 720px), (pointer:coarse)').matches, [])
  // Render one sharper, stationary frame on phones after the fleet departs.
  const maxDpr = light ? (props.skip ? 2 : 1.2) : 1.6
  return (
    <div className="flight-stage" aria-hidden="true">
      <Canvas
        frameloop="demand"
        dpr={[1, maxDpr]}
        resize={{ scroll: false }}
        gl={{ alpha: true, antialias: !light, powerPreference: light ? 'low-power' : 'default' }}
      >
        <Scene {...props} light={light} />
      </Canvas>
    </div>
  )
}
