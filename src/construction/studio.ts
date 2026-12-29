import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { gsap } from 'gsap'

export type Site = 'flowora' | 'pqc' | 'aml'
export type Part = T.Object3D
export type Point = [number, number, number]
export const pi = Math.PI,
  tau = 2 * pi
export const mix = (a: number, b: number, f: number) => a + (b - a) * f
export const ramp = (t: number, a: number, b: number) => T.MathUtils.clamp((t - a) / (b - a), 0, 1)
export const ease = (t: number, a: number, b: number) => T.MathUtils.smoothstep(t, a, b)
export const beat = (t: number, a: number, b: number, c: number, d: number) => ease(t, a, b) - ease(t, c, d)
export const navy = '#192942',
  steel = '#a1b7cd',
  white = '#eff6ff',
  gold = '#ffb21a',
  ink = '#0c182b'

// Read a moving socket in site coordinates for a prop handoff.
const point = new T.Vector3()
export function anchor(part: Part, x = 0, y = 0, z = 0): Point {
  return part.localToWorld(point.set(x, y, z)).toArray()
}

const up = new T.Vector3(0, 1, 0)
const direction = new T.Vector3()
export function join(part: Part, a: Point, b: Point) {
  direction.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  part.position.set(...a).addScaledVector(direction, 0.5)
  part.scale.y = direction.length()
  part.quaternion.setFromUnitVectors(up, direction.normalize())
}

function softTexture() {
  const n = 64
  const data = new Uint8Array(n * n * 4)
  for (let i = 0; i < n * n; i++) {
    const r2 = (((i % n) - 31.5) ** 2 + (Math.floor(i / n) - 31.5) ** 2) / 1024
    data.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - r2) ** 2)], i * 4)
  }
  const texture = new T.DataTexture(data, n, n)
  texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  return texture
}

type Hit = { part: Part; radius: number; action: () => void }
type Batch = { mesh: T.InstancedMesh; parts: Part[] }

// Animate a lightweight transform tree. The renderer only sees a handful of
// instanced batches, regardless of the number of bolts, joints or safety strips.
export function studio(mobile: boolean, duration: number) {
  const root = new T.Group(),
    display = new T.Group()
  const segments = mobile ? 10 : 20
  const geo = {
    box: new T.BoxGeometry(),
    round: new RoundedBoxGeometry(1, 1, 1, 1, 0.135),
    ball: new T.SphereGeometry(0.5, segments, mobile ? 6 : 10),
    drum: new T.CylinderGeometry(0.5, 0.5, 1, segments),
    hex: new T.CylinderGeometry(0.5, 0.5, 1, 6),
    roof: new T.CylinderGeometry(0.5, 0.5, 1, 3),
    ring: new T.TorusGeometry(0.43, 0.07, mobile ? 5 : 8, segments),
    plane: new T.PlaneGeometry(),
  }
  const soft = softTexture()
  const mats = {
    paint: new T.MeshStandardMaterial({ roughness: 0.6, metalness: 0.08 }),
    metal: new T.MeshStandardMaterial({ roughness: 0.31, metalness: 0.42 }),
    lit: new T.MeshBasicMaterial(),
    shadow: new T.MeshBasicMaterial({ map: soft, transparent: true, opacity: 0.62, depthWrite: false }),
    glow: new T.MeshBasicMaterial({
      map: soft,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  }
  const sets = new Map<string, Part[]>()
  const batches: Batch[] = []
  const hits: Hit[] = []
  const timeline = gsap.timeline({ paused: true }).to({}, { duration })
  const cursor = { x: 0, y: 0, hover: false }
  const group = (parent: Part, x = 0, y = 0, z = 0) => {
    const node = new T.Object3D()
    node.position.set(x, y, z)
    parent.add(node)
    return node
  }
  function shape(
    type: keyof typeof geo,
    parent: Part,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    finish: keyof typeof mats = 'paint',
  ) {
    const node = group(parent, x, y, z)
    node.scale.set(w, h, d)
    node.userData.color = color
    const key = type + '/' + finish
    if (!sets.has(key)) sets.set(key, [])
    sets.get(key)!.push(node)
    return node
  }
  const box = (
    p: Part,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    round = false,
    metal = false,
  ) => shape(round ? 'round' : 'box', p, c, x, y, z, w, h, d, metal ? 'metal' : 'paint')
  const rod = (p: Part, c: string, a: Point, b: Point, r: number) => {
    const part = shape('drum', p, c, 0, 0, 0, r * 2, 1, r * 2, 'metal')
    join(part, a, b)
    return part
  }
  const shade = (p: Part, x: number, y: number, z: number, w: number, d: number) => {
    const node = shape('plane', p, '#09132a', x, y + 0.012, z, w, d, 1, 'shadow')
    node.rotation.x = -pi / 2
    return node
  }
  function target(part: Part, radius: number, action: () => void) {
    hits.push({ part, radius, action })
  }
  const center = new T.Vector3()
  const ray = new T.Raycaster()
  function pick(camera: T.Camera, x: number, y: number) {
    ray.setFromCamera(new T.Vector2(x, y), camera)
    // Register small, foreground targets first.
    return hits.find(({ part, radius }) => {
      center.setFromMatrixPosition(part.matrixWorld)
      return part.matrixWorld.getMaxScaleOnAxis() > 0.01 && ray.ray.distanceToPoint(center) < radius
    })?.action
  }
  function build(animate: (time: number, elapsed: number) => void) {
    for (const [key, parts] of sets) {
      const [type, finish] = key.split('/') as [keyof typeof geo, keyof typeof mats]
      const mesh = new T.InstancedMesh(geo[type], mats[finish], parts.length)
      mesh.frustumCulled = false
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      parts.forEach((node, i) => mesh.setColorAt(i, new T.Color(node.userData.color)))
      display.add(mesh)
      batches.push({ mesh, parts })
    }
    const hidden = new T.Matrix4().makeScale(0, 0, 0)
    function frame(elapsed: number) {
      const t = elapsed % duration
      timeline.time(t, true)
      animate(t, elapsed)
      root.updateMatrixWorld()
      for (const { mesh, parts } of batches) {
        for (let i = 0; i < parts.length; i++) {
          const world = parts[i].matrixWorld
          mesh.setMatrixAt(i, world.getMaxScaleOnAxis() < 0.00001 ? hidden : world)
        }
        mesh.instanceMatrix.needsUpdate = true
      }
    }
    frame(0)
    function dispose() {
      timeline.kill()
      batches.forEach(({ mesh }) => mesh.dispose())
      Object.values(geo).forEach((g) => g.dispose())
      Object.values(mats).forEach((m) => m.dispose())
      soft.dispose()
    }
    return { display, frame, dispose, pick, cursor, duration }
  }
  return { root, group, shape, box, rod, shade, target, cursor, mobile, timeline, duration, build }
}
export type Studio = ReturnType<typeof studio>
