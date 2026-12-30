import { ExtrudeGeometry, Group, Mesh, Path, Shape, Vector2, Vector3 } from 'three'
import type { Layout } from './layout'
import { typeFinish } from './finish'
import outlines from './outlines.json'

function points(ring: number[]) {
  const result = []
  for (let i = 0; i < ring.length; i += 2) result.push(new Vector2(ring[i] / 1000, ring[i + 1] / 1000))
  return result
}

function cast(polygons: number[][][], light: boolean) {
  const shapes = polygons.map(([outer, ...holes]) => {
    const shape = new Shape(points(outer))
    shape.holes.push(...holes.map((h) => new Path(points(h))))
    return shape
  })
  const depth = 0.12
  const geometry = new ExtrudeGeometry(shapes, {
    depth,
    bevelSegments: light ? 1 : 2,
    bevelSize: 0.005,
    bevelThickness: 0.007,
    curveSegments: 1,
  })
  geometry.translate(0, 0, -depth / 2)
  // Sling attaches to a real top edge, even on diagonals and open bowls.
  const ring = points(polygons[0][0])
  const high = Math.max(...ring.map((p) => p.y))
  const edge = ring.filter((p) => p.y > high - 0.012)
  const anchor = new Vector3(edge.reduce((sum, p) => sum + p.x, 0) / edge.length, high, 0)
  geometry.translate(-anchor.x, -anchor.y, 0)
  return { geometry, anchor }
}

export function castLetters(layout: Layout, light: boolean) {
  const all = new Group()
  const material = typeFinish()
  const cache = new Map<string, ReturnType<typeof cast>[]>()
  const letters = layout.letters.map(({ x, y, glyph, row }) => {
    if (!cache.has(glyph))
      cache.set(
        glyph,
        outlines[glyph].map((s) => cast(s, light)),
      )
    const [solid, ...parts] = cache.get(glyph)!.map(({ geometry, anchor }) => {
      const mesh = new Mesh(geometry, material)
      all.add(mesh)
      const target = new Vector3(x, y, 0).add(anchor)
      mesh.position.copy(target)
      return { mesh, target }
    })
    return { solid, parts, row }
  })
  function paint(dark: boolean) {
    material.uniforms.dark.value = Number(dark)
    if (dark) material.uniforms.ink.value.set(0.985, 0.99, 1)
    else material.uniforms.ink.value.set(0.012, 0.016, 0.031)
  }
  return { all, letters, paint, finish: material.uniforms }
}
