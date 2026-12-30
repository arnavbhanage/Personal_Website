import { gsap } from 'gsap'
import { Group, PerspectiveCamera, Vector3, MathUtils } from 'three'
import { buildQuad } from './drone'
import { castLetters } from './letters'
import type { Layout } from './layout'

export const duration = 7.55
const { sin, cos, PI } = Math
const { lerp } = MathUtils

export type Placement = {
  cx: number
  cy: number
  unit: number
  tx: number
  ty: number
  size: number
}

export function operation(layout: Layout, light: boolean) {
  const root = new Group()
  const type = castLetters(layout, light)
  root.add(type.all)
  const lead = buildQuad(light, true)()
  root.add(lead.vehicle)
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
    yaw: -0.21,
    elevation: 0.22,
    distance: light ? 15.8 : 15.1,
    flyby: 0,
    dock: 0,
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
        launch: pass + stagger / 2.04,
        seed: id * 2.47 + pass * 3.5,
        arrive: 0,
        lower: 0,
        release: 0,
        inspect: 0,
        leave: 0,
      }
    }),
  )
  const span = 5.55 / passes

  function schedule() {
    const track = gsap.timeline({ paused: true })
    track
      .to(shot, { time: duration, duration, ease: 'none' }, 0)
      .to(shot, { flyby: 1, duration: 1.47, ease: 'sine.inOut' }, 0)
      .to(shot, { yaw: 0.018, elevation: 0.03, duration: 6.85, ease: 'sine.inOut' }, 0)
      .to(shot, { distance: light ? 14.7 : 12.55, duration: 3.25, ease: 'sine.inOut' }, 0)
      .to(shot, { distance: 13.4, duration: 3.59, ease: 'sine.inOut' }, 3.25)
      .to(shot, { framing: 1, duration: 2.43, ease: 'sine.inOut' }, 4.52)
      .to(shot, { dock: 1, duration: 1.36, ease: 'power2.out' }, 6.19)
      .to(shot, { sweep: 1, duration: 1.32, ease: 'power1.inOut' }, 5.68)
      .to(shot, { power: 1, duration: 0.4, ease: 'sine.out' }, 5.68)
      .to(shot, { power: 0, duration: 0.47, ease: 'sine.in' }, 6.53)
    flights.forEach((job) => {
      const start = 0.54 + job.launch * span
      track
        .to(job, { arrive: 1, duration: span * 0.5, ease: 'sine.inOut' }, start)
        .to(job, { lower: 1, duration: span * 0.415, ease: 'sine.inOut' }, start + span * 0.31)
        .to(job, { release: 1, duration: span * 0.08, ease: 'sine.inOut' }, start + span * 0.725)
      if (job.final) {
        track
          .to(job, { inspect: 1, duration: 0.55, ease: 'sine.inOut' }, start + span * 0.75)
          .to(job, { leave: 1, duration: 1.04, ease: 'power1.in' }, 6.1 + job.stagger)
      } else {
        track.to(job, { leave: 1, duration: span * 0.27, ease: 'power1.in' }, start + span * 0.73)
      }
    })
    return track
  }

  const pivot = new Vector3()
  const carry = new Vector3()
  const hover = new Vector3()
  const off = new Vector3()
  const home = new Vector3()
  const pointer = { x: 0, y: 0, turn: 0, bank: 0, lift: 0, spin: 0, liftOff: 0 }

  let assembled = false
  function frame(camera: PerspectiveCamera, w: number, h: number, placement: Placement) {
    const { unit, tx, ty, size } = placement
    let { cx, cy } = placement
    // Offset the optical centre instead of stretching the letter geometry.
    cx = lerp(w / 2, cx, shot.framing)
    cy = lerp(h * 0.535, cy, shot.framing)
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
    const yaw = shot.yaw + pointer.x * 0.013
    const pitch = shot.elevation + pointer.y * 0.011
    camera.position.setFromSphericalCoords(shot.distance, PI / 2 - pitch, yaw)
    camera.lookAt(pivot)
    type.finish.scan.value = shot.sweep * (layout.width * 0.5 + 1.25)
    type.finish.gleam.value = shot.power
    // A camera-relative pass lets the lead aircraft cross the foreground on
    // any aspect ratio, then return to the interactive inspection position.
    const { flyby, dock, time } = shot
    const leader = lead.vehicle
    leader.visible = flyby < 1 || dock > 0
    if (leader.visible) {
      const passing = flyby < 1
      const t = passing ? flyby : dock
      const arc = sin(t * PI)
      const lift = pointer.liftOff
      const x = passing
        ? lerp(-0.31, 1.26, t) * w
        : lerp(w + size * 0.75, tx, t) + size * (0.025 * pointer.x + 0.3 * lift)
      const y = passing
        ? (0.69 - t * 0.47 - 0.15 * arc) * h
        : lerp(ty - size * 0.51, ty, t) +
          size * (0.13 * arc + 0.025 * pointer.y - 0.023 * pointer.lift - lift * 0.86)
      const width = passing
        ? Math.min(w * 0.68, h * 0.83) * (1.28 - t * 0.78)
        : size * (1 + 0.25 * (1 - t) + 0.035 * pointer.lift)
      const depth = 5.4
      const scale = depth / (13.4 * unit)
      leader.position
        .set((x - cx) * scale, (cy - y) * scale, -depth)
        .applyQuaternion(camera.quaternion)
        .add(camera.position)
      leader.lookAt(camera.position)
      leader.scale.setScalar((width * scale) / 1.51)
      const yaw = passing ? 0.9 - t * 0.55 : -0.61 + pointer.turn + pointer.x * 0.22 - arc * 0.39
      const pitch = passing
        ? 0.31 + t * 0.18
        : 0.39 + pointer.bank + pointer.y * 0.09 + 0.14 * arc - 0.28 * lift
      const roll = passing ? -0.2 + 0.44 * t : -0.13 + 0.29 * arc + 0.045 * pointer.x - 0.22 * lift
      lead.body.rotation.set(pitch, yaw, roll, 'ZXY')
      const power = passing ? 1 : Math.min(1, (1 - t) * 4 + pointer.lift + lift)
      lead.spin(passing ? time * 63 : 1.08 + (1 - t) * 16 + pointer.spin + lift * 18, power)
    }
    fleet.forEach((d) => {
      d.vehicle.visible = false
    })
    if (time >= duration && assembled) return
    assembled = time >= duration
    for (const job of flights) {
      const { piece, top, across, seed, id, arrive, lower, release, inspect, leave } = job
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
      const lift = 0.425
      const tilt = sin(time * 4.9 + seed)
      const depth = 0.78 + (1 + sin(seed)) * (light ? 0.42 : 0.64)
      const outer = Math.abs(across) > 0.34
      // Divergent approach lanes converge at the exact top of each casting.
      off.set(
        outer ? (side < 0 ? -cx : w - cx) / unit + side * 3 : target.x + across * 7 + cos(seed) * 1.2,
        (top ? cy : cy - h) / unit + sign * (outer ? -0.65 : 3.4),
        2.9 + 1.47 * cos(seed),
      )
      home.copy(target)
      home.y += lift
      hover.set(
        home.x + across * (light ? 0.38 : 1.2),
        home.y + sign * (0.33 + 0.21 * cos(seed)) + 0.055 * tilt,
        depth,
      )
      carry.lerpVectors(off, hover, arrive)
      const bank = sin(arrive * PI)
      carry.z += bank * 1.04
      carry.x += bank * (0.7 * cos(seed) - across)
      carry.y += bank * 0.43 * sin(seed)
      carry.lerp(home, lower)
      const swing = (1 - lower) * (0.043 * tilt + side * (0.18 * (1 - arrive) - 0.1 * bank))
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
      const s = 0.59 + 0.14 * (1 - lower) + 0.13 * inspect
      body.scale.setScalar(s)
      body.rotation.set(
        0.24 + 0.04 * tilt + 0.18 * sin(leave * PI) + 0.09 * bank,
        0.18 * sin(time + seed) - across * inspect,
        0.045 * tilt + side * (0.23 * bank - 0.21 * sin(lower * PI) - 0.38 * sin(leave * PI)),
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
