import { useRef } from 'react'
import { gsap, useGSAP, motionAllowed } from '../../gsap'

export function ScrollStroke() {
  const svg = useRef(null)
  const stroke = useRef(null)

  useGSAP(
    () => {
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
        // The flight path wraps the inspection pose, then continues down the page.
        const aircraft = canvas.parentElement.querySelector('.inspection')
        const view = canvas.getBoundingClientRect()
        const box = aircraft?.getBoundingClientRect()
        const unit = (box?.width || width * 0.45) / 600
        const x0 = box ? box.left - view.left : width * 0.5
        const y0 = box ? box.top - view.top + box.height / 2 : hero * 0.49
        const point = (x, y) => [x0 + x * unit, y0 + y * unit].join(' ')
        const curve = (a, b, c, d, e, f) => ' C' + point(a, b) + ' ' + point(c, d) + ' ' + point(e, f)
        let d =
          'M' +
          point(760, -193) +
          curve(582, -254, -75, -18, -21, 103) +
          curve(30, 218, 627, 44, 641, -102) +
          curve(654, -229, 369, -162, 430, 47) +
          curve(460, 154, 594, 137, 555, 283)
        path.setAttribute('d', d)
        firstLoop = path.getTotalLength()

        const start = y0 + 283 * unit
        const rows = Math.max(1, Math.round((height - start) / (hero * 0.78)))
        const step = (height - start) / rows
        const inset = Math.min(width * 0.34, step * 0.72)
        let tangent = [x0 + 516 * unit, start + 146 * unit]
        for (let i = 0; i < rows; i++) {
          const y = start + i * step
          const p = (x, t) => width - inset * x + ' ' + (y + step * t)
          // Match tangents across joins so the line never kinks.
          const bend = i % 2 ? 0.52 : 0.78
          d += ' C' + tangent.join(' ') + ' ' + p(bend + 0.18, 0.16) + ' ' + p(bend, 0.49)
          d += ' S' + p(bend + 0.71, 0.57) + ' ' + p(bend + 0.34, 0.42)
          d += ' S' + p(0.06, 0.75) + ' ' + p(0.22, 1)
          tangent = [width - inset * 0.38, y + step * 1.25]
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
        const tween = gsap.fromTo(
          path,
          { drawSVG: () => '0 ' + firstLoop },
          {
            drawSVG: '100%',
            ease: 'none',
            scrollTrigger: { start: 0, end: 'max', scrub: true, invalidateOnRefresh: true },
          },
        )
        trigger = tween.scrollTrigger
        return () => {
          trigger = null
        }
      })
      const observer = new ResizeObserver(layout)
      observer.observe(canvas)
      return () => {
        observer.disconnect()
        cancelAnimationFrame(frame)
        media.revert()
      }
    },
    { scope: svg },
  )

  return (
    <svg ref={svg} aria-hidden="true" className="scroll-stroke" fill="none">
      <path ref={stroke} stroke="currentColor" strokeLinecap="round" />
    </svg>
  )
}
