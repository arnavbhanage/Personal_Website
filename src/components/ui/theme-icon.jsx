import { useRef } from 'react'
import { gsap, useGSAP, motionAllowed } from '../../gsap'

const sun = 'M12 8A4 4 0 1 1 12 16A4 4 0 1 1 12 8Z'
const moon = 'M20.99 12.8A9 9 0 1 1 11.2 3.01A7 7 0 0 0 20.99 12.8Z'

export function ThemeIcon({ dark }) {
  const icon = useRef(null)
  const transition = useRef(null)
  useGSAP(() => {
    const timeline = gsap.timeline({ paused: true })
      .to('.rays', { opacity: 0, duration: .15 }, 0)
      .to('.disc', { morphSVG: moon, duration: .42, ease: 'power2.inOut' }, 0)
    transition.current = timeline
    const motion = matchMedia(motionAllowed)
    const settle = () => timeline.pause().progress(document.documentElement.dataset.theme === 'dark' ? 1 : 0)
    settle()
    motion.addEventListener('change', settle)
    return () => motion.removeEventListener('change', settle)
  }, { scope: icon })

  useGSAP(() => {
    const timeline = transition.current
    if (!matchMedia(motionAllowed).matches) timeline.pause().progress(dark ? 1 : 0)
    else if (dark) timeline.play()
    else timeline.reverse()
  }, { dependencies: [dark] })

  return (
    <svg ref={icon} width="19" height="19" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path className="disc" d={sun} />
      <path className="rays" d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
    </svg>
  )
}
