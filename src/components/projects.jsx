import { useRef, useState } from 'react'
import { ArrowUpRight, Expand, X } from 'lucide-react'
import { ProjectCover } from './project-cover'
import './projects.css'

const projects = [
  {
    id: 'flowora',
    title: 'FLOWORA',
    summary: 'My flagship project, currently in development.',
    detail: 'As I build FLOWORA, I’ll document the problem it addresses, the decisions behind its design and what changes between prototypes.',
  },
  {
    id: 'aml',
    title: 'Anti Money Laundering',
    summary: 'Exploring transaction patterns that warrant closer review.',
    detail: 'A single payment can look routine in isolation. This project explores how the timing of payments and the relationships between accounts can help identify activity worth investigating.',
  },
  {
    id: 'picky',
    title: 'PickyTalker',
    summary: 'AI reply suggestions ranked by how closely they match your writing style.',
    detail: 'PickyTalker learns how you phrase messages, compares possible replies and puts the ones closest to your tone first. You choose what to send.',
    url: 'https://picky-talker.vercel.app/',
    image: '/projects/pickytalker.jpg',
  },
  {
    id: 'pqc',
    title: 'Post-Quantum Cryptography',
    summary: 'Exploring the future of transaction security in banking.',
    detail: 'How can banks keep payment data confidential and verify transactions as quantum computing advances? This project explores the role of post-quantum cryptography in financial infrastructure.',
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

  function animate(expanding) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const from = origin.getBoundingClientRect()
    const to = ref.current.getBoundingClientRect()
    const dx = from.left + from.width / 2 - to.left - to.width / 2
    const dy = from.top + from.height / 2 - to.top - to.height / 2
    return ref.current.animate([
      { transform: `translate(${dx}px,${dy}px) scale(${from.width/to.width},${from.height/to.height})`, opacity: .45 },
      { transform: 'none', opacity: 1 },
    ], {
      duration: expanding ? 370 : 220,
      direction: expanding ? 'normal' : 'reverse',
      easing: expanding ? 'cubic-bezier(.18,.85,.26,1)' : 'ease-in',
    })
  }

  function close() {
    const dialog = ref.current
    if (dialog.dataset.closing) return
    dialog.dataset.closing = 'true'
    const animation = animate(false)
    if (animation) animation.onfinish = () => dialog.close()
    else dialog.close()
  }

  function show(dialog) {
    if (!dialog) return
    ref.current = dialog
    dialog.showModal()
    animate(true)
  }

  return (
    <dialog className="project-dialog" ref={show} aria-labelledby="project-title"
      onClose={onDismiss}
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <article>
        <button className="close-project" onClick={close} aria-label="Close project"><X size={19} /></button>
        <ProjectCover project={project} />
        <div className="project-info">
          <h3 id="project-title">{project.title}</h3>
          <p>{project.detail}</p>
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
                    project, origin: event.currentTarget.closest('article'),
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
