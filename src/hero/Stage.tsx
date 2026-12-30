import { useLayoutEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera } from '@react-three/drei/core/PerspectiveCamera'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import type { InstancedMesh, PerspectiveCamera as Camera } from 'three'
import type { Layout } from './layout'
import { operation, duration } from './operation'
import { useInspection } from './useInspection'

gsap.registerPlugin(useGSAP)

type Props = {
  layout: Layout
  heading: RefObject<HTMLHeadingElement | null>
  target: RefObject<HTMLButtonElement | null>
  complete: () => void
  started: () => void
  disable: () => void
  skip: boolean
  reduced: boolean
  take: number
}

function Scene({
  layout,
  heading,
  target,
  complete,
  started,
  skip,
  take,
  disable,
  light,
  reduced,
}: Props & { light: boolean }) {
  const camera = useRef<Camera>(null)
  const startTime = useRef(0)
  const sequence = useRef<gsap.core.Timeline>(null)
  const { gl, invalidate, size, setDpr, viewport } = useThree()
  const model = useMemo(() => operation(layout, light), [layout, light])
  const placement = useRef({ cx: 0, cy: 0, unit: 1, tx: 0, ty: 0, size: 0 })
  const perf = useRef({ frames: 0, time: 0 })

  useLayoutEffect(() => {
    const label = heading.current!
    const aircraft = target.current!
    const measure = () => {
      const box = label.getBoundingClientRect()
      const space = aircraft.getBoundingClientRect()
      const viewport = gl.domElement.getBoundingClientRect()
      placement.current = {
        cx: box.left - viewport.left + box.width / 2,
        cy: box.top - viewport.top + box.height / 2,
        unit: box.width / layout.width,
        tx: space.left - viewport.left + space.width / 2,
        ty: space.top - viewport.top + space.height / 2,
        size: space.width,
      }
      invalidate()
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(label)
    observer.observe(aircraft)
    observer.observe(label.parentElement!)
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
  }, [model, size, gl, invalidate, heading, target, layout, disable])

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
      startTime.current = 0
      invalidate()
    },
    { dependencies: [model, take], revertOnUpdate: true },
  )

  useLayoutEffect(() => {
    if (skip) {
      sequence.current?.pause().progress(1, true)
      setDpr(Math.min(window.devicePixelRatio, light ? 2 : 1.75))
    } else {
      setDpr(Math.min(window.devicePixelRatio, light ? 1.2 : 1.5))
    }
    invalidate()
  }, [skip, invalidate, model, setDpr])

  useInspection(model.pointer, target, invalidate, skip, reduced)

  useFrame((_, delta) => {
    if (!camera.current || !size.width || !size.height || !sequence.current) return
    if (!startTime.current) {
      // Warm the aircraft and metal programs before starting the flight clock.
      gl.compile(model.root, camera.current)
      startTime.current = performance.now()
      started()
    }
    if (!skip) {
      const progress = Math.min(1, (performance.now() - startTime.current) / (duration * 1000))
      sequence.current.progress(progress, true)
      if (progress < 1) invalidate()
      else complete()
    }
    model.frame(camera.current, size.width, size.height, placement.current)
    const sample = perf.current
    if (!skip && sample.frames < 24 && delta > 0 && delta < 0.25) {
      sample.time += delta
      if (++sample.frames === 24 && sample.time > 0.68 && viewport.dpr > 1) setDpr(1)
    }
  })

  return (
    <>
      <PerspectiveCamera ref={camera} makeDefault manual near={0.1} far={60} />
      <primitive object={model.root} />
    </>
  )
}

export default function Stage(props: Props) {
  const light = useMemo(() => matchMedia('(max-width: 720px), (pointer:coarse)').matches, [])
  return (
    <div className="flight-stage" aria-hidden="true">
      <Canvas
        frameloop="demand"
        style={{ pointerEvents: 'none' }}
        dpr={[1, light ? 1.2 : 1.5]}
        resize={{ scroll: false, offsetSize: true }}
        gl={{ alpha: true, antialias: true, powerPreference: light ? 'low-power' : 'default' }}
      >
        <Scene {...props} light={light} />
      </Canvas>
    </div>
  )
}
