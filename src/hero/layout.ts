// Inter Medium (560), SIL OFL. The curves were sampled from the site's
// variable font in 1/1000 cap heights, with two cut pieces per glyph.
// The meshes are lazy loaded by Stage. Bounds alone reserve the right amount
// of space before WebGL starts or if the browser falls back to HTML.
import metrics from './metrics.json'

type Glyph = keyof typeof metrics
export type Layout = NonNullable<ReturnType<typeof layoutName>>

export function layoutName(name: string) {
  const lines = name.trim().split(/\s+/)
  if (!lines.every((word) => /^[A-Za-z0-9-]+$/.test(word))) return null

  let width = 0
  let top = -Infinity
  let bottom = Infinity
  const letters = lines.flatMap((word, row) => {
    let advance = 0
    let bearing = 0
    return [...word].map((c, index) => {
      const glyph = c as Glyph
      const [left, span, right, low, high] = metrics[glyph]
      // Retain the typeface's side bearings, with room for two bevels.
      const gap = Math.max(61, bearing + left - 68)
      const x = advance + (index ? gap / 1000 : 0)
      const y = -row * 1.24
      advance = x + span / 1000
      bearing = right
      width = Math.max(width, advance)
      top = Math.max(top, y + high / 1000)
      bottom = Math.min(bottom, y + low / 1000)
      return { x, y, row, glyph }
    })
  })
  for (const letter of letters) {
    letter.x -= width / 2
    letter.y -= (top + bottom) / 2
  }
  return { width, height: top - bottom, letters, lines }
}
