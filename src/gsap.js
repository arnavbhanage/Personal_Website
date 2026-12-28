import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { SplitText } from 'gsap/SplitText'
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { Flip } from 'gsap/Flip'

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin, SplitText, MorphSVGPlugin, ScrambleTextPlugin, Flip)

export { gsap, useGSAP, ScrollTrigger, SplitText, Flip }
export const motionAllowed = '(prefers-reduced-motion: no-preference)'

// Both the grid and the expanded card use the same text and timing.
export function decodeTitle(element) {
  return {
    duration: 1.24,
    ease: 'none',
    scrambleText: {
      text: element.dataset.title,
      chars: '01#%@$+?*',
      revealDelay: .12,
      speed: .8,
    },
  }
}
