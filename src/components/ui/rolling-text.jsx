import { useEffect, useRef } from 'react'
import './rolling-text.css'

export function RollingText({ text }) {
  const heading = useRef(null)

  useEffect(() => {
    const element = heading.current
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const letters = [...element.querySelectorAll('[data-letter]')]
    let animations = []

    function roll(direction) {
      animations.forEach(animation => animation.cancel())
      if (motion.matches) return
      animations = letters.map(letter => {
        const frames = [{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }]
        return letter.animate(direction === 'up' ? frames : frames.reverse(), {
          delay: Number(letter.dataset.delay),
          duration: 680,
          easing: 'cubic-bezier(.65, 0, .2, 1)',
        })
      })
    }

    // Trigger a complete roll even when scrolling stops halfway through the hero.
    let pastStart = window.scrollY > 24
    if (!pastStart) roll('up')
    function onScroll() {
      if (!pastStart && window.scrollY > 24) {
        pastStart = true
        roll('up')
      } else if (pastStart && window.scrollY < 12) {
        pastStart = false
        roll('down')
      }
    }

    const stop = () => animations.forEach(animation => animation.cancel())
    motion.addEventListener('change', stop)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      stop()
      motion.removeEventListener('change', stop)
      window.removeEventListener('scroll', onScroll)
    }
  }, [text])

  return (
    <h1 ref={heading} aria-label={text}>
      {text.split(' ').map((word, row) => (
        <span className="roll-line" key={row} aria-hidden="true">
          {[...word].map((letter, i) => (
            <span key={i} data-letter={letter}
              data-delay={row * 85 + Math.abs(i - (word.length - 1) / 2) * 54}>
              {letter}
            </span>
          ))}
        </span>
      ))}
    </h1>
  )
}
