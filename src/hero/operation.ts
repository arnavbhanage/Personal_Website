import { gsap } from 'gsap'
import { Group, PerspectiveCamera, PointLight, Vector3, MathUtils } from 'three'
import { buildQuad } from './drone'
import { castLetters } from './letters'
import type { Layout } from './layout'

export const duration = 7.55
const { sin, cos, PI } = Math
const { lerp } = MathUtils

export function operation(layout: Layout, light: boolean) {
  const root = new Group()
  const type = castLetters(layout, light)
  root.add(type.all)
  const shine = new PointLight(0xd3e6ff, 0, 4, 2)
  root.add(shine)
  const makeDrone = buildQuad(light)
  const count = Math.min(8, type.letters.length)
  const fleet = Array.from({ length: count }, makeDrone)
  for (const { vehicle } of fleet) root.add(vehicle)

  // Alternating cohorts keep two vehicles from working on the same letter.
  // Eight vehicles x three passes for the default twelve characters.
  const passes = Math.ceil((type.letters.length * 2) / count)
  const deliveries = Array.from(
    { length: passes },
    () =>
      [] as {
        piece: (typeof type.letters)[number]['solid']
        row: number
      }[],
  )
  type.letters.forEach(({ parts, row }, i) => {
    const a = (2 * i) % passes
    const b = (2 * i + 1) % passes
    const first = i % 3 === 1 ? 1 : 0
    deliveries[Math.min(a, b)].push({ piece: parts[first], row })
    deliveries[Math.max(a, b)].push({ piece: parts[1 - first], row })
  })
  const shot = {
    time: 0,
    yaw: -0.179,
    elevation: 0.145,
    distance: light ? 16.3 : 12.3,
    framing: 0,
    sweep: -1,
    power: 0,
  }
  const flights = deliveries.flatMap((batch, pass) =>
    batch.map(({ piece, row }, id) => {
      const lane = batch.filter((d) => d.row === row)
      const rank = lane.findIndex((d) => d.piece === piece)
      const across = (rank + 0.5) / lane.length - 0.5
      const top = row === 0 && (layout.lines.length > 1 || id % 2 === 0)
      const stagger = (((id * 5) % count) / count) * 0.32
      return {
        piece,
        pass,
        id,
        across,
        top,
        stagger,
        final: pass === passes - 1,
        launch: pass * 2.04 + stagger,
        arrive: 0,
        lower: 0,
        release: 0,
        inspect: 0,
        leave: 0,
      }
    }),
  )
  const span = 6.12 / passes

  function schedule() {
    const track = gsap.timeline({ paused: true })
    track
      .to(shot, { time: duration, duration, ease: 'none' }, 0)
      .to(shot, { yaw: 0.074, elevation: 0.084, distance: 13.4, duration: 6.85, ease: 'sine.inOut' }, 0)
      .to(shot, { framing: 1, duration: 2.95, ease: 'sine.inOut' }, 3.94)
      .to(shot, { sweep: 1, duration: 1.32, ease: 'power1.inOut' }, 5.68)
      .to(shot, { power: 1, duration: 0.4, ease: 'sine.out' }, 5.68)
      .to(shot, { power: 0, duration: 0.47, ease: 'sine.in' }, 6.53)
    flights.forEach((job) => {
      const start = (job.launch * span) / 2.04
      track
        .to(job, { arrive: 1, duration: span * 0.44, ease: 'power1.inOut' }, start)
        .to(job, { lower: 1, duration: span * 0.36, ease: 'sine.inOut' }, start + span * 0.365)
        .to(job, { release: 1, duration: span * 0.08, ease: 'sine.inOut' }, start + span * 0.725)
      if (job.final) {
        track
          .to(job, { inspect: 1, duration: 0.55, ease: 'sine.inOut' }, start + span * 0.75)
          .to(job, { leave: 1, duration: 0.87, ease: 'power2.in' }, 6.33 + job.stagger)
      } else {
        track.to(job, { leave: 1, duration: span * 0.245, ease: 'power1.in' }, start + span * 0.75)
      }
    })
    return track
  }

  const pivot = new Vector3()
  const carry = new Vector3()
  const hover = new Vector3()
  const off = new Vector3()
  const home = new Vector3()
  const pointer = { x: 0, y: 0 }

  function frame(camera: PerspectiveCamera, w: number, h: number, unit: number, cx: number, cy: number) {
    // Offset the optical centre instead of stretching the letter geometry.
    cx = lerp(w / 2, cx, shot.framing)
    cy = lerp(h * 0.53, cy, shot.framing)
    const fov = MathUtils.radToDeg(2 * Math.atan(h / (2 * 13.4 * unit)))
    if (
      camera.fov !== fov ||
      camera.view?.offsetX !== w / 2 - cx ||
      camera.view?.offsetY !== h / 2 - cy ||
      camera.view?.width !== w ||
      camera.view?.height !== h
    ) {
      camera.fov = fov
      camera.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, w, h)
    }
    const yaw = shot.yaw + pointer.x * 0.048
    const pitch = shot.elevation + pointer.y * 0.033
    camera.position.setFromSphericalCoords(shot.distance, PI / 2 - pitch, yaw)
    camera.lookAt(pivot)
    shine.position.set(shot.sweep * (layout.width * 0.5 + 1.25), 0.8 - shot.sweep, 1.3)
    shine.intensity = shot.power * 2.4
    fleet.forEach((d) => {
      d.vehicle.visible = false
    })
    const time = shot.time
    for (const job of flights) {
      const { piece, top, across, pass, id, arrive, lower, release, inspect, leave } = job
      const { target, mesh } = piece
      mesh.visible = arrive > 0
      if (!mesh.visible) continue
      if (lower === 1) {
        mesh.position.copy(target)
        mesh.rotation.set(0, 0, 0)
      }
      if (leave === 1) continue

      const { vehicle, body, rig, spin } = fleet[id]
      vehicle.visible = true
      const sign = top ? 1 : -1
      const side = across < 0 ? -1 : 1
      const seed = id * 2.47 + pass * 3.5
      const lift = 0.425
      const tilt = sin(time * 4.9 + seed)
      const depth = 0.78 + (1 + sin(seed)) * (light ? 0.42 : 0.64)
      const outer = Math.abs(across) > 0.34
      // Divergent approach lanes converge at the exact top of each casting.
      off.set(
        outer ? (side < 0 ? -cx : w - cx) / unit + side * 3 : target.x + across * 7 + cos(seed) * 1.2,
        (top ? cy : cy - h) / unit + sign * (outer ? -0.65 : 3.4),
        2.1 + 2.35 * cos(seed),
      )
      home.copy(target)
      home.y += lift
      hover.set(
        home.x + across * (light ? 0.38 : 1.2),
        home.y + sign * (0.33 + 0.21 * cos(seed)) + 0.055 * tilt,
        depth,
      )
      carry.lerpVectors(off, hover, arrive)
      carry.z += sin(arrive * PI) * 1.15
      carry.lerp(home, lower)
      const swing = (1 - lower) * (0.08 * tilt + side * (1 - arrive) * 0.32)
      const heading = (1 - lower) * (0.27 * side + 0.23 * sin(seed + arrive * PI))
      if (lower < 1) {
        mesh.position.copy(carry)
        mesh.position.y -= lift
        mesh.rotation.set(0.11 * (1 - lower), heading, swing)
      }
      if (inspect > 0) {
        hover.set(
          across * layout.width * 1.4,
          sign * (layout.height * 0.5 + 0.69) + 0.13 * tilt,
          0.9 + depth * 0.28,
        )
        carry.lerp(hover, inspect)
      }
      carry.y += 0.22 * release
      carry.z += 0.4 * release
      if (leave > 0) {
        off.z = 1.2 + depth
        off.x += side * 1.4
        carry.lerp(off, leave)
      }
      vehicle.position.copy(carry)
      // Cant the sling forward on bottom-row placements so rotors clear
      // the face of the upper row without offsetting the cargo.
      const reach = top ? 0 : 0.41 * lower * (1 - release)
      vehicle.position.z += reach
      rig.rotation.x = Math.atan2(reach, lift)
      rig.scale.y = ((1 - release) * Math.hypot(reach, lift)) / lift
      vehicle.rotation.y = heading
      const s = 0.71 + 0.18 * (1 - lower) + 0.16 * inspect
      body.scale.setScalar(s)
      body.rotation.set(
        0.31 + 0.07 * tilt + 0.14 * leave,
        0.18 * sin(time + seed) - across * inspect,
        0.08 * tilt + side * ((1 - arrive) * 0.28 - 0.35 * leave),
      )
      rig.visible = release < 1
      spin(time * (66 + id * 1.76))
    }
    for (const { solid, parts } of type.letters) {
      solid.mesh.visible = parts.every((p) => p.mesh.visible && p.mesh.position.equals(p.target))
      if (solid.mesh.visible)
        parts.forEach((p) => {
          p.mesh.visible = false
        })
    }
  }
  return { root, frame, schedule, pointer, paint: type.paint }
}
