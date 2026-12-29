import {
  studio,
  type Studio,
  type Point,
  navy,
  ink,
  steel,
  white,
  pi,
  tau,
  ease,
  beat,
  ramp,
  join,
} from './studio'
import { worker, supervisor, clipboard, writing, between } from './crew'
import { platform, crane, scaffold } from './machinery'

const blue = '#3260ea',
  violet = '#885bff',
  ice = '#5feaff',
  titanium = '#819bbb'

function vault(s: Studio) {
  const { root, group, box, rod, shape, shade } = s
  const housing = group(root, -2.422, 0, -1.263)
  shade(housing, 0, 0, 0, 6.22, 4.8)
  box(housing, navy, 0, 1.911, 0, 4.605, 3.821, 2.167, true, true)
  box(housing, titanium, 0, 1.919, 0.074, 4.732, 3.837, 1.852, true, true)
  box(housing, ink, 0, 1.899, 0.793, 4.411, 3.613, 0.672, true)
  const lights: ReturnType<typeof shape>[] = []
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = side * (i % 2 ? 1.925 : 1.771),
        y = 0.493 + i * 0.705
      for (const [r, z, c] of [
        [0.847, 1.159, blue],
        [0.719, 1.217, '#465578'],
      ] as const) {
        shape('hex', housing, c, x, y, z, r, 0.133, r, 'metal').rotation.x = pi / 2
      }
      lights.push(shape('hex', housing, ice, x, y, 1.294, 0.226, 0.048, 0.226, 'lit'))
      lights.at(-1)!.rotation.x = pi / 2
    }
    for (let i = 0; i < 3; i++) box(housing, navy, side * (0.584 + i * 0.579), 3.836, 0, 0.347, 0.116, 1.45, true)
  }
  const door = group(housing, 0, 1.921, 1.184)
  for (const [r, z, c] of [
    [3.429, 0, ink],
    [3.221, 0.112, titanium],
    [2.89, 0.185, navy],
    [2.408, 0.243, blue],
    [2.191, 0.288, '#253761'],
  ] as const) {
    shape('drum', door, c, 0, 0, z, r, 0.158, r, 'metal').rotation.x = pi / 2
  }
  for (let i = 0; i < 12; i++) {
    const spoke = group(door)
    spoke.rotation.z = (tau * i) / 12
    shape('hex', spoke, white, 0, 1.544, 0.194, 0.109, 0.08, 0.109, 'metal').rotation.x = pi / 2
    lights.push(shape('box', spoke, i % 3 ? ice : violet, 0, 1.312, 0.277, 0.486, 0.072, 0.035, 'lit'))
    if (i % 2) {
      box(spoke, titanium, 0, 0.665, 0.421, 0.183, 0.793, 0.124, true, true)
      box(spoke, blue, 0, 0.989, 0.507, 0.301, 0.174, 0.137, true, true)
    }
  }
  shape('ring', door, steel, 0, 0, 0.568, 1.45, 1.45, 1.122, 'metal')
  shape('hex', door, ink, 0, 0, 0.53, 0.802, 0.346, 0.802, 'metal').rotation.x = pi / 2
  shape('ring', door, ice, 0, 0, 0.711, 0.557, 0.557, 0.325, 'lit')
  for (const x of [0.769, 1.967]) {
    const rack = group(root, x, 0, -1.841)
    shade(rack, 0, 0, 0, 2.012, 2.222)
    box(rack, navy, 0, 1.326, 0, 1.117, 2.666, 1.227, true, true)
    for (let j = 0; j < 6; j++) {
      box(rack, '#43517b', 0, 0.297 + j * 0.402, 0.618, 0.961, 0.346, 0.117, true, true)
      box(rack, ink, -0.145, 0.297 + j * 0.402, 0.686, 0.475, 0.122, 0.027)
      lights.push(
        shape('box', rack, j % 2 ? ice : '#ae8eff', 0.286, 0.297 + j * 0.402, 0.686, 0.156, 0.09, 0.026, 'lit'),
      )
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = side * (3.9 - i * 0.292),
        z = 1.866 + i * 0.219
      rod(root, blue, [x, 0.028, -0.196], [x, 0.028, z], 0.028)
      rod(root, blue, [x, 0.028, z], [x - side * 1.209, 0.028, z], 0.028)
      lights.push(shape('box', root, ice, x, 0.059, z / 2, 0.046, 0.009, z, 'lit'))
      lights.push(shape('box', root, ice, x - side * 0.604, 0.059, z, 1.21, 0.009, 0.046, 'lit'))
    }
  }
  const glow = shape('plane', door, '#2578ff', 0, 0, 0.782, 4.79, 4.79, 1, 'glow')
  let now = 0,
    start = -10
  s.target(door, 1.826, () => (start = now))
  const scales = lights.map((light) => light.scale.clone())
  return (t: number, elapsed: number) => {
    now = elapsed
    const pulse = beat(now - start, 0, 0.15, 0.91, 1.395)
    const dark = beat(t, 4.956, 5.071, 12.91, 14.787)
    glow.scale.setScalar(2.12 * (1 - dark) + pulse * 3.34)
    lights.forEach((light, i) => {
      const restart = ease(t, 13 + i * 0.032, 13.232 + i * 0.032)
      const on = Math.max(1 - beat(t, 4.928, 5.153, 12.998, 14.99), restart, pulse)
      light.scale.copy(scales[i]).multiplyScalar((0.065 + 0.935 * on) * (1 + 0.28 * pulse))
    })
  }
}

export function pqc(mobile: boolean) {
  const s = studio(mobile, 15)
  const { root, group, shape, rod, shade, box } = s
  platform(s, violet, '#8591b3')
  const light = vault(s)
  const tower = scaffold(s, -1.243, 1.318, 1.171, 1.929)
  const hoist = crane(s, blue)
  const lock = group(root)
  const shadow = shade(root, 0, 0, 0, 2.85, 1.774)
  shape('ring', lock, steel, 0, 0.612, 0, 1.361, 1.499, 1.67, 'metal')
  box(lock, ink, 0, 0, 0, 1.817, 1.316, 0.798, true, true)
  box(lock, '#a69edb', 0, 0.028, 0.012, 1.761, 1.313, 0.829, true, true)
  box(lock, '#6743cc', 0, 0.031, 0.412, 1.526, 1.079, 0.087, true, true)
  box(lock, ink, 0, -0.114, 0.472, 0.185, 0.466, 0.058, true)
  shape('drum', lock, ink, 0, 0.148, 0.468, 0.418, 0.066, 0.418).rotation.x = pi / 2
  for (const x of [-0.645, 0.645])
    for (const y of [-0.345, 0.413])
      shape('drum', lock, steel, x, y, 0.466, 0.094, 0.039, 0.094, 'metal').rotation.x = pi / 2
  const cables = [-1, 1].map(() => rod(root, ink, [0, 0, 0], [0, 1, 0], 0.032))
  const boss = supervisor(s),
    welder = worker(s, 'welder', 1),
    tech = worker(s, 'mechanic', 2),
    operator = worker(s, 'operator', 3)
  const flash = shape('plane', welder.right, '#8bdcff', 0, 0.147, 0.333, 0.76, 0.76, 1, 'glow')
  const sparks = Array.from({ length: mobile ? 4 : 9 }, () =>
    shape('ball', welder.right, '#fff9bc', 0, 0, 0, 0.05, 0.09, 0.05, 'lit'),
  )
  const debris = Array.from({ length: mobile ? 6 : 14 }, (_, i) =>
    i % 3
      ? shape('ball', root, '#c9d5df', 0, 0, 0, 1, 1, 1)
      : shape('hex', root, steel, 0, 0, 0, 1, 1, 1, 'metal'),
  )
  const cranePos = { x: 1.667, y: 1.154, z: 0.581 }
  s.timeline
    .to(cranePos, { x: 1.048, y: 1.354, z: 0.85, duration: 2.932, ease: 'sine.inOut' }, 0)
    .to(cranePos, { x: 0.141, y: 1.984, z: 1.204, duration: 1.52, ease: 'power1.inOut' }, 2.932)
    .to(cranePos, { y: 2.099, duration: 0.358, ease: 'power2.out' }, 4.463)
    .to(cranePos, { y: 0.713, duration: 1.798, ease: 'sine.inOut' }, 9.716)
    .to(cranePos, { x: 1.667, y: 1.154, z: 0.581, duration: 2.009, ease: 'sine.inOut' }, 12.991)
  return s.build((t, elapsed) => {
    light(t, elapsed)
    const phase = (t / 15) * tau
    const fall = ramp(t, 4.451, 4.964)
    const bounce = ramp(t, 4.964, 5.595)
    const knock = beat(t, 4.904, 5.432, 9.609, 11.98)
    const jolt = Math.sin(bounce * 23) * (1 - bounce) ** 2
    root.position.set(jolt * 0.08, jolt * 0.067, 0)
    tower.rotation.z = knock * 1.51 + 0.073 * jolt
    tower.position.y = 0.627 * knock
    const hanging = t < 4.451 || t > 11.514
    const y = hanging
      ? cranePos.y
      : 1.984 - 1.271 * fall ** 2 + 0.202 * Math.abs(Math.sin(bounce * tau)) * (1 - bounce)
    lock.position.set(cranePos.x, y, cranePos.z)
    lock.rotation.z = -0.143 * Math.sin(pi * fall) + 0.064 * jolt
    shadow.position.set(cranePos.x, 0.032, cranePos.z)
    hoist.move(cranePos.x, cranePos.y + 1.511, cranePos.z)
    const rigged = 1 - beat(t, 4.46, 4.79, 10.707, 11.739)
    cables.forEach((cable, i) => {
      const a: Point = [cranePos.x, cranePos.y + 1.365, cranePos.z]
      join(cable, a, between(a, [cranePos.x + (i ? 0.713 : -0.713), y + 0.567, cranePos.z], rigged))
    })
    debris.forEach((part, i) => {
      const f = ramp(t, 4.96 + i * 0.008, 5.647 + (i % 4) * 0.16)
      const dust = i % 3 !== 0
      part.position.set(
        0.113 + Math.cos(i * 4) * f * 1.347,
        0.125 + (dust ? f * 0.864 : Math.sin(f * pi) * 0.79),
        1.52 + Math.sin(i * 4) * f,
      )
      part.rotation.z = f * i
      part.scale.setScalar((dust ? 0.372 : 0.147) * Math.sin(pi * f))
    })
    const stunned = beat(t, 4.615, 4.984, 8.762, 9.259)
    const restore = beat(t, 9.037, 10.146, 11.993, 13.786)
    const lift = beat(t, 9.217, 9.663, 10.024, 11.381)
    const welding = 1 - beat(t, 4.142, 4.516, 12.781, 13.863)
    const arc = welding * (0.523 + 0.406 * Math.sin(phase * 58) + 0.07 * Math.sin(phase * 15))
    flash.scale.setScalar(arc * 1.23)
    sparks.forEach((spark, i) => {
      const f = (t * 3 + i * 0.237 + 0.055) % 1
      spark.position.set(0.493 * f * Math.cos(i * 5), 0.124 + f * 0.467 - f * f, 0.323 + f * Math.sin(i) * 0.35)
      spark.scale.setScalar(0.082 * (1 - f) * arc * ease(f, 0, 0.1))
    })
    welder.pose(t, elapsed, {
      x: -4.058 + 1.713 * restore,
      z: 1.397 + 0.635 * restore,
      yaw: 2.936 - 0.781 * restore,
      step: 4 * restore,
      bend: lift,
      nod: -0.168 + 0.297 * restore,
      look: -0.892 * stunned,
      tool: welding,
      right: between(
        [0.094, 1.38 + 0.117 * Math.sin(phase * 6), 0.64],
        [0.263, 1.42 - lift * 0.915, 0.617],
        restore,
      ),
      left: [-0.238, 1.22 - lift * 0.694, 0.543],
    })
    tech.pose(t, elapsed, {
      x: 1.597 - 0.242 * restore,
      z: -0.593 + 1.933 * restore,
      yaw: 2.778 - 4.21 * restore,
      step: 4 * restore,
      look: -1.517 * stunned,
      nod: 0.18 - 0.437 * stunned,
      tool: welding,
      right: [0.273, 1.147 + 0.082 * Math.sin(phase * 11), 0.59],
      twist: 0.575 * Math.cos(phase * 11),
      left: [-0.181, 1.029, 0.566],
      bend: 0.293 * restore,
    })
    operator.pose(t, elapsed, {
      x: 3.508,
      z: -0.434,
      yaw: -0.987,
      look: 0.741 * beat(t, 6.74, 7.394, 8.334, 8.884),
      nod: -0.52 + 0.641 * stunned,
      right: [0.324, 1.182, 0.428],
      shrug: beat(t, 7.341, 7.764, 8.388, 8.832),
    })
    const shock = beat(t, 4.938, 5.103, 6.23, 6.381)
    const pause = beat(t, 4.818, 4.97, 13.166, 14.296)
    const closed = beat(t, 6.093, 6.928, 13.176, 14.229)
    const stare = beat(t, 6.714, 7.328, 8.042, 8.532)
    const viewer = beat(t, 8.083, 8.461, 9.115, 9.653)
    const arms = beat(t, 9.178, 9.848, 12.873, 13.548)
    boss.inspect(t, elapsed, {
      freeze: shock,
      yaw: -0.51 - 1.961 * stare + 0.781 * viewer - 0.274 * arms,
      nod: 0.432 - 0.351 * pause - 0.388 * viewer - 0.19 * stare,
      look: -0.245 - 0.548 * pause + 0.637 * stare + 0.834 * viewer,
      lean: 0.094 * viewer,
      close: closed,
      tool: 1 - pause,
      left: between(between(clipboard, [-0.403, 0.849, 0.277], closed), [0.214, 1.074, 0.388], arms),
      right: between(between(writing, [0.426, 0.775, 0.172], closed), [-0.251, 1.187, 0.367], arms),
    })
  })
}
