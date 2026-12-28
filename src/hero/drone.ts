import {
  BoxGeometry,
  BufferGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhongMaterial,
  Group,
  SphereGeometry,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// One vertex-coloured mesh for the entire airframe, shared by every vehicle.
// Coordinates are in letter heights. The camera pod faces +Z.
function parts() {
  const pieces: BufferGeometry[] = []
  function add(g: BufferGeometry, paint: string, x: number, y: number, z: number) {
    const geo = g.index ? g.toNonIndexed() : g
    const color = new Color(paint)
    const rgb = new Float32Array(geo.attributes.position.count * 3)
    for (let i = 0; i < rgb.length; i += 3) color.toArray(rgb, i)
    geo.setAttribute('color', new Float32BufferAttribute(rgb, 3))
    geo.deleteAttribute('uv')
    pieces.push(geo.translate(x, y, z))
  }
  function beam(a: Vector3, b: Vector3, radius: number, color: string) {
    const center = a.clone().lerp(b, 0.5)
    const rod = new CylinderGeometry(radius, radius, a.distanceTo(b), 6)
    const dir = b.clone().sub(a).normalize()
    rod.rotateZ(-Math.asin(dir.x)).rotateX(Math.atan2(dir.z, dir.y))
    add(rod, color, center.x, center.y, center.z)
  }
  return { add, beam, bake: () => mergeGeometries(pieces) }
}

const graphite = '#1c2535',
  carbon = '#0c1320',
  pearl = '#e3ecfa',
  alloy = '#708295'
const motorHeight = 0.113

export function buildQuad(light: boolean) {
  const frame = parts(),
    lights = parts(),
    rotor = parts(),
    sling = parts()
  const shell = (x: number, y: number, z: number, r: number) => new RoundedBoxGeometry(x, y, z, 1, r)
  const drum = (a: number, b: number, h: number) => new CylinderGeometry(a, b, h, light ? 8 : 14)
  const lens = (r: number, h: number) => drum(r, r, h).rotateX(Math.PI / 2)
  frame.add(shell(0.304, 0.136, 0.446, 0.052), graphite, 0, 0, 0)
  frame.add(shell(0.292, 0.106, 0.427, 0.048), pearl, 0, 0.052, -0.007)
  frame.add(shell(0.218, 0.023, 0.23, 0.01), alloy, 0, 0.104, -0.054)
  frame.add(shell(0.192, 0.028, 0.213, 0.012), pearl, 0, 0.111, -0.054)
  frame.add(shell(0.174, 0.12, 0.13, 0.031), carbon, 0, -0.046, 0.195)
  frame.add(lens(0.056, 0.038), alloy, 0, -0.047, 0.26)
  frame.add(lens(0.047, 0.041), carbon, 0, -0.047, 0.266)
  frame.add(lens(0.029, 0.043), '#21527b', 0, -0.047, 0.268)
  lights.add(lens(0.01, 0.004), '#8ce1ff', -0.009, -0.038, 0.291)
  if (!light) {
    for (let i = 0; i < 5; i++)
      frame.add(new BoxGeometry(0.109, 0.009, 0.009), carbon, 0, 0.101, 0.061 + i * 0.017)
    for (const side of [-1, 1]) {
      frame.add(shell(0.041, 0.035, 0.071, 0.009), carbon, side * 0.097, 0.048, 0.19)
      lights.add(lens(0.013, 0.008), '#c2faff', side * 0.097, 0.049, 0.227)
    }
  }
  const motors: Vector3[] = []
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const mx = x * 0.377,
        mz = z * 0.303
      motors.push(new Vector3(mx, motorHeight, mz))
      const yaw = -x * z * 0.642
      frame.add(shell(0.38, 0.054, 0.075, 0.018).rotateY(yaw), graphite, x * 0.247, 0.016, z * 0.207)
      frame.add(new BoxGeometry(0.32, 0.018, 0.052).rotateY(yaw), alloy, x * 0.24, 0.047, z * 0.203)
      frame.add(drum(0.073, 0.045, 0.116), carbon, mx, 0.007, mz)
      frame.add(drum(0.069, 0.072, 0.047), alloy, mx, 0.059, mz)
      frame.add(drum(0.057, 0.068, 0.018), graphite, mx, 0.091, mz)
      frame.add(drum(0.031, 0.032, 0.032), pearl, mx, 0.113, mz)
      lights.add(
        drum(0.072, 0.065, 0.018),
        z === 1 ? (x < 0 ? '#ff532c' : '#36f2ce') : '#89caff',
        mx,
        0.022,
        mz,
      )
      frame.beam(
        new Vector3(x * 0.095, -0.045, z * 0.097),
        new Vector3(x * 0.178, -0.172, z * 0.105),
        0.014,
        alloy,
      )
      if (z === 1) frame.add(new BoxGeometry(0.04, 0.025, 0.298), carbon, x * 0.178, -0.172, 0)
    }
  // Swept twin blades on each hub, plus a faint translucent rotor disc.
  for (const side of [-1, 1]) {
    const blade = new SphereGeometry(1, light ? 6 : 10, 4).scale(0.143, 0.006, 0.024)
    blade.rotateX(0.17 * side).rotateY(-0.08)
    rotor.add(blade, carbon, side * 0.14, 0, side * 0.011)
    rotor.add(new BoxGeometry(0.022, 0.006, 0.031).rotateY(-0.08), pearl, 0.246 * side, 0, 0.02 * side)
    sling.beam(new Vector3(0.1 * side, -0.072, 0), new Vector3(0.045 * side, -0.392, 0), 0.007, graphite)
  }
  sling.add(new BoxGeometry(0.143, 0.05, 0.124), graphite, 0, -0.403, 0)
  sling.add(new BoxGeometry(0.104, 0.021, 0.127), '#ffad4a', 0, -0.403, 0)
  const material = new MeshPhongMaterial({ vertexColors: true, shininess: 38, specular: 0x3c4550 })
  const lamp = new MeshBasicMaterial({ vertexColors: true })
  const wash = new MeshBasicMaterial({
    color: 0x71869d,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
    side: DoubleSide,
  })
  const chassis = new Group()
  chassis.add(new Mesh(frame.bake(), material), new Mesh(lights.bake(), lamp))
  // Four spinning rotors are one instanced draw. Their translucent motion
  // discs are static relative to the fuselage and can share a second draw.
  const discs = motors.map((p) =>
    new CircleGeometry(0.28, light ? 14 : 28).rotateX(-Math.PI / 2).translate(p.x, p.y, p.z),
  )
  chassis.add(new Mesh(mergeGeometries(discs), wash))
  const blades = rotor.bake()
  const tether = new Mesh(sling.bake(), material)
  const transform = new Matrix4()
  return () => {
    const body = chassis.clone()
    const fans = new InstancedMesh(blades, material, motors.length)
    fans.frustumCulled = false
    body.add(fans)
    function spin(angle: number) {
      motors.forEach((hub, k) => {
        transform.makeRotationY((k === 0 || k === 3 ? 1 : -1) * angle + k)
        fans.setMatrixAt(k, transform.setPosition(hub))
      })
      fans.instanceMatrix.needsUpdate = true
    }
    const rig = tether.clone()
    const vehicle = new Group()
    vehicle.add(body, rig)
    return { vehicle, body, spin, rig }
  }
}
