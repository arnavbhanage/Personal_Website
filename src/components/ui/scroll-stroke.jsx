import { useRef } from 'react'
import { gsap, useGSAP, motionAllowed } from '../../gsap'

export function ScrollStroke() {
  const svg = useRef(null)
  const stroke = useRef(null)

  useGSAP(() => {
    const canvas = svg.current
    const path = stroke.current
    let firstLoop
    let trigger
    let frame
    let size

    function layout() {
      const { width, height } = canvas.getBoundingClientRect()
      const hero = canvas.parentElement.querySelector('#home').offsetHeight
      const nextSize = [width, height, hero].join(':')
      if (nextSize === size) return
      size = nextSize
      const compact = width < 720
      // Keep the curls round on wide screens and move them above the name on phones.
      const unit = Math.min(width * (compact ? .91 : .56), hero * .94) / 600
      const left = width - 540 * unit
      const top = compact ? 40 : hero * .49 - 210 * unit
      const point = (x, y) => [left + x * unit, top + y * unit].join(' ')
      const curve = (a, b, c, d, e, f) => ' C' + point(a, b) + ' ' + point(c, d) + ' ' + point(e, f)
      let d = 'M' + point(188, 280)
        + curve(70, 213, 44, 351, 181, 315)
        + curve(324, 278, 253, 66, 159, 136)
        + curve(91, 187, 219, 244, 239, 121)
        + curve(258, 6, 97, 3, 90, 112)
        + curve(85, 189, 179, 122, 115, 90)
        + curve(49, 56, -8, 172, 51, 218)
        + curve(121, 272, 194, 169, 117, 158)
        + curve(14, 144, -28, 287, 105, 249)
        + curve(249, 208, 290, 160, 431, 223)
        + curve(617, 306, 470, 410, 398, 279)
        + curve(335, 164, 516, 41, 533, 127)
        + curve(554, 235, 302, 188, 319, 78)
        + curve(333, -12, 460, 62, 362, 176)
        + curve(245, 312, 362, 362, 208, 400)
        + curve(89, 429, 105, 315, 223, 347)
        + curve(371, 388, 468, 221, 477, 374)
      path.setAttribute('d', d)
      firstLoop = path.getTotalLength()

      // Continue the same stroke across the full page. Scale the number of
      // bends to the content height so adding projects doesn't stretch it.
      const start = top + 374 * unit
      const rows = Math.max(1, Math.round((height - start) / (hero * .78)))
      const step = (height - start) / rows
      const inset = Math.min(width * .34, step * .72)
      let tangent = [left + 486 * unit, start + 153 * unit]
      for (let i = 0; i < rows; i++) {
        const y = start + i * step
        const p = (x, t) => (width - inset * x) + ' ' + (y + step * t)
        // Match tangents across joins so the line never kinks.
        const bend = i % 2 ? .52 : .78
        d += ' C' + tangent.join(' ') + ' ' + p(bend + .18, .16) + ' ' + p(bend, .49)
        d += ' S' + p(bend + .71, .57) + ' ' + p(bend + .34, .42)
        d += ' S' + p(.06, .75) + ' ' + p(.22, 1)
        tangent = [width - inset * .38, y + step * 1.25]
      }
      path.setAttribute('d', d)
      if (trigger) {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => trigger?.refresh())
      }
    }

    layout()
    const media = gsap.matchMedia()
    media.add(motionAllowed, () => {
      // Keep the signature loop visible at the top and draw the remaining
      // stroke at the same pace as the document, including after resize.
      const tween = gsap.fromTo(path, { drawSVG: () => '0 ' + firstLoop }, {
        drawSVG: '100%',
        ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: true, invalidateOnRefresh: true },
      })
      trigger = tween.scrollTrigger
      return () => { trigger = null }
    })
    const observer = new ResizeObserver(layout)
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      media.revert()
    }
  }, { scope: svg })

  return (
    <svg ref={svg} aria-hidden="true" className="scroll-stroke" fill="none">
      <path ref={stroke} stroke="currentColor" strokeLinecap="round" />
    </svg>
  )
}
