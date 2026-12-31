import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, Box, Expand, PanelsTopLeft, Workflow, X } from 'lucide-react'
import { gsap, useGSAP, Flip, motionAllowed, decodeTitle } from '../gsap'
import { ProjectCover } from './project-cover'
import { ProjectDiagram } from './project-diagrams'
import './projects.css'

const projects = [
  {
    id: 'flowora',
    status: 'development',
    poster: '/projects/flowora.webp',
    tags: ['Reconciliation', 'Liquidity forecasting', 'PQC'],
    title: 'FLOWORA',
    heading: 'Payment Reconciliation & Treasury Intelligence Engine',
    summary: 'A ledger and treasury engine for payment aggregators to reconcile transactions and plan merchant payouts.',
    detail: [
      'Payment aggregators need to know how much they owe merchants and whether settled funds will cover upcoming payouts. I’m building FLOWORA to help payment aggregators answer both questions.',
      'Its design pairs a double-entry ledger with resilient event processing to account for duplicate or delayed payment events. Automated bank reconciliation would compare ledger entries with settlement records and flag discrepancies.',
      'The treasury component will forecast liquidity needs and optimise reserves ahead of payouts. The design also includes post-quantum payout authorisation and a simulated financial ecosystem for testing refunds, chargebacks, duplicate transactions, settlement delays and banking failures.',
    ],
  },
  {
    id: 'aml',
    status: 'development',
    poster: '/projects/aml.webp',
    tags: ['Machine learning', 'Risk scoring', 'Explainable AI'],
    title: 'AML — Anti-Money Laundering',
    heading: 'Anti-Money Laundering System',
    summary: 'Machine learning for detecting suspicious transactions and unusual patterns of behaviour.',
    detail: [
      'A transfer that looks routine on its own can become suspicious when several accounts move funds through the same intermediary in quick succession. I’m developing AML to help financial crime investigators spot patterns like these.',
      'The proposed system would compare transaction amounts, timing and counterparties with each account’s usual behaviour. Anomaly detection would highlight unusual activity and contribute to a risk score for prioritising reviews.',
      'Each alert would explain which behaviours influenced the score, giving investigators a starting point for tracing related transfers and deciding whether a case warrants further investigation.',
    ],
  },
  {
    id: 'picky',
    status: 'completed',
    tags: ['Python', 'FastAPI', 'LightGBM'],
    title: 'PickyTalker',
    heading: 'Personalised reply selection',
    summary: 'LLM-generated replies ranked by how closely they match the user’s writing style.',
    detail: [
      'Several replies can answer the same message correctly, yet only one might sound like the person sending it. I built PickyTalker to help users draft replies that reflect their everyday writing habits.',
      'A Python service built with FastAPI extracts features such as message length, punctuation and capitalisation from previous messages. A language model generates candidate replies. The application ranks them by how closely they match the user’s style and explains which features influenced the selection.',
      'A separate experimental workflow compares LightGBM LambdaRank with user-specific and population-wide baselines. Automated tests with pytest cover the backend that connects reply generation and ranking.',
    ],
    url: 'https://picky-talker.vercel.app/',
    image: '/projects/pickytalker.jpg',
  },
  {
    id: 'pqc',
    status: 'development',
    poster: '/projects/pqc.webp',
    tags: ['ML-KEM-768', 'ML-DSA-65', 'AES-256-GCM'],
    title: 'Post-Quantum Cryptography (PQC)',
    heading: 'Post-Quantum Cryptography Infrastructure',
    summary: 'A reusable, quantum-resistant security layer for FLOWORA and other financial applications.',
    detail: [
      'Financial systems need to protect payment instructions in transit and verify who authorised each transaction. I’m exploring how to preserve those checks as quantum computing poses new risks to public-key cryptography.',
      'The proposed infrastructure uses ML-KEM-768 to establish shared key material, AES-256-GCM for authenticated encryption and ML-DSA-65 for digital signatures. The receiving system would verify the signature and reject altered instructions before processing a payment.',
      'The modules are designed for integration into financial applications. In FLOWORA, for example, a treasury service could sign an approved merchant payout for a payment processor to authenticate before releasing funds.',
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
  card.style.transform = `rotateX(${(0.5-y)*6}deg) rotateY(${(x-.5)*7}deg) translateZ(7px)`
  card.style.setProperty('--shine', `radial-gradient(circle at ${100*x}% ${100*y}%, #ffffff22, transparent 55%)`)
}

function ProjectTitle({ project, expanded }) {
  const title = expanded ? project.id === 'pqc' ? 'PQC' : project.title.split(' — ')[0] : project.title
  return project.id === 'pqc'
    ? <span className="encrypted" data-title={title}>{title}</span>
    : title
}

function ProjectMeta({ project }) {
  return <div className="project-meta">
    {project.status === 'development' && <span className="development">In Development</span>}
    {project.status === 'completed' && <span className="completed">Completed</span>}
    {project.tags.map(tag => <span key={tag}>{tag}</span>)}
  </div>
}

function ProjectDialog({ project, origin, clock, onDismiss }) {
  const ref = useRef(null)
  const [showCover, setShowCover] = useState(false)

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

  useLayoutEffect(() => {
    const dialog = ref.current
    function navigate(event) {
      if (event.state?.portfolioProject !== project.id) close()
    }
    window.addEventListener('popstate', navigate)
    return () => {
      window.removeEventListener('popstate', navigate)
      if (dialog.open) dialog.close()
    }
  }, [project.id])

  function requestClose() {
    if (history.state?.portfolioProject === project.id) history.back()
    else close()
  }

  return (
    <dialog className="project-dialog" ref={ref} aria-labelledby="project-title"
      onClose={onDismiss}
      onCancel={event => { event.preventDefault(); requestClose() }}
      onClick={event => { if (event.target === event.currentTarget) requestClose() }}>
      <button className="close-project" onClick={requestClose} aria-label="Close project"><X size={19} /></button>
      <article className="project-info">
        <div className="project-heading">
          <h3 id="project-title" aria-label={project.title}><ProjectTitle project={project} expanded /></h3>
          <h4>{project.heading}</h4>
        </div>
        <div className="project-visual">
          <div role="group" aria-label="Project view" className="project-views">
            <button aria-pressed={!showCover} onClick={() => setShowCover(false)}>
              <Workflow size={15} /> How it works
            </button>
            <button aria-pressed={showCover} onClick={() => setShowCover(true)}>
              {project.image ? <><PanelsTopLeft size={15} /> Preview</> : <><Box size={15} /> Construction</>}
            </button>
          </div>
          {showCover
            ? <ProjectCover project={project} clock={clock} />
            : <ProjectDiagram project={project} />}
        </div>
        <div className="project-copy">
          {project.detail.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          <ProjectMeta project={project} />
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
  const grid = useRef(null)
  // Each card and its expanded view share a playhead. Start mid-task so
  // adjacent crews have distinct accident beats even on a large screen.
  const clocks = useRef({ flowora: { current: 0 }, aml: { current: 1.84 }, pqc: { current: .51 } })
  useLayoutEffect(() => {
    function restore() {
      const id = history.state?.portfolioProject
      const index = projects.findIndex(item => item.id === id)
      if (index < 0 || location.hash !== '#projects') return
      const origin = grid.current.children[index]
      setSelected({ project: projects[index], origin, clock: clocks.current[id], scroll: history.state.gridY })
    }
    restore()
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  function open(event, project) {
    if (event.target.closest('a, .scene-toggle')) return
    event.currentTarget.querySelector('h3 button').focus({ preventScroll: true })
    // Push during the actual tap so Safari includes the dialog in swipe-back history.
    const scroll = window.scrollY
    history.pushState({ portfolioProject: project.id, gridY: scroll }, '', '#projects')
    setSelected({ project, origin: event.currentTarget.closest('.tilt'), clock: clocks.current[project.id], scroll })
  }
  function dismiss() {
    // A quick Forward can arrive while the exit animation is still running.
    if (history.state?.portfolioProject === selected.project.id) {
      setSelected({ ...selected, replay: !selected.replay })
      return
    }
    setSelected(null)
    // WebKit can restore the section anchor instead of the tapped grid row.
    if (location.hash === '#projects' && Number.isFinite(selected.scroll)) {
      window.scrollTo({ top: selected.scroll, behavior: 'instant' })
    }
  }
  return (
    <section id="projects">
      <h2>Projects</h2>
      <div className="project-grid" ref={grid}>
        {projects.map(project => (
          <div key={project.id} className="tilt" onPointerMove={tilt} onPointerLeave={resetTilt}>
            <article className="project-card" onClick={event => open(event, project)}>
              <span className="project-aura" aria-hidden="true"><i/></span>
              <ProjectCover project={project} clock={clocks.current[project.id]} obscured={!!selected} />
              <div className="project-info">
                <h3>
                  <button aria-haspopup="dialog" aria-label={project.title}>
                    <ProjectTitle project={project} /> <Expand size={16} aria-hidden="true" />
                  </button>
                </h3>
                <p>{project.summary}</p>
                <ProjectMeta project={project} />
                {project.url && <a className="direct-link" href={project.url} target="_blank"
                  rel="noopener noreferrer" aria-label={'Visit ' + project.title}>
                  <ArrowUpRight size={20} />
                </a>}
              </div>
            </article>
          </div>
        ))}
      </div>
      {selected && <ProjectDialog key={selected.project.id + !!selected.replay} {...selected} onDismiss={dismiss} />}
    </section>
  )
}
