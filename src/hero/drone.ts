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
  ShaderMaterial,
  Group,
  SphereGeometry,
  Vector3,
} from 'three'
import { airframeFinish } from './finish'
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

// Elliptical bulkheads along the Z axis form one continuous, tapered shell.
type Section = [z: number, width: number, base: number, height: number]
function hull(sections: Section[], segments: number) {
  const positions: number[] = []
  const indices: number[] = []
  function round(v: number) {
    return Math.sign(v) * Math.abs(v) ** 0.63
  }
  sections.forEach(([z, w, y, h], i) => {
    for (let j = 0; j < segments; j++) {
      const t = (j * Math.PI * 2) / segments
      positions.push(w * round(Math.cos(t)), y + h * round(Math.sin(t)), z)
      if (i === 0) continue
      const a = (i - 1) * segments + j
      const b = (i - 1) * segments + ((j + 1) % segments)
      indices.push(a, b, a + segments, b, b + segments, a + segments)
    }
  })
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

const graphite = '#353941',
  carbon = '#10131b',
  pearl = '#e2e4e6',
  alloy = '#818893',
  titanium = '#b6bdc8'
const motorHeight = 0.106
const lights = ['#ff663f', '#52ffd3']

function propellerWash() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    uniforms: { speed: { value: 1 } },
    vertexShader: `
      varying vec2 p;
      void main() {
        p = (uv - .5) * 2.;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      varying vec2 p;
      uniform float speed;
      void main() {
        float r = length(p);
        float hub = smoothstep(.13,.31,r);
        float edge = 1.-smoothstep(.95,1.,r);
        float ring = smoothstep(.835,.86,r)*(1.-smoothstep(.9,.94,r));
        gl_FragColor = vec4(mix(vec3(.085,.13,.2),vec3(.88,.92,1.),ring),hub*edge*speed*(.14+.12*ring));
      }
    `,
  })
}

export function buildQuad(light: boolean, detailed = false) {
  const frame = parts(),
    lamp = parts(),
    rotor = parts(),
    sling = parts()
  const quality = detailed && !light
  const segments = quality ? 36 : detailed ? 16 : light ? 8 : 12
  const shell = (x: number, y: number, z: number, r: number) =>
    new RoundedBoxGeometry(x, y, z, quality ? 2 : 1, r)
  const drum = (a: number, b: number, h: number) => new CylinderGeometry(a, b, h, segments)
  const lens = (r: number, h: number) => drum(r, r, h).rotateX(Math.PI / 2)
  const mount = (s: number) => new Vector3(s * 0.084, -0.055, 0.018)

  frame.add(
    hull(
      [
        [-0.27, 0.001, 0.008, 0.001],
        [-0.266, 0.078, 0.008, 0.03],
        [-0.24, 0.11, 0.003, 0.047],
        [-0.15, 0.133, 0, 0.063],
        [0.07, 0.151, 0.001, 0.072],
        [0.178, 0.144, 0.007, 0.058],
        [0.216, 0.122, 0.018, 0.035],
        [0.224, 0.001, 0.021, 0.001],
      ],
      segments,
    ),
    graphite,
    0,
    0,
    0,
  )
  frame.add(
    hull(
      [
        [-0.271, 0.001, 0.041, 0.001],
        [-0.265, 0.081, 0.049, 0.022],
        [-0.236, 0.112, 0.057, 0.038],
        [-0.1, 0.137, 0.068, 0.052],
        [0.064, 0.155, 0.07, 0.057],
        [0.162, 0.151, 0.064, 0.049],
        [0.205, 0.136, 0.061, 0.031],
        [0.226, 0.11, 0.056, 0.017],
        [0.228, 0.001, 0.053, 0.001],
      ],
      segments,
    ),
    pearl,
    0,
    0,
    0,
  )

  // Battery cover and recessed charge indicators.
  frame.add(shell(0.193, 0.029, 0.221, 0.012), alloy, 0, 0.112, -0.054)
  frame.add(shell(0.185, 0.027, 0.213, 0.012), pearl, 0, 0.116, -0.054)
  frame.add(drum(0.021, 0.023, 0.004), graphite, 0, 0.13, -0.09)
  frame.add(drum(0.018, 0.018, 0.004), titanium, 0, 0.131, -0.09)
  for (let i = 0; i < 4; i++)
    lamp.add(new BoxGeometry(0.01, 0.003, 0.004), '#40b99a', (i - 1.5) * 0.016, 0.13, -0.049)
  if (detailed) {
    // The rear vent, data port and heat sink are visible on rotation.
    frame.add(shell(0.126, 0.043, 0.017, 0.008), graphite, 0, 0.026, -0.263)
    frame.add(shell(0.058, 0.019, 0.012, 0.005), alloy, 0, 0.028, -0.268)
    frame.add(shell(0.046, 0.013, 0.016, 0.005), carbon, 0, 0.028, -0.269)
    for (let i = 0; i < 11; i++) {
      frame.add(new BoxGeometry(0.006, 0.017, 0.013), carbon, (i - 5) * 0.011, 0.052, -0.263)
      frame.add(new BoxGeometry(0.006, 0.011, 0.14), carbon, (i - 5) * 0.012, -0.064, 0.01)
    }
  }

  // Gimbal, nested lens rings and two front collision sensors.
  frame.add(shell(0.182, 0.13, 0.138, 0.04), carbon, 0, -0.047, 0.177)
  frame.add(shell(0.158, 0.127, 0.111, 0.035), alloy, 0, -0.054, 0.204)
  frame.add(shell(0.145, 0.117, 0.119, 0.032), graphite, 0, -0.054, 0.205)
  frame.add(lens(0.059, 0.022), carbon, 0, -0.054, 0.27)
  frame.add(lens(0.053, 0.014), alloy, 0, -0.054, 0.279)
  frame.add(lens(0.049, 0.016), carbon, 0, -0.054, 0.28)
  frame.add(lens(0.038, 0.014), '#243d56', 0, -0.054, 0.282)
  frame.add(lens(0.028, 0.012), '#080f1c', 0, -0.054, 0.284)
  frame.add(new SphereGeometry(1, segments, 10).scale(0.026, 0.026, 0.007), '#071625', 0, -0.054, 0.29)
  lamp.add(lens(0.005, 0.003), '#9ecaff', -0.01, -0.043, 0.296)
  lamp.add(lens(0.002, 0.002), '#86a1c9', 0.009, -0.061, 0.297)
  for (const x of [-1, 1]) {
    frame.add(shell(0.06, 0.05, 0.042, 0.017), graphite, x * 0.094, 0.047, 0.207)
    frame.add(lens(0.02, 0.01), carbon, x * 0.094, 0.048, 0.228)
    frame.add(lens(0.013, 0.012), '#184173', x * 0.094, 0.048, 0.229)
    lamp.add(lens(0.005, 0.002), '#b2deff', x * 0.094 - 0.004, 0.053, 0.235)
    if (detailed) {
      frame.add(drum(0.031, 0.031, 0.042).rotateZ(Math.PI / 2), alloy, x * 0.089, -0.05, 0.171)
      frame.add(drum(0.019, 0.019, 0.046).rotateZ(Math.PI / 2), carbon, x * 0.089, -0.05, 0.171)
      for (let i = 0; i < 6; i++)
        frame.add(
          new BoxGeometry(0.016, 0.025, 0.007).rotateX(-0.29),
          carbon,
          x * (0.136 + 0.0014 * i),
          0.046,
          -0.074 + i * 0.016,
        )
      for (let i = 0; i < 4; i++)
        frame.add(
          new BoxGeometry(0.037, 0.007, 0.005).rotateZ(x * -0.15),
          graphite,
          x * 0.089,
          0.117 - i * 0.0017,
          0.083 + i * 0.012,
        )
      frame.add(new BoxGeometry(0.01, 0.009, 0.078).rotateY(x * 0.09), titanium, x * 0.15, 0.013, 0.034)
    }
  }

  const motors: Vector3[] = []
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const mx = x * (z === 1 ? 0.41 : 0.372)
      const mz = z * 0.32
      motors.push(new Vector3(mx, motorHeight, mz))
      const yaw = -x * z * (z === 1 ? 0.661 : 0.72)
      const dx = (mx + x * 0.117) / 2,
        dz = z * 0.205
      frame.add(shell(0.382, 0.049, 0.072, 0.018).rotateY(yaw), graphite, dx, 0.01, dz)
      frame.add(shell(0.371, 0.035, 0.069, 0.016).rotateY(yaw), titanium, dx, 0.032, dz)
      frame.add(shell(0.35, 0.02, 0.059, 0.009).rotateY(yaw), pearl, dx, 0.045, dz)
      frame.add(drum(0.047, 0.043, 0.082), alloy, x * 0.154, 0.016, z * 0.121)
      frame.add(drum(0.045, 0.047, 0.013), pearl, x * 0.154, 0.058, z * 0.121)
      frame.add(drum(0.055, 0.04, 0.075), graphite, mx, 0.007, mz)
      frame.add(drum(0.053, 0.056, 0.043), titanium, mx, 0.034, mz)
      frame.add(drum(0.05, 0.053, 0.009), pearl, mx, 0.058, mz)
      frame.add(drum(0.043, 0.046, 0.029), carbon, mx, 0.075, mz)
      frame.add(drum(0.035, 0.043, 0.009), alloy, mx, 0.093, mz)
      frame.add(drum(0.022, 0.029, 0.022), carbon, mx, 0.104, mz)
      frame.add(drum(0.01, 0.016, 0.005), titanium, mx, 0.118, mz)
      lamp.add(drum(0.056, 0.055, 0.007), z === 1 ? lights[x === 1 ? 1 : 0] : '#89caff', mx, 0.009, mz)
      if (detailed) {
        for (let i = 0; i < 10; i++) {
          const angle = (i * Math.PI) / 5
          frame.add(
            new BoxGeometry(0.008, 0.014, 0.005).rotateY(angle),
            '#5d4b42',
            mx + 0.043 * Math.sin(angle),
            0.077,
            mz + 0.043 * Math.cos(angle),
          )
        }
        frame.add(drum(0.014, 0.015, 0.005), graphite, x * 0.154, 0.066, z * 0.121)
        frame.add(new BoxGeometry(0.017, 0.002, 0.004).rotateY(yaw), alloy, x * 0.154, 0.069, z * 0.121)
        frame.add(
          new BoxGeometry(0.009, 0.008, 0.058).rotateY(yaw),
          graphite,
          dx + 0.052 * x,
          0.052,
          dz + 0.043 * z,
        )
      }
      frame.beam(
        new Vector3(x * 0.093, -0.035, z * 0.104),
        new Vector3(x * 0.158, -0.166, z * 0.134),
        0.012,
        alloy,
      )
      frame.beam(
        new Vector3(x * 0.118, -0.088, z * 0.116),
        new Vector3(x * 0.158, -0.166, z * 0.134),
        0.013,
        graphite,
      )
      if (z === 1) {
        frame.add(shell(0.037, 0.032, 0.358, 0.014), graphite, x * 0.158, -0.168, 0)
        frame.add(shell(0.033, 0.015, 0.323, 0.006), carbon, x * 0.158, -0.185, 0)
      }
    }
    const blade = new SphereGeometry(1, quality ? 16 : 8, 4).scale(0.146, 0.005, 0.023)
    blade.rotateX(0.24 * x).rotateY(-0.095)
    rotor.add(blade, '#18202d', x * 0.151, 0, x * 0.013)
    rotor.add(new BoxGeometry(0.012, 0.005, 0.033).rotateY(-0.095), pearl, 0.252 * x, 0, 0.023 * x)
    if (!detailed) sling.beam(mount(x), new Vector3(0.045 * x, -0.392, 0), 0.006, graphite)
  }

  const material = airframeFinish()
  const chassis = new Group()
  chassis.add(
    new Mesh(frame.bake(), material),
    new Mesh(lamp.bake(), new MeshBasicMaterial({ vertexColors: true })),
  )
  const wash = propellerWash()
  const discs = motors.map((p) =>
    new CircleGeometry(0.299, quality ? 52 : 26).rotateX(-Math.PI / 2).translate(p.x, p.y, p.z),
  )
  const blur = new Mesh(mergeGeometries(discs), wash)
  chassis.add(blur)
  const blades = rotor.bake()
  const bladePaint = airframeFinish()
  bladePaint.transparent = true
  bladePaint.depthWrite = false
  const tether = new Group()
  if (!detailed) {
    sling.add(new BoxGeometry(0.117, 0.045, 0.095), graphite, 0, -0.403, 0)
    sling.add(new BoxGeometry(0.084, 0.014, 0.098), '#f7a655', 0, -0.403, 0)
    tether.add(new Mesh(sling.bake(), material))
  }
  const transform = new Matrix4()
  return () => {
    const body = chassis.clone()
    const fans = new InstancedMesh(blades, bladePaint, motors.length)
    fans.frustumCulled = false
    fans.renderOrder = 2
    body.add(fans)
    function spin(angle: number, speed = 1) {
      wash.uniforms.speed.value = speed
      bladePaint.uniforms.opacity.value = 0.99 - speed * 0.72
      motors.forEach((hub, k) => {
        transform.makeRotationY((k === 0 || k === 3 ? 1 : -1) * angle + k * 1.59)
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
