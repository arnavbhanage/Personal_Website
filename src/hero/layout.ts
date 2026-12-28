// Inter 720, SIL OFL (see public/inter-license.txt). Contours are in 1/1000
// cap heights. Each glyph has a whole outline and two complementary cuts.
import outlines from './outlines.json'

type Glyph = keyof typeof outlines
export type Layout = NonNullable<ReturnType<typeof layoutName>>

export function layoutName(name: string) {
  const lines = name.toUpperCase().trim().split(/\s+/)
  if (!lines.every((word) => /^[A-Z0-9-]+$/.test(word))) return null
  const height = 1 + (lines.length - 1) * 1.18
  let width = 0
  const letters = lines.flatMap((word, row) => {
    let x = 0
    return [...word].map((c) => {
      const glyph = c as Glyph
      const shapes = outlines[glyph]
      const right = Math.max(...shapes[0][0][0].filter((_, i) => i % 2 === 0)) / 1000
      const letter = { x, y: height / 2 - 1 - row * 1.18, row, glyph, shapes }
      x += right
      width = Math.max(width, x)
      x += 0.105
      return letter
    })
  })
  for (const letter of letters) letter.x -= width / 2
  return { width, height, letters, lines }
}
