import { useEffect, useRef, useState } from 'react'
import { ScanSearch, LockKeyhole } from 'lucide-react'

function EncryptedText({ text }) {
  const ref = useRef(null)
  const [display, setDisplay] = useState(text)
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const symbols = '01#%&@$+?*'
    let timer
    function reveal() {
      clearInterval(timer)
      if (motion.matches) return setDisplay(text)
      let step = -3
      timer = setInterval(() => {
        step++
        setDisplay([...text].map((letter, i) =>
          letter === ' ' || i < step ? letter : symbols[Math.floor(Math.random() * symbols.length)]
        ).join(''))
        if (step >= text.length) clearInterval(timer)
      }, 45)
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) reveal()
    }, { threshold: .6 })
    observer.observe(ref.current)
    motion.addEventListener('change', reveal)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', reveal)
      clearInterval(timer)
    }
  }, [text])
  return <span ref={ref} className="encrypted">{display}</span>
}

function Flowora() {
  return (
    <svg viewBox="0 0 600 280" preserveAspectRatio="xMidYMid slice" fill="none">
      {Array.from({length: 52}, (_, i) => (
        <path key={i} stroke="#b8fff9" strokeOpacity={.16 + i * .009} strokeWidth=".9"
          d={`M-20 ${58 + i * 4} C110 ${-95 + i * 5}, 156 ${370 - i * 3}, 320 ${229 - i * 2.9} S516 ${10 + i * 6}, 635 ${116 - i * 3}`} />
      ))}
      <g transform="translate(197 140)" fill="white">
        {Array.from({length: 9}, (_, i) => (
          <path key={i} transform={`rotate(${40*i})`} d="M4 0 Q26 -20 30 0 Q18 -5 4 0" />
        ))}
      </g>
      <text x="240" y="154" fill="white" fontSize="40" fontWeight="600" letterSpacing="-2">FLOWORA</text>
    </svg>
  )
}

const nodes = [[50,72],[168,106],[110,241],[228,202],[326,42],[474,58],[537,189],[415,227],[445,142],[201,22],[53,172],[366,249],[560,99],[280,256],[144,161]]
function Network() {
  return (
    <>
      <svg viewBox="0 0 600 280" fill="none" preserveAspectRatio="xMidYMid slice">
        {nodes.map(([x,y], i) => (
          <g key={i}>
            {nodes.slice(i + 1).map(([a,b], j) => Math.hypot(a-x,b-y) < 147 &&
              <line key={j} x1={x} y1={y} x2={a} y2={b} stroke="#a1d6ff55" />)}
            <line x1={x} y1={y} x2="300" y2="140" stroke="#91caff35" />
            <circle cx={x} cy={y} r="10" fill="#579fff33" />
            <circle cx={x} cy={y} r="4" fill="#aad8ff" />
          </g>
        ))}
        <path d="M300 140 L445 142 L474 58 L560 99" stroke="#ffc076" strokeWidth="2" strokeDasharray="4 4" />
        <circle cx="445" cy="142" r="22" fill="#ff914326" stroke="#ffae64" />
        <circle cx="445" cy="142" r="8" fill="#ffb45b" />
      </svg>
      <span className="scan"><ScanSearch size={42} /></span>
    </>
  )
}

export function ProjectCover({ project }) {
  return (
    <span className={'project-cover ' + project.id} aria-hidden="true">
      {project.image ? <img src={project.image} alt="" /> : (
        <>
          {project.id === 'flowora' && <Flowora />}
          {project.id === 'aml' && <Network />}
          {project.id === 'pqc' && <>
            <LockKeyhole size={32} />
            <EncryptedText text="POST-QUANTUM CRYPTOGRAPHY" />
          </>}
        </>
      )}
    </span>
  )
}
