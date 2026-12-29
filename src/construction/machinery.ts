import { type Studio, type Part, type Point, navy, white, ink, gold, steel, join, pi } from './studio'

export function platform(s: Studio, trim: string, deck: string) {
  const { root, box, shape, shade } = s
  shade(root, 0, -0.74, 0.02, 14.5, 8.7)
  shade(root, 0, -0.715, 0.05, 12.4, 7.8)
  box(root, ink, 0, -0.395, 0, 10.21, 0.52, 5.35, true, true)
  box(root, trim, 0, -0.283, 0, 10.36, 0.193, 5.46, true)
  box(root, navy, 0, -0.207, 0, 10.42, 0.185, 5.49, true, true)
  box(root, deck, 0, -0.085, 0, 10.36, 0.17, 5.45, true)
  for (const x of [-4.04, -2, 0, 2, 4.04]) {
    box(root, '#657589', x, 0.001, 0, 0.015, 0.004, 5.22)
    if (!s.mobile) for (const z of [-2.43, 2.43]) shape('hex', root, steel, x, 0.01, z, 0.11, 0.028, 0.11, 'metal')
  }
  box(root, '#657589', 0, 0.002, 1.21, 10.02, 0.004, 0.015)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      box(root, side === 1 ? trim : white, side * (2.58 + i * 0.36), 0.008, 2.5, 0.177, 0.01, 0.22).rotation.y =
        -0.42
    }
    for (let i = 0; i < 4; i++)
      shape('box', root, trim, side * (1.27 + i * 0.264), -0.464, 2.666, 0.177, 0.058, 0.04, 'lit')
    box(root, steel, side * 3.53, -0.419, 2.658, 0.82, 0.163, 0.065, true, true)
  }
}

export function scaffold(s: Studio, x: number, z: number, w: number, h: number) {
  const { root, group, rod, box, shade } = s
  const stand = group(root, x, 0, z)
  shade(root, x, 0, z, w * 1.65, 1.5)
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const u = (side * w) / 2,
        v = end * 0.318
      rod(stand, steel, [u, 0, v], [u, h, v], 0.042)
      box(stand, navy, u, 0.059, v, 0.175, 0.114, 0.176)
      box(stand, gold, u, h, v, 0.103, 0.16, 0.109)
    }
    rod(stand, steel, [-w / 2, 0.15, 0.32 * side], [w / 2, h * 0.66, 0.32 * side], 0.026)
    rod(stand, steel, [w / 2, 0.15, 0.32 * side], [-w / 2, h * 0.66, 0.32 * side], 0.026)
    rod(stand, steel, [-w / 2, h, 0.32 * side], [w / 2, h, 0.32 * side], 0.043)
  }
  box(stand, gold, 0, h * 0.69, 0, w + 0.2, 0.122, 0.8, true)
  return stand
}

export function crane(s: Studio, paint: string) {
  const { root, group, rod, box, shape, shade } = s
  const tower = group(root, 4.03, 0, -1.69)
  shade(tower, 0, 0, 0, 2.6, 2.3)
  box(tower, navy, 0, 0.164, 0, 1.381, 0.333, 1.17, true)
  box(tower, paint, 0, 0.376, 0, 1.13, 0.17, 0.873, true)
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) box(tower, paint, 0.34 * side, 2.24, end * 0.257, 0.118, 3.7, 0.115)
    for (let j = 0; j < 5; j++) {
      const dx = j % 2 ? 0.34 : -0.34
      rod(tower, paint, [dx, 0.42 + j * 0.72, 0.25 * side], [-dx, 1.14 + j * 0.72, 0.25 * side], 0.052)
      rod(tower, steel, [0.34 * side, 0.42 + j * 0.72, 0.25], [0.34 * side, 1.14 + j * 0.72, -0.25], 0.041)
    }
  }
  shape('drum', tower, ink, 0, 3.986, 0, 1.04, 0.283, 1.04)
  box(tower, paint, -0.585, 3.648, 0.053, 0.883, 0.904, 0.914, true)
  box(tower, '#173351', -0.611, 3.69, 0.107, 0.883, 0.577, 0.908, true, true)
  box(tower, '#6dd3ee', -0.605, 3.78, 0.569, 0.706, 0.083, 0.022)
  const weight = group(tower)
  box(weight, ink, 0.801, 4.287, 0, 0.742, 0.898, 0.92, true)
  for (const y of [4.133, 4.392]) box(weight, steel, 0.804, y, 0.449, 0.614, 0.071, 0.046)
  const boom = group(tower, 0, 4.326, 0)
  for (const side of [-1, 1]) {
    box(boom, paint, -1.993, 0.244 * side, 0, 5.95, 0.136, 0.535, true)
    for (let i = 0; i < 9; i++) {
      const u = -4.87 + i * 0.551,
        v = i % 2 ? 0.231 : -0.231
      rod(boom, paint, [u, v, side * 0.194], [u + 0.551, -v, side * 0.194], 0.052)
    }
  }
  rod(boom, navy, [0, 0.247, 0], [0, 0.967, 0], 0.074)
  rod(boom, steel, [0, 0.955, 0], [-4.6, 0.258, 0], 0.023)
  rod(boom, steel, [0, 0.955, 0], [0.989, 0.258, 0], 0.023)
  shape('ball', boom, '#ff512a', 0, 0.981, 0, 0.18, 0.17, 0.18, 'lit')
  const trolley = group(root),
    hook = group(root)
  box(trolley, navy, 0, 0, 0, 0.558, 0.228, 0.799, true)
  for (const sign of [-1, 1])
    shape('drum', trolley, steel, 0.185 * sign, 0.051, 0.388, 0.164, 0.064, 0.164, 'metal').rotation.x = pi / 2
  const lines = [-1, 1].map(() => rod(root, ink, [0, 0, 0], [0, 1, 0], 0.022))
  box(hook, paint, 0, 0.073, 0, 0.448, 0.293, 0.332, true, true)
  for (let i = -1; i <= 1; i++) box(hook, ink, i * 0.129, 0.062, 0.168, 0.063, 0.241, 0.012).rotation.z = -0.4
  shape('ring', hook, steel, 0, -0.127, 0, 0.259, 0.259, 0.316, 'metal')
  function move(x: number, y: number, z: number) {
    const angle = Math.atan2(z + 1.69, 4.03 - x)
    boom.rotation.y = weight.rotation.y = angle
    trolley.position.set(x, 3.977, z)
    trolley.rotation.y = angle
    hook.position.set(x, y, z)
    lines.forEach((line, i) => {
      const dx = i ? 0.134 : -0.134
      join(line, [x + dx, 4, z], [x + dx, y + 0.165, z])
    })
  }
  return { move, hook }
}

export function conveyor(s: Studio, color: string) {
  const { root, group, box, shape, shade } = s
  const left = -2.49,
    z = 0.264
  const belt = group(root, left, 1.028, z)
  shade(root, 0, 0, z, 7, 2.31)
  const legs = [0.23, 4.63].map((x, i) => {
    const leg = group(root, left + x, 0, z)
    for (const side of [-1, 1]) {
      box(leg, navy, 0, 0.458, side * 0.399, 0.184, 0.91, 0.185, true)
      box(leg, color, 0, 0.523, side * 0.399, 0.204, 0.156, 0.21)
    }
    box(leg, steel, 0, 0.087, 0, 0.409, 0.164, 1.23, true, true)
    box(leg, ink, 0, 0.878, 0, 0.335, 0.14, 1.218)
    if (i) box(leg, gold, 0, 0.812, 0.62, 0.252, 0.122, 0.052)
    return leg
  })
  box(belt, ink, 2.45, 0, 0, 5, 0.253, 1.167, true)
  for (const side of [-1, 1]) {
    box(belt, color, 2.45, -0.025, side * 0.591, 5.07, 0.224, 0.091, true, true)
    for (let i = 0; i <= 6; i++) {
      shape('drum', belt, steel, i * 0.793 + 0.08, -0.023, side * 0.647, 0.144, 0.067, 0.144, 'metal').rotation.x =
        pi / 2
    }
  }
  const ribs = Array.from({ length: s.mobile ? 24 : 42 }, () =>
    box(belt, '#516079', 0, 0.128, 0, 0.071, 0.018, 1.116, true),
  )
  function move(travel: number, drop = 0, loose = drop) {
    legs[1].rotation.z = -1.47 * loose
    belt.rotation.z = -0.18 * drop
    // Run the return flight under the deck. No slat jumps between ends.
    ribs.forEach((r, i) => {
      const f = (travel + (i + 0.5) / ribs.length) % 1
      r.position.x = (1 - Math.abs(f * 2 - 1)) * 4.9
      r.position.y = 0.128 * Math.max(0, Math.min(1, f * 60, (0.5 - f) * 60))
    })
  }
  return { belt, move }
}

export function monitor(s: Studio, parent: Part, x: number, y: number, z: number, color: string, network = false) {
  const { group, box, rod, shape } = s
  const screen = group(parent, x, y, z)
  box(screen, navy, 0, 0, 0, 1.74, 1.142, 0.227, true, true)
  box(screen, '#071731', 0, 0, 0.112, 1.58, 0.956, 0.031, true)
  for (let i = 0; i < 3; i++)
    shape('box', screen, i ? steel : color, -0.636 + i * 0.121, 0.361, 0.138, 0.065, 0.037, 0.012, 'lit')
  if (network) {
    const nodes: Point[] = [
      [-0.61, -0.22, 0.15],
      [-0.31, 0.115, 0.15],
      [-0.12, -0.145, 0.15],
      [0.242, 0.226, 0.15],
      [0.559, -0.195, 0.15],
      [0.231, -0.264, 0.15],
    ]
    nodes.forEach((p, i) => {
      if (i) rod(screen, color, nodes[i - 1], p, 0.016)
      if (i > 2) rod(screen, '#3ba4bb', nodes[i - 3], p, 0.012)
      shape('ball', screen, i === 3 ? '#ff5631' : color, ...p, 0.121, 0.121, 0.066, 'lit')
    })
  } else {
    for (let i = 0; i < 6; i++) {
      const height = [0.18, 0.39, 0.282, 0.518, 0.409, 0.666][i]
      shape('box', screen, color, -0.57 + i * 0.222, height / 2 - 0.314, 0.134, 0.117, height, 0.031, 'lit')
    }
  }
  return screen
}
