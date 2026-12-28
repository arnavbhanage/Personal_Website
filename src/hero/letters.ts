import {
  Color,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshPhongMaterial,
  Path,
  Shape,
  Vector2,
  Vector3,
} from 'three'
import type { Layout } from './layout'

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
  const depth = 0.174
  const geometry = new ExtrudeGeometry(shapes, {
    depth,
    bevelSegments: light ? 1 : 2,
    bevelSize: 0.009,
    bevelThickness: 0.012,
    curveSegments: 1,
  })
  geometry.translate(0, 0, -depth / 2)
  // A brushed-metal tonal gradient across the front and darker cut edges.
  const { position, normal } = geometry.attributes
  const rgb = new Float32Array(position.count * 3)
  const color = new Color()
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i)
    const n = normal.getZ(i)
    const v = n > 0.99 ? 0.54 + y * 0.46 : n > 0.01 ? 1.5 : 0.25
    color.setRGB(v, v, v).toArray(rgb, i * 3)
  }
  geometry.setAttribute('color', new Float32BufferAttribute(rgb, 3))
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
  const material = new MeshPhongMaterial({ shininess: 56, vertexColors: true })
  const cache = new Map<string, ReturnType<typeof cast>[]>()
  const letters = layout.letters.map(({ x, y, glyph, shapes, row }) => {
    if (!cache.has(glyph))
      cache.set(
        glyph,
        shapes.map((s) => cast(s, light)),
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
    material.color.set(dark ? '#fafcff' : '#424d63')
    material.specular.set(dark ? '#8291b0' : '#8896ba')
  }
  return { all, letters, paint }
}
