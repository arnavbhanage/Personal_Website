import type { RefObject } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import type { operation } from './operation'

type Pointer = ReturnType<typeof operation>['pointer']

export function useInspection(
  pointer: Pointer,
  target: RefObject<HTMLButtonElement | null>,
  invalidate: () => void,
  settled: boolean,
  reduced: boolean,
) {
  useGSAP(
    () => {
      const aircraft = target.current
      if (!aircraft || !settled) return
      const abort = new AbortController()
      const options = { signal: abort.signal }
      const ease = { duration: 0.62, ease: 'power3.out', onUpdate: invalidate }
      const moveX = gsap.quickTo(pointer, 'x', ease)
      const moveY = gsap.quickTo(pointer, 'y', ease)
      const turn = gsap.quickTo(pointer, 'turn', { ...ease, duration: 0.32 })
      const bank = gsap.quickTo(pointer, 'bank', { ...ease, duration: 0.32 })
      const lift = gsap
        .timeline({ paused: true, onUpdate: invalidate })
        .to(pointer, { lift: 1, duration: 0.28, ease: 'sine.out' }, 0)
        .to(pointer, { lift: 0, duration: 0.62, ease: 'sine.inOut' }, 0.52)
        .to(pointer, { spin: 8 * Math.PI, duration: 1.14, ease: 'sine.inOut' }, 0)
      const orbit = gsap.to(pointer, {
        paused: true,
        turn: Math.PI * 2,
        onUpdate: invalidate,
        duration: 1.4,
        ease: 'power2.inOut',
      })
      let drag: { id: number; x: number; y: number; yaw: number; pitch: number } | null = null
      let dragged = false
      const setPose = (yaw: number, pitch: number) => {
        orbit.pause()
        pitch = gsap.utils.clamp(-0.75, 0.9, pitch)
        if (reduced) {
          pointer.turn = yaw
          pointer.bank = pitch
          invalidate()
        } else {
          turn(yaw)
          bank(pitch)
        }
      }
      aircraft.addEventListener(
        'pointerdown',
        (e) => {
          if (e.button || !e.isPrimary) return
          orbit.pause()
          aircraft.setPointerCapture(e.pointerId)
          dragged = false
          drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: pointer.turn, pitch: pointer.bank }
        },
        options,
      )
      aircraft.addEventListener(
        'lostpointercapture',
        () => {
          drag = null
        },
        options,
      )
      aircraft.addEventListener(
        'pointermove',
        (e) => {
          if (!drag || drag.id !== e.pointerId) return
          const dx = e.clientX - drag.x,
            dy = e.clientY - drag.y
          if (Math.abs(dx) + Math.abs(dy) > 4) dragged = true
          if (dragged) setPose(drag.yaw + (dx * 6) / aircraft.clientWidth, drag.pitch + dy * 0.008)
        },
        options,
      )
      aircraft.addEventListener(
        'keydown',
        (e) => {
          const step = Math.PI / 8
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault()
            setPose(pointer.turn + (e.key === 'ArrowRight' ? step : -step), pointer.bank)
          }
          if (e.key === 'Home') {
            e.preventDefault()
            setPose(0, 0)
          }
        },
        options,
      )
      aircraft.addEventListener(
        'click',
        (e) => {
          if (e.detail && dragged) return
          if (reduced) return setPose(pointer.turn + Math.PI / 4, 0)
          turn.tween.pause()
          bank(0)
          orbit.vars.turn = (Math.floor(pointer.turn / (2 * Math.PI)) + 1) * 2 * Math.PI
          if (orbit.vars.turn - pointer.turn < Math.PI * 0.75) orbit.vars.turn += 2 * Math.PI
          orbit.invalidate().restart()
          lift.restart()
        },
        options,
      )
      if (!reduced) {
        const home = aircraft.closest('section')!
        home.addEventListener(
          'pointermove',
          (e) => {
            if (drag || e.pointerType !== 'mouse') return
            moveX((2 * e.clientX) / innerWidth - 1)
            moveY((2 * e.clientY) / innerHeight - 1)
          },
          options,
        )
        home.addEventListener(
          'pointerleave',
          () => {
            moveX(0)
            moveY(0)
          },
          options,
        )
        const scroll = () => {
          const progress = Math.min(1, Math.max(0, scrollY / home.offsetHeight))
          const next = progress * progress
          if (pointer.liftOff === next) return
          pointer.liftOff = next
          invalidate()
        }
        scroll()
        window.addEventListener('scroll', scroll, { ...options, passive: true })
      }
      return () => {
        abort.abort()
        Object.assign(pointer, { x: 0, y: 0, bank: 0, turn: 0, lift: 0, spin: 0, liftOff: 0 })
        invalidate()
      }
    },
    { dependencies: [pointer, settled, reduced, target, invalidate], revertOnUpdate: true },
  )
}
