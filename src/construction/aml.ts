import {
  studio,
  type Studio,
  type Point,
  navy,
  ink,
  steel,
  white,
  gold,
  pi,
  tau,
  ease,
  beat,
  mix,
  ramp,
  anchor,
} from './studio'
import { worker, supervisor, clipboard, writing, between } from './crew'
import { platform, monitor, conveyor } from './machinery'

const red = '#ff3023',
  amber = '#ff9808',
  sky = '#46edff'
function sheet(s: Studio, alert = false) {
  const { group, box, shape, root } = s
  const paper = group(root)
  box(paper, alert ? red : white, 0, 0, 0, 0.663, 0.025, 0.856)
  box(paper, alert ? white : navy, -0.105, 0.018, -0.292, 0.346, 0.013, 0.072)
  for (let i = 0; i < 3; i++)
    box(paper, alert ? white : steel, -0.043, 0.018, -0.116 + i * 0.094, 0.451 - i * 0.056, 0.013, 0.032)
  shape('drum', paper, alert ? white : amber, 0.158, 0.02, 0.234, 0.169, 0.013, 0.169)
  return paper
}

function facility(s: Studio) {
  const { root, group, box, shape, shade, rod } = s
  const station = group(root, -3.327, 0, -1.46)
  station.rotation.y = 0.243
  shade(station, 0, 0, 0, 4.244, 3.18)
  box(station, navy, 0, 1.476, 0, 3.112, 2.907, 1.101, true, true)
  box(station, white, 0, 2.915, 0, 3.228, 0.213, 1.212, true)
  for (const x of [-1.411, 1.411]) box(station, amber, x, 1.476, 0.553, 0.157, 2.76, 0.14, true)
  const display = monitor(s, station, 0, 2.125, 0.622, sky, true)
  display.scale.set(1.434, 1.21, 1)
  const lower = monitor(s, station, 0, 0.909, 0.633, '#ffb621', true)
  lower.scale.set(1.431, 0.91, 1)
  box(station, steel, 0, 0.292, 0.501, 2.727, 0.523, 0.95, true)
  for (let i = 0; i < 5; i++)
    box(station, i === 4 ? red : navy, i * 0.335 - 0.646, 0.304, 0.994, 0.245, 0.088, 0.04)
  const machine = group(root, -0.322, 0, 0.26)
  shade(machine, 0, 0, 0, 3.697, 3.793)
  for (const side of [-1, 1]) {
    box(machine, navy, 0, 0.175, 0.903 * side, 1.763, 0.331, 0.582, true)
    box(machine, white, 0, 1.276, 0.894 * side, 1.546, 2.291, 0.433, true, true)
    box(machine, amber, 0, 1.653, 0.915 * side, 1.684, 0.364, 0.435, true)
    box(machine, navy, 0, 0.612, 0.932 * side, 1.567, 0.13, 0.46)
  }
  box(machine, navy, 0, 2.237, 0, 1.441, 0.476, 2.064, true)
  box(machine, white, 0, 2.489, 0, 1.886, 0.554, 2.371, true, true)
  box(machine, ink, 0, 2.498, 1.181, 1.394, 0.237, 0.051, true)
  const meter = shape('box', machine, sky, 0, 2.498, 1.21, 0.189, 0.123, 0.024, 'lit')
  const panel = group(machine, 0, 1.258, 1.16)
  box(panel, navy, 0, 0, 0, 1.27, 0.982, 0.121, true, true)
  for (let i = 0; i < 4; i++) box(panel, steel, -0.201, 0.252 - i * 0.164, 0.066, 0.611, 0.053, 0.016)
  box(panel, amber, 0.33, 0, 0.07, 0.226, 0.611, 0.032, true)
  const beam = group(machine, 0, 1.721, 0)
  for (const side of [-1, 1]) {
    shape('box', beam, sky, 0.945 * side, 0, 0, 0.05, 0.072, 1.329, 'lit')
    shape('plane', beam, sky, 0.979 * side, 0, 0, 0.856, 1.521, 1, 'glow').rotation.y = (side * pi) / 2
  }
  const lights = [-0.594, 0.594].map((x) => {
    shape('drum', machine, navy, x, 2.814, 0.627, 0.402, 0.123, 0.402)
    const beacon = group(machine, x, 2.981, 0.627)
    shape('drum', beacon, '#981f23', 0, 0, 0, 0.269, 0.291, 0.269)
    shape('ball', beacon, red, 0, 0.092, 0, 0.27, 0.219, 0.27)
    return shape('plane', beacon, red, 0, 0.109, 0.175, 1, 1, 1, 'glow')
  })
  for (const side of [-1, 1]) {
    const bin = group(root, 4.023, 0, side * 0.796 - 1.127)
    shade(bin, 0, 0, 0, 2.86, 1.782)
    box(bin, navy, 0, 0.34, 0, 1.641, 0.667, 1.348, true)
    for (const end of [-1, 1]) {
      box(bin, white, end * 0.764, 0.779, 0, 0.143, 0.59, 1.441, true)
      box(bin, white, 0, 0.762, 0.63 * end, 1.568, 0.568, 0.157, true)
    }
    box(bin, side > 0 ? red : amber, 0, 0.773, 0.706, 1.12, 0.206, 0.03, true)
    for (let i = 0; i < 3; i++)
      box(bin, i === 2 && side > 0 ? red : steel, 0, 0.657 + i * 0.084, 0, 1.04, 0.065, 0.821)
  }
  return { machine, meter, panel, lights, display, beam }
}

function robot(s: Studio) {
  const { root, group, shape, box, shade, rod } = s
  const base = group(root, 1.302, 0, -1.663)
  shade(base, 0, 0, 0, 2.832, 2.667)
  shape('drum', base, ink, 0, 0.256, 0, 1.53, 0.518, 1.53, 'metal')
  shape('drum', base, amber, 0, 0.625, 0, 1.221, 0.296, 1.221)
  const boom = group(base, 0, 0.878, 0)
  const elbow = group(boom, 0, 2.707, 0)
  const wrist = group(elbow, 0, 1.867, 0)
  for (const [segment, h] of [
    [boom, 2.707],
    [elbow, 1.867],
  ] as const) {
    box(segment, amber, 0, h / 2, 0, 0.476, h, 0.481, true, true)
    box(segment, white, 0, h / 2, 0.235, 0.238, h * 0.536, 0.047, true)
    rod(segment, steel, [-0.364, 0, 0], [-0.364, h, 0], 0.061)
    rod(segment, ink, [-0.364, 0, 0], [-0.364, h * 0.536, 0], 0.099)
  }
  for (const joint of [boom, elbow, wrist]) {
    shape('drum', joint, navy, 0, 0, 0, 0.71, 0.741, 0.71, 'metal').rotation.x = pi / 2
    shape('drum', joint, steel, 0, 0, 0.372, 0.477, 0.113, 0.477, 'metal').rotation.x = pi / 2
    shape('hex', joint, amber, 0, 0, 0.444, 0.233, 0.075, 0.233).rotation.x = pi / 2
  }
  rod(wrist, navy, [0, 0, 0], [0.18, -0.544, 0.718], 0.141)
  const glass = group(wrist, 0.612, -1.165, 0.838)
  shape('ring', glass, navy, 0, 0, 0, 1.76, 1.76, 1.787, 'metal')
  shape('ring', glass, gold, 0, 0, 0.017, 1.51, 1.51, 1.091, 'metal')
  shape('plane', glass, '#4bcdff', 0, 0, 0.041, 1.428, 1.428, 1, 'glow')
  for (const x of [-0.282, -0.125])
    box(glass, white, x, 0.185, 0.096, 0.066, x < -0.2 ? 0.46 : 0.274, 0.055, true).rotation.z = -0.627
  return { boom, elbow, wrist }
}

export function aml(mobile: boolean) {
  const s = studio(mobile, 14)
  platform(s, amber, '#b8c3d2')
  const belt = conveyor(s, amber)
  const { machine, lights, beam, panel, meter, display } = facility(s)
  const { boom, elbow, wrist } = robot(s)
  const boss = supervisor(s),
    installer = worker(s, 'mechanic', 1),
    mechanic = worker(s, 'mechanic', 2)
  const docs = Array.from({ length: 3 }, () => sheet(s))
  const redFile = sheet(s, true)
  const flying = Array.from({ length: mobile ? 4 : 6 }, () => sheet(s))
  const arm = { turn: 0, tip: 0 }
  s.timeline
    .to(arm, { turn: 0.41, tip: -0.68, duration: 0.39, ease: 'power2.inOut' }, 3.34)
    .to(arm, { turn: -0.22, tip: 0.367, duration: 0.49, ease: 'power2.inOut', yoyo: true, repeat: 3 }, 3.73)
    .to(arm, { turn: 0.164, tip: -0.531, duration: 0.72, ease: 'back.out(1.8)' }, 5.69)
    .to(arm, { turn: 0, tip: 0, duration: 1.263, ease: 'sine.inOut' }, 10.56)
  let now = 0,
    scan = -10
  s.target(s.group(machine, 0, 1.671, 0.31), 1.462, () => (scan = now))
  return s.build((t, elapsed) => {
    now = elapsed
    const phase = (t / 14) * tau
    const alert = beat(t, 3.093, 3.344, 10.528, 11.691)
    const manual = beat(now - scan, 0, 0.158, 0.984, 1.31)
    const pulse = 0.5 + 0.5 * Math.cos(phase * 37)
    lights.forEach((light, i) => light.scale.setScalar(alert * (0.61 + 0.925 * (i ? pulse : 1 - pulse))))
    const normal = 1 - alert
    const sweep = phase * 7 + tau * 2 * ease(now - scan, 0, 1.31)
    meter.position.x = 0.521 * Math.sin(sweep)
    meter.scale.x = 0.189 + manual * 0.321
    beam.position.y = 1.656 + 0.335 * Math.cos(sweep)
    beam.scale.setScalar(Math.max(normal, manual))
    const drive = (Math.min(t, 3.62) + Math.max(0, t - 11.62)) / 6
    belt.move(drive)
    docs.forEach((doc, i) => {
      const f = (drive + (i + 0.02) / docs.length) % 1
      doc.position.set(mix(-2.51, 2.406, f), 1.208, 0.251)
      doc.scale.setScalar(beat(f, 0, 0.087, 0.891, 1))
      doc.rotation.y = pi * 0.5
    })
    const enter = ease(t, 1.032, 3.317)
    const diverted = ease(t, 11.646, 13.522)
    redFile.position.set(
      -2.414 + 2.056 * enter + 4.35 * diverted,
      1.236 + 0.38 * Math.sin(pi * diverted) - 0.352 * diverted,
      0.252 - 0.543 * diverted,
    )
    redFile.scale.setScalar(beat(t, 1.023, 1.482, 13.542, 13.989))
    redFile.rotation.y = pi / 2
    boom.rotation.z = 0.161 + 0.117 * Math.sin(phase * 3) * normal + arm.turn
    elbow.rotation.z = -1.648 + 0.225 * Math.sin(phase * 4) * normal + arm.tip
    wrist.rotation.z = -boom.rotation.z - elbow.rotation.z + arm.turn * 0.817
    display.rotation.z = 0.044 * Math.sin(phase * 9) * normal
    const flop = ease(t, 4.025, 4.599) - ease(t, 9.566, 10.918)
    panel.position.set(
      0.203 * flop,
      1.258 - flop * 1.156 + 0.137 * Math.sin(pi * ramp(t, 4.599, 4.863)),
      1.16 + 0.77 * flop,
    )
    panel.rotation.x = (-flop * pi) / 2
    panel.rotation.y = 0.291 * flop
    const catchIt = beat(t, 4.273, 5.107, 6.018, 6.779)
    const cleaning = beat(t, 6.914, 8.429, 10.814, 11.985)
    const crouch = beat(t, 7.986, 8.492, 8.897, 9.567)
    const fix = beat(t, 8.936, 9.535, 9.866, 10.997)
    installer.pose(t, elapsed, {
      x: -3.462 + 2.484 * cleaning,
      z: 0.108 + 1.958 * cleaning + 0.754 * Math.sin(pi * cleaning),
      yaw: 2.983 - 1.867 * catchIt - 0.951 * cleaning,
      look: -0.748 * alert,
      nod: -0.331 - 0.284 * catchIt + 0.548 * cleaning,
      step: 6 * cleaning,
      bend: 0.811 * crouch + 0.832 * fix,
      tool: normal,
      twist: 0.57 * Math.sin(phase * 11),
      right: between(
        [0.194, 1.474 + 0.063 * Math.cos(phase * 12) - 0.617 * fix, 0.592],
        [0.39, 1.897, 0.332],
        catchIt,
      ),
      left: between([-0.196, 1.583 - 0.669 * fix, 0.555], [-0.445, 1.796, 0.39], catchIt),
    })
    mechanic.pose(t, elapsed, {
      x: 2.108 - 0.565 * cleaning + 1.335 * Math.sin(pi * cleaning),
      z: -0.702 + 2.426 * cleaning,
      yaw: -2.09 + 1.786 * catchIt + 0.827 * cleaning + 1.643 * Math.sin(pi * cleaning),
      step: 6 * cleaning,
      nod: 0.276 - 0.69 * catchIt,
      look: 0.454 * alert,
      bend: crouch,
      tool: normal,
      twist: 0.432 * Math.sin(phase * 14),
      right: between([0.369, 0.974 - 0.47 * crouch, 0.556], [0.446, 1.831, 0.182], catchIt),
      left: between([-0.311, 0.976 - 0.478 * crouch, 0.58], [-0.42, 1.762, 0.246], catchIt),
    })
    const alarm = beat(t, 4.37, 4.951, 10.918, 11.963)
    const peel = beat(t, 5.928, 6.314, 6.392, 6.973)
    const read = beat(t, 6.357, 6.962, 7.558, 8.23)
    const helmet = beat(t, 8.045, 8.662, 8.873, 9.523)
    const lower = beat(t, 7.459, 8.077, 10.349, 11.178)
    const vest = beat(t, 9.461, 9.991, 10.298, 10.863)
    let hand = between(writing, [0.438, 0.84, 0.209], alarm)
    hand = between(hand, [0.172, 1.612, 0.462], peel)
    hand = between(hand, [0.212, 1.326, 0.693], read)
    hand = between(hand, [0.278, 1.958, 0.21], helmet)
    hand = between(hand, [0.197, 1.195 + 0.062 * Math.sin(phase * 23), 0.31], vest)
    boss.inspect(t, elapsed, {
      yaw: -0.51 + 0.488 * alarm,
      look: -0.261 + 0.345 * alarm - 0.994 * beat(t, 7.032, 7.517, 8.217, 8.753),
      nod: 0.419 - 0.607 * alarm + 0.624 * read + 0.564 * vest,
      freeze: beat(t, 5.057, 5.283, 5.992, 6.26),
      left: between(clipboard, [-0.492, 0.737, 0.213], lower),
      right: hand,
      tool: 1 - alarm,
      tap: helmet,
      lean: -0.082 * helmet,
    })
    flying.forEach((paper, i) => {
      const start = [4.081, 4.631, 4.137, 4.329, 4.546, 4.23][i]
      const end = [5.178, 7.632, 5.646, 5.958, 6.298, 6.67][i]
      const f = ramp(t, start, end)
      const caught = i === 0 ? ease(t, 6.21, 6.417) : i === 1 ? ease(t, 8.592, 8.818) : ease(t, 8.274, 8.767)
      const away = i === 0 ? ease(t, 7.796, 8.338) : ease(t, 9.018 + i * 0.126, 10.164 + i * 0.151)
      const glove = i <= 1 ? boss.right : i % 2 ? mechanic.right : installer.left
      const place: Point =
        i === 0
          ? anchor(boss.head, 0, -0.039, 0.395)
          : i === 1
            ? anchor(boss.hat, 0, 0.342, 0)
            : i === 2
              ? [-1.65, 0.046, 1.846]
              : i === 3
                ? [1.772, 0.047, 1.99]
                : i === 4
                  ? [-0.957, 0.046, 1.259]
                  : [1.058, 0.043, 1.612]
      const stuck = between(place, anchor(glove, 0, 0.029, 0.077), caught)
      const pos = between([0.367, 1.913, 0.593], stuck, f)
      pos[1] += Math.sin(pi * f) * (i === 1 ? 2.969 : 2.417)
      pos[0] += Math.sin(f * pi * 4) * 0.266
      const result = between(pos, [4.073, 0.921, -1.786], away)
      result[1] += 0.83 * Math.sin(pi * away)
      paper.position.set(...result)
      paper.rotation.set(
        (i === 0 ? 1.788 : 0) * f * (1 - away) + 0.665 * Math.sin(f * tau * 2),
        0.48 * Math.sin(f * 5) * Math.sin(pi * f),
        0.74 * Math.sin(f * tau * 3),
      )
      paper.scale.setScalar(ease(t, start, start + 0.162) * (1 - away))
    })
  })
}
