import {
  studio,
  type Studio,
  type Point,
  navy,
  ink,
  steel,
  gold,
  white,
  pi,
  tau,
  mix,
  ease,
  beat,
  ramp,
  join,
} from './studio'
import { between, clipboard, writing, forehead, supervisor, worker } from './crew'
import { platform, monitor, conveyor, scaffold, crane } from './machinery'
import { anchor } from './studio'

const emerald = '#009f77',
  pine = '#075453',
  mint = '#4fffc1',
  brass = '#ffc13d'

function bank(s: Studio) {
  const { root, group, box, shape, rod, shade } = s
  const building = group(root, -3.32, 0, -1.36)
  shade(building, 0, 0, 0, 4.84, 3.744)
  box(building, pine, 0, 1.52, -0.216, 2.746, 2.836, 1.417, true)
  box(building, ink, 0, 1.286, 0.487, 1.202, 2.333, 0.124, true)
  box(building, brass, 0, 1.336, 0.552, 0.053, 1.875, 0.034)
  for (let i = 0; i < 3; i++)
    box(
      building,
      i === 2 ? white : steel,
      0,
      i * 0.147 + 0.081,
      0.229 - i * 0.119,
      3.267 - i * 0.13,
      0.172,
      2.13 - i * 0.136,
      true,
      true,
    )
  for (const x of [-1.19, -0.51, 0.51, 1.19]) {
    shape('drum', building, white, x, 1.573, 0.737, 0.319, 2.202, 0.319)
    for (const y of [0.558, 2.566]) {
      shape('drum', building, brass, x, y, 0.737, 0.446, 0.146, 0.446, 'metal')
      box(building, white, x, y + (y < 1 ? -0.102 : 0.102), 0.737, 0.476, 0.126, 0.467)
    }
  }
  box(building, emerald, 0, 2.847, 0, 3.298, 0.234, 2.02, true)
  box(building, brass, 0, 2.999, 0, 3.45, 0.12, 2.155, true, true)
  for (const [width, height, z, c] of [
    [4.11, 1.43, 0, white],
    [3.36, 1.077, 0.097, pine],
  ] as const) {
    const roof = shape('roof', building, c, 0, 3.04 + height / 4, z, width, 1.996, height)
    roof.rotation.x = -pi / 2
  }
  shape('drum', building, brass, 0, 3.422, 1.123, 0.536, 0.117, 0.536, 'metal').rotation.x = pi / 2
  shape('ring', building, '#fff09b', 0, 3.422, 1.193, 0.406, 0.406, 0.148).rotation.z = 0.55
  for (const x of [-4.318, -3.549]) {
    const terminal = group(root, x, 0, 1.478)
    terminal.rotation.y = 0.357
    shade(terminal, 0, 0, 0, 1.297, 1.347)
    box(terminal, pine, 0, 0.395, 0, 0.628, 0.783, 0.667, true)
    const pos = group(terminal, 0, 0.983, 0)
    pos.rotation.x = -0.72
    box(pos, ink, 0, 0, 0, 0.683, 1.063, 0.268, true)
    shape('box', pos, mint, 0, 0.208, 0.14, 0.504, 0.41, 0.019, 'lit')
    for (let i = 0; i < 9; i++)
      box(
        pos,
        i === 8 ? emerald : white,
        (i % 3) * 0.174 - 0.174,
        -0.115 - Math.floor(i / 3) * 0.133,
        0.145,
        0.109,
        0.078,
        0.021,
      )
  }
  rod(root, pine, [-0.88, 0, -1.799], [-0.88, 2.39, -1.799], 0.118)
  monitor(s, root, -0.81, 2.247, -1.691, mint).rotation.y = 0.212
  scaffold(s, -1.032, -1.386, 1.451, 1.536)
  for (let n = 0; n < 2; n++) {
    const z = -1.886 + n * 0.474,
      y = 0.599 + n * 0.322
    const line: Point[] = [
      [-2, y, z],
      [2.675, y, z],
      [2.675, y, 0.327],
      [2.675, 0.163, 0.327],
    ]
    for (let i = 1; i < line.length; i++) rod(root, n ? emerald : steel, line[i - 1], line[i], 0.124)
    for (const p of line.slice(1, -1)) shape('ball', root, brass, ...p, 0.328, 0.328, 0.328, 'metal')
    for (const x of [-0.36, 0.43, 1.311, 2.103]) rod(root, brass, [x, y, z], [x + 0.116, y, z], 0.158)
  }
}

function coin(s: Studio) {
  const { shape, group, shade, root } = s
  const pivot = group(root),
    disc = group(pivot)
  shape('drum', disc, '#ffa412', 0, 0, 0, 0.673, 0.131, 0.673, 'metal')
  for (const side of [-1, 1]) {
    shape('drum', disc, '#ffcf39', 0, 0.063 * side, 0, 0.598, 0.031, 0.598, 'metal')
    shape('ring', disc, '#fff088', 0, 0.083 * side, 0, 0.506, 0.506, 0.235, 'metal').rotation.x = pi / 2
    shape('hex', disc, '#e58a06', 0, 0.088 * side, 0, 0.237, 0.026, 0.237, 'metal')
  }
  const shadow = shade(root, 0, 0, 0, 1.169, 1.061)
  let now = 0,
    spin = -2
  s.target(pivot, 0.407, () => (spin = now))
  return (elapsed: number, pos: Point, tilt: number, roll: number) => {
    now = elapsed
    pivot.position.set(...pos)
    pivot.rotation.set(tilt, 0, -roll, 'ZXY')
    const f = ease(elapsed - spin, 0, 0.884)
    disc.rotation.z = tau * 2 * f
    shadow.position.set(pos[0], 0.018, pos[2])
    shadow.scale.setScalar(1 - ease(pos[1], 0.18, 1.22))
  }
}

export function flowora(mobile: boolean) {
  const s = studio(mobile, 14)
  platform(s, emerald, '#9bbcb9')
  bank(s)
  const belt = conveyor(s, emerald)
  const hoist = crane(s, '#f9a928')
  const coins = Array.from({ length: 5 }, () => coin(s))
  const boss = supervisor(s),
    fitter = worker(s, 'mechanic', 1),
    plumber = worker(s, 'welder', 2)
  const load = { x: 2.34, y: 2.87, z: -0.31 }
  const rig = [-1, 1].map(() => s.rod(s.root, steel, [0, 0, 0], [0, 1, 0], 0.018))
  const pan = s.group(s.root)
  s.shape('drum', pan, navy, 0, 0, 0, 0.849, 0.075, 0.849, 'metal')
  s.timeline
    .to(load, { x: 0.462, z: 0.25, y: 2.732, duration: 2.674, ease: 'sine.inOut' }, 0)
    .to(load, { y: 1.207, duration: 1.165, ease: 'power2.inOut' }, 2.674)
    .to(load, { x: 0.169, z: -0.47, y: 2.698, duration: 1.522, ease: 'power2.inOut' }, 3.842)
    .to(load, { x: 2.34, z: -0.31, y: 2.87, duration: 2.43, ease: 'sine.inOut' }, 10.69)
  const stops: Point[] = [
    [-1.337, 0.091, 1.77],
    [-0.502, 0.091, 1.399],
    [1.626, 0.091, 1.387],
    [2.981, 0.09, 2.086],
    [0.97, 0.091, -0.538],
  ]
  const collectors = [fitter.right, fitter.left, plumber.left, boss.right, plumber.right]
  return s.build((t, elapsed) => {
    const cycle = (t / 14) * tau
    const drop = ease(t, 3.973, 4.451) - ease(t, 10.363, 11.591)
    const loose = ease(t, 3.84, 4.3) - ease(t, 9.778, 11.53)
    const travel = (Math.min(t, 4) + Math.max(0, t - 12)) / 6
    belt.move(travel, drop, loose)
    pan.position.set(load.x, load.y, load.z)
    hoist.move(load.x, load.y + 0.838, load.z)
    rig.forEach((line, i) =>
      join(line, [load.x, load.y + 0.721, load.z], [load.x + (i ? 0.391 : -0.391), load.y, load.z]),
    )
    const startle = beat(t, 4.23, 4.568, 7.6, 8.462)
    const work = beat(t, 3.967, 4.314, 11.677, 12.354)
    const collect = beat(t, 7.67, 8.586, 9.05, 10.212)
    const fix = beat(t, 8.981, 10.079, 11.252, 12.58)
    const reach = beat(t, 8.218, 8.701, 8.871, 9.432)
    const returnTrip = ease(t, 8.919, 9.57)
    const grasp: Point = [0.259, 0.345, 0.397]
    fitter.pose(t, elapsed, {
      x: -2.157 - 0.513 * startle + 0.702 * collect,
      z: 1.471 + 0.512 * startle + 0.574 * collect,
      yaw: 2.373 - 0.899 * startle,
      look: -0.611 * work,
      nod: 0.318 * work,
      jump: 0.389 * Math.sin(pi * ramp(t, 4.183, 4.766)),
      step: 2 * collect,
      bend: reach,
      tool: 1 - work,
      twist: 0.54 * Math.sin(cycle * 14),
      right: between(
        [0.273, 1.008 + 0.076 * Math.sin(cycle * 14), 0.58],
        between([0.469, 1.548, 0.162], grasp, reach),
        work,
      ),
      left: between(
        between([-0.199, 1.112, 0.563], [-0.596, 1.47, 0.192], startle),
        [-0.515, 0.347, 0.496],
        reach,
      ),
    })
    plumber.pose(t, elapsed, {
      x: 1.616 - 0.413 * collect + 0.244 * fix + 1.317 * Math.sin(pi * fix),
      z: -0.858 + 0.145 * collect + 2.425 * fix,
      yaw: -1.071 - 2.159 * fix + 2.42 * Math.sin(pi * fix),
      look: 0.692 * work,
      nod: 0.266 + reach * 0.23,
      step: 2 * collect + 4 * fix,
      bend: reach + 0.376 * fix,
      tool: 1 - work,
      right: between(
        [0.223, 0.976 + 0.089 * Math.sin(cycle * 9), 0.416],
        between([0.427, 0.916, 0.527], grasp, reach),
        work,
      ),
      left: [-0.298, 1.061 + 0.129 * Math.cos(cycle * 8), 0.539],
    })
    const alarm = beat(t, 4.228, 4.547, 12.12, 13.195)
    const calc = beat(t, 5.383, 5.913, 7.147, 7.717)
    const press = beat(t, 5.874, 5.997, 6.692, 6.834)
    const despair = beat(t, 6.68, 7.045, 7.691, 8.224)
    const boot = beat(t, 7.602, 8.149, 9.429, 10.047)
    const pick = beat(t, 8.597, 9.294, 9.502, 10.236)
    const back = beat(t, 10.259, 11.734, 12.194, 13.448)
    const check = beat(t, 4.752, 5.233, 6.654, 7.088)
    let hand = between(writing, [0.338, 0.835, 0.24], alarm)
    hand = between(
      hand,
      [-0.013 + 0.064 * Math.cos(cycle * 42), 1.197 + 0.076 * Math.sin(cycle * 67), 0.652],
      press,
    )
    hand = between(hand, forehead, despair)
    hand = between(hand, [0.165, 0.307, 0.401], pick)
    hand = between(hand, [0.152, 1.156, 0.614], back)
    boss.inspect(t, elapsed, {
      x: 3.49 - 0.577 * back,
      z: 1.76 + 0.172 * back,
      yaw: -0.51 - 0.915 * boot - 1.243 * back,
      step: back * 2,
      freeze: beat(t, 4.415, 4.634, 4.986, 5.229),
      nod: 0.42 - 0.273 * alarm + 0.379 * check + 0.456 * boot,
      look: -0.279 - 0.533 * alarm + 0.714 * check + 0.817 * boot + 0.469 * back,
      bend: pick,
      calculator: calc,
      right: hand,
      tool: 1 - alarm,
      left: between(clipboard, [-0.526, 0.947, 0.284], alarm),
      lean: -0.126 * despair,
      shake: beat(t, 8.064, 8.279, 8.58, 8.744),
    })
    coins.forEach((move, i) => {
      const stacked = i >= 2
      const home: Point = stacked
        ? [load.x, load.y + 0.117 + (i - 2) * 0.161, load.z]
        : [-1.994 + i * 0.98 + 0.218 * (Math.min(t, 4) + Math.max(0, t - 12) - 6 * returnTrip), 1.265, 0.267]
      const origin: Point = stacked ? [0.462, 1.318 + (i - 2) * 0.161, 0.25] : [-1.122 + i * 0.98, 1.265, 0.267]
      const start = 3.844 + i * 0.046
      const flight = ramp(t, start, start + 0.61)
      const across = ramp(t, start, i === 3 ? 7.514 : 5.62 + 0.138 * i)
      const landing = between(origin, stops[i], 1 - (1 - across) ** 2)
      // The impact throws coins clear of the conveyor before they fall.
      landing[2] = mix(origin[2], stops[i][2], 1 - (1 - flight) ** 2)
      const bounce = ramp(t, start + 0.61, start + 1.279)
      const upright = beat(t, start, start + 0.558, i === 3 ? 7.233 : 5.377, i === 3 ? 7.6 : 5.91)
      landing[1] =
        mix(origin[1], 0.091, flight ** 2) +
        0.327 * Math.sin(pi * flight) +
        0.246 * upright +
        0.228 * Math.abs(Math.sin(bounce * tau)) * (1 - bounce)
      const gather =
        i === 3
          ? ease(t, 9.189, 9.504)
          : ease(t, i === 2 ? 9.693 : 8.458 + i * 0.061, i === 2 ? 10.155 : 8.831 + i * 0.061)
      const put = i === 3 ? ease(t, 11.676, 12.398) : ease(t, i === 2 ? 10.553 : 9.672 + i * 0.184, 11.875)
      let pos = home
      if (t >= start && put < 1) {
        pos = between(landing, anchor(collectors[i], 0, 0.095 * (i % 3), 0.106), gather)
        pos = between(pos, home, put)
        pos[1] += Math.sin(put * pi) * (stacked ? 0.816 : 0.15)
        pos[1] = Math.max(pos[1], 0.091 + 0.254 * gather)
      }
      const rolling = (1 - (1 - across) ** 2) * (i === 0 ? -1 : 1) * tau
      move(elapsed, pos, upright * pi * 0.5 + gather * (1 - put) * 1.16, rolling)
    })
  })
}
