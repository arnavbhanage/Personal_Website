import {
  type Studio,
  type Point,
  type Part,
  navy,
  white,
  ink,
  gold,
  steel,
  join,
  mix,
  beat,
  pi,
  tau,
} from './studio'

type Job = 'supervisor' | 'welder' | 'mechanic' | 'operator'
export type Pose = {
  x: number
  z: number
  yaw: number
  look?: number
  nod?: number
  lean?: number
  bend?: number
  step?: number
  jump?: number
  left?: Point
  right?: Point
  tool?: number
  twist?: number
  freeze?: number
  close?: number
  calculator?: number
  tap?: number
  shake?: number
  shrug?: number
}
export function between(a: Point, b: Point, k: number): Point {
  return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]
}
export const forehead: Point = [0.15, 1.65, 0.43]
export const writing: Point = [0.02, 1.15, 0.64]
export const clipboard: Point = [-0.22, 1.12, 0.57]

export function worker(s: Studio, job: Job, index: number) {
  const { group, box, shape, rod, shade, root } = s
  const boss = job === 'supervisor'
  const skin = ['#e59d69', '#b96c45', '#f2b480', '#975438'][index]
  const helmet = boss ? white : job === 'operator' ? '#ff6b23' : '#ffbd13'
  const overalls = boss ? navy : ['', '#285383', '#255876', '#37445d'][index]
  const vest = boss ? '#ff5a12' : index === 1 ? '#ff8822' : '#dade3d'
  const person = group(root)
  const size = boss ? 1.06 : 0.93
  person.scale.setScalar(size)
  shade(person, 0, 0, 0, 1.65, 1)
  const body = group(person)
  box(body, overalls, 0, 1.04, 0, 0.6, 0.65, 0.41, true)
  box(body, vest, 0, 1.06, 0, 0.635, 0.54, 0.445, true)
  box(body, ink, 0, 0.776, 0, 0.655, 0.11, 0.45, true)
  box(body, steel, 0, 0.776, 0.232, 0.14, 0.09, 0.024)
  box(body, white, 0, 0.955, 0, 0.64, 0.066, 0.451)
  box(body, overalls, 0, 1.12, 0.229, 0.13, 0.42, 0.024)
  for (const side of [-1, 1]) box(body, white, side * 0.182, 1.14, 0.225, 0.069, 0.388, 0.03)
  const head = group(body, 0, 1.645, 0)
  box(head, skin, 0, 0, 0, 0.585, 0.59, 0.535, true)
  box(head, '#372838', 0, 0.02, -0.115, 0.6, 0.47, 0.36, true)
  box(head, skin, 0, -0.065, 0.272, 0.091, 0.09, 0.07, true)
  const eyes: Part[] = []
  for (const side of [-1, 1]) {
    shape('ball', head, skin, 0.287 * side, -0.045, 0, 0.116, 0.16, 0.11)
    eyes.push(box(head, ink, 0.127 * side, 0.018, 0.27, 0.048, 0.078, 0.027, true))
    box(head, ink, 0.128 * side, 0.108, 0.269, 0.108, 0.031, 0.02).rotation.z = side * (boss ? 0.16 : -0.08)
    box(head, '#352335', side * 0.278, 0.055, 0.119, 0.044, 0.16, 0.072, true)
  }
  if (boss) {
    box(head, '#402630', 0, -0.143, 0.27, 0.217, 0.047, 0.036, true)
    box(head, '#493436', 0, -0.243, -0.01, 0.58, 0.106, 0.522, true)
    rod(head, gold, [0.322, 0, -0.23], [0.322, 0.128, 0.19], 0.024)
    box(head, '#ff6050', 0.322, 0.13, 0.19, 0.06, 0.06, 0.065)
  }
  const hat = group(head, 0, 0.193, 0)
  shape('ball', hat, helmet, 0, 0.028, -0.014, 0.757, 0.58, 0.733)
  shape('drum', hat, helmet, 0, 0, 0.04, 0.863, 0.082, 0.892)
  box(hat, helmet, 0, 0.208, 0, 0.126, 0.231, 0.52, true)
  box(hat, boss ? '#f87523' : navy, 0, 0.135, 0.326, 0.14, 0.109, 0.024, true)
  if (job === 'welder') {
    box(head, navy, 0, 0.024, 0.273, 0.651, 0.195, 0.12, true)
    box(head, '#20b9c8', 0, 0.023, 0.341, 0.55, 0.12, 0.03, true, true)
  }

  const limbs = [-1, 1].map((side) => {
    const thigh = rod(person, overalls, [0, 0, 0], [0, 1, 0], 0.129)
    const shin = rod(person, overalls, [0, 0, 0], [0, 1, 0], 0.115)
    const knee = shape('ball', person, navy, 0, 0, 0, 0.25, 0.25, 0.25)
    const shoe = group(person)
    box(shoe, ink, 0, 0.115, 0.048, 0.266, 0.217, 0.41, true)
    box(shoe, '#464860', 0, 0.049, 0.048, 0.276, 0.073, 0.422, true)
    box(shoe, steel, 0, 0.229, -0.008, 0.206, 0.052, 0.213)
    const shoulder = shape('ball', body, overalls, 0, 0, 0, 0.254, 0.27, 0.27)
    const sleeve = rod(body, overalls, [0, 0, 0], [0, 1, 0], 0.123)
    const elbow = shape('ball', body, overalls, 0, 0, 0, 0.229, 0.229, 0.229)
    const forearm = rod(body, overalls, [0, 0, 0], [0, 1, 0], 0.106)
    const hand = group(body)
    shape('ball', hand, boss ? skin : '#f6d2a2', 0, 0, 0, 0.218, 0.233, 0.21)
    box(hand, boss && side > 0 ? ink : steel, 0, -0.075, -0.065, 0.205, 0.102, 0.174, true)
    if (boss && side > 0) box(hand, white, 0, -0.061, 0.026, 0.102, 0.076, 0.046, true)
    if (!s.mobile) shape('ball', hand, boss ? skin : '#f6d2a2', -side * 0.082, 0.04, 0.04, 0.088, 0.11, 0.095)
    return { side, thigh, shin, knee, shoe, shoulder, sleeve, elbow, forearm, hand }
  })
  const left = limbs[0].hand,
    right = limbs[1].hand
  const tool = group(right)
  const book = group(left),
    lid = group(book, -0.206, 0, 0),
    calculator = group(body)
  if (boss) {
    box(book, '#683f25', 0, 0, 0, 0.45, 0.57, 0.06, true)
    box(book, white, 0, 0.013, -0.036, 0.39, 0.49, 0.009)
    box(book, steel, 0, 0.26, 0.035, 0.222, 0.083, 0.04, true)
    box(lid, '#ad6730', 0.211, 0, 0, 0.421, 0.525, 0.025)
    box(calculator, ink, 0, 0, 0, 0.23, 0.314, 0.09, true)
    box(calculator, '#7be4bf', 0, 0.089, 0.05, 0.182, 0.068, 0.012)
    for (let i = 0; i < 9; i++)
      box(
        calculator,
        i === 8 ? gold : white,
        ((i % 3) - 1) * 0.06,
        0.01 - Math.floor(i / 3) * 0.057,
        0.05,
        0.039,
        0.032,
        0.013,
      )
    rod(tool, gold, [-0.105, -0.105, 0.044], [0.142, 0.188, -0.052], 0.021)
  } else if (job === 'mechanic') {
    rod(tool, steel, [0, -0.15, 0], [0, 0.31, 0], 0.05)
    shape('ring', tool, steel, 0, 0.34, 0, 0.213, 0.213, 0.25, 'metal')
    box(tool, navy, 0, 0.438, 0, 0.089, 0.053, 0.042)
  } else if (job === 'welder') {
    box(tool, navy, 0, 0.062, 0, 0.11, 0.164, 0.265, true)
    rod(tool, steel, [0, 0.12, 0.056], [0, 0.12, 0.33], 0.041)
  } else {
    box(tool, ink, 0, 0.063, 0, 0.155, 0.26, 0.105, true)
    rod(tool, ink, [0, 0.16, 0], [0, 0.35, 0], 0.02)
    box(tool, gold, 0, 0.107, 0.058, 0.107, 0.073, 0.01)
  }
  let now = 0,
    clicked = -10,
    action = 0
  s.target(head, 0.53, acknowledge)
  s.target(group(body, 0, 1, 0), 0.56, acknowledge)
  function acknowledge() {
    clicked = now
    action = boss ? (action % 3) + 1 : 1
  }
  function pose(t: number, elapsed: number, p: Pose) {
    now = elapsed
    const phase = (t / s.duration) * tau
    const idle = 1 - (p.freeze ?? 0)
    const breathe = Math.sin(phase * (4 + index) + index) * idle
    const sway = Math.sin(phase * (2 + index) + index * 3) * idle
    const age = elapsed - clicked
    const active = beat(age, 0, 0.23, 1.04, 1.36)
    const watch = action === 3 ? active : 0
    const step = p.step ?? 0,
      bend = p.bend ?? 0
    const walking = Math.min(1, Math.abs(Math.sin((step * pi) / 2)) * 2)
    const bob = 0.046 * walking * Math.sin(step * pi) ** 2
    const drop = 0.425 * bend - bob - (p.jump ?? 0)
    person.position.set(p.x, 0, p.z)
    // Turn the shoulders as well as the head when answering a visitor.
    const facingVisitor = 0.31 - p.yaw
    person.rotation.y = p.yaw + facingVisitor * active * 0.82
    body.rotation.x = 0.53 * bend
    body.rotation.z = (p.lean ?? 0) + 0.043 * sway
    body.position.set(
      0.028 * sway,
      1 - Math.cos(body.rotation.x) - drop + 0.019 * breathe,
      -Math.sin(body.rotation.x) * 0.8,
    )
    body.updateMatrix()
    const basis = body.matrix.elements
    const glance = s.cursor.hover ? beat((t + index * 1.76) % s.duration, 1, 1.36, 1.87, 2.36) * idle : 0
    const facing = mix(p.look ?? 0, Math.max(-1.27, Math.min(1.27, facingVisitor + s.cursor.x * 0.46)), glance)
    head.rotation.y =
      mix(facing, facingVisitor * 0.18, active) +
      0.055 * sway +
      (0.24 * (p.shake ?? 0) * Math.sin(phase * 18) + watch * 0.28 * Math.sin(age * 15))
    head.rotation.x =
      mix((p.nod ?? 0) + 0.038 * breathe, -0.17 - s.cursor.y * 0.18 * glance, Math.max(active, glance)) +
      watch * 0.68
    head.rotation.z = watch * -0.1 + (p.shrug ?? 0) * 0.23
    hat.rotation.z = 0.13 * (p.tap ?? 0)
    const blink = beat((t + index * 0.55) % s.duration, 2, 2.07, 2.11, 2.2)
    for (const eye of eyes) eye.scale.y = 0.078 - 0.069 * blink
    const gesture: Point =
      action === 1
        ? [0.61 + 0.179 * Math.sin(age * 17), 1.77 + 0.055 * Math.cos(age * 17), 0.33]
        : action === 2
          ? [-0.537, 1.366, 0.385]
          : [0.018, 1.264, 0.533]
    for (const limb of limbs) {
      const { side, shoe, knee, shoulder, elbow, hand } = limb
      const swing = side * Math.sin(step * pi)
      const foot: Point = [
        side * 0.181,
        0.153 + Math.max(0, side * Math.sin(step * pi)) * 0.129 + (p.jump ?? 0),
        side * 0.037 + 0.27 * swing,
      ]
      const hip: Point = [side * 0.164, 0.79 - drop, 0]
      const mid = between(hip, foot, 0.5)
      mid[2] += 0.068 + 0.29 * bend + 0.066 * Math.abs(swing)
      knee.position.set(...mid)
      shoe.position.set(foot[0], foot[1] - 0.153, foot[2])
      join(limb.thigh, hip, mid)
      join(limb.shin, mid, foot)
      const lift = p.shrug ?? 0
      const a: Point = [side * 0.323, 1.216 + lift * 0.117, 0]
      const rest: Point = [side * (0.435 + 0.027 * breathe), 0.764 + 0.061 * sway, 0.21 - 0.214 * swing]
      const request = side < 0 ? (p.left ?? rest) : between(p.right ?? rest, gesture, active)
      const end = between(request, [side * 0.689, 1.452, 0.291], lift * (1 - active))
      // Solve the minimum hand height in the leaning torso's local frame.
      const floor = (0.155 - basis[13] - basis[1] * end[0] - basis[9] * end[2]) / basis[5]
      end[1] = Math.max(end[1], floor)
      const joint = between(a, end, 0.5)
      joint[0] += side * (0.14 + 0.06 * lift)
      joint[1] -= 0.163
      joint[2] -= 0.098
      shoulder.position.set(...a)
      elbow.position.set(...joint)
      hand.position.set(...end)
      join(limb.sleeve, a, joint)
      join(limb.forearm, joint, end)
    }
    tool.scale.setScalar((p.tool ?? 1) * (1 - active))
    tool.rotation.z = p.twist ?? 0
    book.rotation.set(-0.52 + 0.44 * (p.close ?? 0), 0.18, -0.08)
    lid.rotation.y = pi * (1 - (p.close ?? 0))
    lid.scale.x = 0.026 + 0.974 * (p.close ?? 0)
    calculator.position.set(...between([0.249, 0.736, 0.273], [-0.075, 1.176, 0.598], p.calculator ?? 0))
    calculator.rotation.x = -0.49 * (p.calculator ?? 0)
  }
  return { pose, left, right, hat, head, person }
}

export function supervisor(s: Studio) {
  const model = worker(s, 'supervisor', 0)
  function inspect(t: number, elapsed: number, p: Partial<Pose>) {
    const cycle = (t / s.duration) * tau
    model.pose(t, elapsed, {
      x: 3.49,
      z: 1.76,
      yaw: -0.51,
      nod: 0.46 + 0.08 * Math.sin(cycle * 6),
      look: -0.21,
      left: clipboard,
      right: [0.006 + 0.062 * Math.cos(cycle * 17), 1.197 + 0.037 * Math.sin(cycle * 34), 0.598],
      ...p,
    })
  }
  return { ...model, inspect }
}
