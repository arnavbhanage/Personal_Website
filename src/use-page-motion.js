import { gsap, useGSAP, motionAllowed, decodeTitle, ScrollTrigger } from './gsap'

function sectionSequences(root, compact) {
  // Headings lead and rows follow when they actually enter the viewport.
  // A long section can span several screens on a phone.
  const threshold = innerHeight * 0.85
  const reveal = (elements, offset = 18) => {
    const below = [...elements].filter((el) => el.getBoundingClientRect().top >= threshold)
    if (!below.length) return
    gsap.set(below, { opacity: 0.16, y: compact ? offset * 0.55 : offset })
    ScrollTrigger.batch(below, {
      start: 'top 96%',
      once: true,
      interval: 0.055,
      batchMax: 4,
      onEnter: (batch) =>
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: compact ? 0.42 : 0.62,
          stagger: 0.058,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }),
    })
  }

  reveal(root.querySelectorAll('.drafts section > h2'), 23)
  reveal(root.querySelectorAll('.drafts section > [data-reveal], .tilt'))
  const steps = root.querySelectorAll('.diagnostics li')
  if (steps.length && steps[0].getBoundingClientRect().top > threshold) {
    const flow = gsap.timeline({
      scrollTrigger: { trigger: steps[0], start: 'top 88%', once: true },
      defaults: { ease: 'power2.out' },
    })
    steps.forEach((step, i) => {
      flow.from(step.querySelector('svg'), { opacity: 0, scale: 0.68, duration: 0.4 }, i * 0.25)
      if (i < steps.length - 1)
        flow.fromTo(step, { '--trace': 0 }, { '--trace': 1, duration: 0.38 }, i * 0.25 + 0.08)
    })
  }
  const badges = root.querySelectorAll('.project-aura')
  if (matchMedia('(hover:none)').matches) {
    badges.forEach((badge) =>
      ScrollTrigger.create({
        trigger: badge,
        start: 'top 78%',
        once: true,
        onEnter: () => badge.setAttribute('data-intro', ''),
      }),
    )
  }

  const title = root.querySelector('.project-grid .encrypted')
  if (title)
    gsap.to(title, {
      ...decodeTitle(title),
      scrollTrigger: {
        trigger: title,
        start: 'top 98%',
        end: 'bottom top',
        toggleActions: 'restart complete restart complete',
      },
    })
  return () => {
    if (title) title.textContent = title.dataset.title
    badges.forEach((badge) => badge.removeAttribute('data-intro'))
  }
}

export function usePageMotion(root) {
  useGSAP(
    () => {
      const media = gsap.matchMedia()
      media.add(motionAllowed, (context) => {
        let disposed = false
        const frame = requestAnimationFrame(async () => {
          await document.fonts.ready
          if (disposed) return
          context.add(() => sectionSequences(root.current, matchMedia('(max-width:720px)').matches))
        })
        return () => {
          disposed = true
          cancelAnimationFrame(frame)
        }
      })
      return () => media.revert()
    },
    { scope: root },
  )
}
