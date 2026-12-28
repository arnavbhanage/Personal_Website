import { useRef, useState } from 'react'
import { ArrowUpRight, Expand, X } from 'lucide-react'
import { gsap, useGSAP, Flip, motionAllowed, decodeTitle } from '../gsap'
import { ProjectCover } from './project-cover'
import './projects.css'

const projects = [
  {
    id: 'flowora',
    title: 'FLOWORA',
    summary: 'Cash flow forecasting, liquidity optimisation and financial simulations for individuals and businesses.',
    detail: [
      'An intelligent financial platform designed to integrate cash flow forecasting, liquidity optimisation and financial simulations across individuals and businesses.',
      'Explores AI-driven decision support and resilient payment infrastructure.',
    ],
  },
  {
    id: 'aml',
    title: 'AML — Anti-Money Laundering',
    summary: 'Machine learning for detecting suspicious transactions and unusual patterns of behaviour.',
    detail: [
      'A machine learning-based system designed to identify suspicious financial transactions and anomalous behavioural patterns.',
      'Aims to enhance transaction monitoring through risk scoring and explainable AI.',
    ],
  },
  {
    id: 'picky',
    title: 'PickyTalker',
    summary: 'LLM-generated replies ranked by how closely they match your writing style.',
    detail: [
      "An AI-powered personalised communication system that ranks LLM-generated responses based on a user's unique writing style.",
      'Uses LightGBM LambdaRank and behavioural feature engineering to deliver contextually relevant, personalised replies.',
    ],
    url: 'https://picky-talker.vercel.app/',
    image: '/projects/pickytalker.jpg',
  },
  {
    id: 'pqc',
    title: 'Post-Quantum Cryptography (PQC)',
    summary: 'A reusable, quantum-resistant security layer for FLOWORA and other financial applications.',
    detail: [
      'A modular, quantum-resistant security framework designed to protect financial transactions through post-quantum key establishment, digital signatures and authenticated encryption.',
      'Built as a reusable security layer that can be integrated into FLOWORA and other financial or transaction-processing applications.',
    ],
  },
]

function resetTilt(event) {
  const card = event.currentTarget.firstElementChild
  card.style.removeProperty('transform')
  card.style.removeProperty('--shine')
}

function tilt(event) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const card = event.currentTarget.firstElementChild
  const rect = event.currentTarget.getBoundingClientRect()
  const x = (event.clientX - rect.left) / rect.width
  const y = (event.clientY - rect.top) / rect.height
  card.style.transform = `rotateX(${(0.5-y)*13}deg) rotateY(${(x-.5)*15}deg) scale(1.018)`
  card.style.setProperty('--shine', `radial-gradient(circle at ${100*x}% ${100*y}%, #ffffff30, transparent 58%)`)
}

function ProjectDialog({ project, origin, onDismiss }) {
  const ref = useRef(null)

  const entrance = useRef(null)
  const { contextSafe } = useGSAP(() => {
    const dialog = ref.current
    dialog.showModal()
    const media = gsap.matchMedia()
    media.add(motionAllowed, () => {
      if (dialog.dataset.closing) return
      // Measure the stable tile wrapper, never the pointer-tilted surface.
      const card = Flip.fit(dialog, origin, { scale: true, getVars: true, simple: true })
      const title = dialog.querySelector('.encrypted')
      entrance.current = gsap.timeline()
        .from(dialog, { ...card, opacity: .45, duration: .39, ease: 'power3.out' })
        .from('.project-info', { y: 10, opacity: .25, duration: .26, ease: 'power2.out' }, .13)
        .from('.close-project', { scale: .75, opacity: 0, duration: .18 }, .19)
      if (title) entrance.current.to(title, decodeTitle(title), .14)
      return () => {
        if (title) title.textContent = title.dataset.title
        entrance.current = null
        if (dialog.dataset.closing) dialog.close()
      }
    }, dialog)
    return () => media.revert()
  }, { scope: ref })

  const close = contextSafe(() => {
    const dialog = ref.current
    if (dialog.dataset.closing) return
    dialog.dataset.closing = 'true'
    if (!entrance.current) return dialog.close()
    entrance.current.kill()
    // Fit again in case the viewport changed while the dialog was open.
    const card = Flip.fit(dialog, origin, { scale: true, getVars: true, simple: true })
    gsap.to(dialog, {
      ...card, duration: .22, opacity: .45, ease: 'power2.in',
      onComplete: () => dialog.close(),
    })
  })

  return (
    <dialog className="project-dialog" ref={ref} aria-labelledby="project-title"
      onClose={onDismiss}
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <article>
        <button className="close-project" onClick={close} aria-label="Close project"><X size={19} /></button>
        <ProjectCover project={project} />
        <div className="project-info">
          <h3 id="project-title">{project.title}</h3>
          {project.detail.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          {project.url && <a className="visit" href={project.url} target="_blank" rel="noopener noreferrer">
            Visit {project.title} <ArrowUpRight size={17} />
          </a>}
        </div>
      </article>
    </dialog>
  )
}

export function Projects() {
  const [selected, setSelected] = useState(null)
  return (
    <section id="projects">
      <h2>Projects</h2>
      <div className="project-grid">
        {projects.map(project => (
          <div key={project.id} className="tilt" onPointerMove={tilt} onPointerLeave={resetTilt}>
            <article className="project-card">
              <ProjectCover project={project} />
              <div className="project-info">
                <h3>
                  <button aria-haspopup="dialog" onClick={event => setSelected({
                    project, origin: event.currentTarget.closest('.tilt'),
                  })}>
                    {project.title} <Expand size={16} aria-hidden="true" />
                  </button>
                </h3>
                <p>{project.summary}</p>
                {project.url && <a className="direct-link" href={project.url} target="_blank"
                  rel="noopener noreferrer" aria-label={'Visit ' + project.title}>
                  <ArrowUpRight size={20} />
                </a>}
              </div>
            </article>
          </div>
        ))}
      </div>
      {selected && <ProjectDialog {...selected} onDismiss={() => setSelected(null)} />}
    </section>
  )
}
