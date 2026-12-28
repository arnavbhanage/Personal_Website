import { gsap, useGSAP, motionAllowed, decodeTitle } from './gsap'

function sectionSequences(root, compact) {
  root.querySelectorAll('.drafts section').forEach(section => {
    if (section.getBoundingClientRect().top < innerHeight * .8) return

    // The outer tile enters with the section. Its child retains the CSS
    // perspective tilt, so no two effects write the same transform.
    const items = section.querySelectorAll(':scope > h3, :scope > p, :scope > [data-reveal], .tilt')
    const timeline = gsap.timeline({
      defaults: { ease: 'power2.out', clearProps: 'transform,opacity' },
      scrollTrigger: { trigger: section, start: 'top 92%', once: true },
    })
    timeline.from(section.querySelector('h2'), {
      y: compact ? 10 : 20, opacity: .12, duration: compact ? .35 : .54,
    }).from(items, {
      y: compact ? 8 : 16, opacity: .15, duration: compact ? .32 : .5,
      stagger: compact ? .04 : .075,
    }, .1)
  })

  const title = root.querySelector('.project-grid .encrypted')
  if (!title) return
  gsap.to(title, {
    ...decodeTitle(title),
    scrollTrigger: { trigger: title, start: 'top 98%', end: 'bottom top', toggleActions: 'restart complete restart complete' },
  })
  // ScrambleText writes the DOM directly. Restore the label even if the
  // user enables reduced motion midway through a reveal.
  return () => { title.textContent = title.dataset.title }
}

export function usePageMotion(root) {
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add(motionAllowed, context => {
      // Changing motion preferences can also trigger a font reload. Wait
      // inside this media context so late work cannot revive an old scene.
      let disposed = false
      const frame = requestAnimationFrame(async () => {
        await document.fonts.ready
        if (disposed) return
        context.add(() => {
          const compact = matchMedia('(max-width: 720px)').matches
          return sectionSequences(root.current, compact)
        })
      })
      return () => {
        disposed = true
        cancelAnimationFrame(frame)
      }
    })
    return () => media.revert()
  }, { scope: root })
}
