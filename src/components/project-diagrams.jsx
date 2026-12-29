import { useRef, useState } from 'react'
import {
  ArrowRightLeft, BookOpen, Check, FileSignature, Landmark, LockKeyhole,
  RotateCcw, ShieldCheck, ShieldX, Store, Users, Waypoints,
} from 'lucide-react'
import { gsap, motionAllowed, useGSAP } from '../gsap'
import './project-diagrams.css'

// All values and messages in the diagrams are illustrative, never live project data.
function Route({ d, at, time = .68, alert = false, arrow }) {
  return (
    <g className={alert ? 'route warning' : 'route'}>
      <path data-track="" d={d} fill="none" stroke="currentColor" opacity=".5" strokeWidth="1.7" />
      {arrow && <path d="M-5 -4 L2 0 L-5 4" stroke="currentColor" strokeWidth="1.7"
        strokeLinejoin="round" fill="none" transform={arrow} />}
      <circle r="4.4" opacity="0" fill="currentColor" data-start={at} data-time={time} />
    </g>
  )
}

function Glyph({ x, y, icon: Icon, label }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-22" y="-22" width="44" height="44" rx="14" fill="var(--tile)" stroke="var(--line)" />
      <Icon x="-11" y="-11" width="22" height="22" color="var(--signal)" />
      <text y="41">{label}</text>
    </g>
  )
}

function Outcome({ failed, message, at }) {
  return (
    <g className={failed ? 'outcome negative' : 'outcome positive'} data-outcome={at}>
      <rect x="15" y="257" width="370" height="49" rx="12"
        fill="currentColor" fillOpacity=".09" stroke="currentColor" strokeOpacity=".5" />
      <circle cx="44" cy="281.5" r="15" fill="currentColor" />
      <g className="result-mark" fill="none" stroke="var(--canvas)" strokeWidth="3"
        strokeLinecap="round" strokeLinejoin="round">
        {failed ? <><path d="M38 275.5L50 287.5" /><path d="M50 275.5L38 287.5" /></>
          : <path d="M36 281L42 287L52 276" />}
      </g>
      <text x="73" y="287" textAnchor="start">{message}</text>
    </g>
  )
}

function Treasury({ alternate }) {
  const forecast = alternate ? 'M116 199L138 201L160 213L186 219' : 'M116 199L138 196L160 178L186 171'
  return (
    <svg viewBox="0 0 400 312" role="img" aria-label="Payment events reach the ledger. Bank reconciliation determines the available balance. Treasury compares the forecast with the cash reserve before a merchant payout.">
      <Route d="M77 30 H176" at={0} arrow="translate(164 30)" />
      <Route d="M224 30 H323" at={.53} arrow="translate(311 30)" />
      <Glyph x={54} y={30} icon={Users} label="Customers" />
      <Glyph x={200} y={30} icon={ArrowRightLeft} label="Payment events" />
      <Glyph x={346} y={30} icon={BookOpen} label="Ledger" />
      <Route d="M346 77V95" at={1.2} time={.35} arrow="translate(346 90) rotate(90)" />
      <g data-beat="1.49">
        <rect x="14" y="99" width="372" height="43" rx="10" fill="var(--tile)" stroke="var(--line)" />
        <Landmark x="26" y="110" width="20" height="20" color="var(--signal)" />
        <text x="56" y="126" textAnchor="start">Bank reconciliation</text>
        <circle cx="225" cy="121" r="4" fill={alternate ? 'var(--warning)' : 'var(--signal)'} />
        <text x="373" y="126" textAnchor="end" className={alternate ? 'warning' : 'signal'}>
          ₹24,000 {alternate ? 'pending' : 'settled'}
        </text>
      </g>
      <g data-beat="1.96">
        <text x="16" y="168" textAnchor="start" className="small">Liquidity forecast</text>
        <path d="M16 186 H186 M16 208 H186 M16 230 H186" stroke="var(--line)" />
        <path d="M16 222L33 215L48 218L69 202L85 207L101 195L116 199" fill="none" stroke="var(--signal)" strokeWidth="2.6" />
        <path d={forecast} stroke="var(--soft)" opacity=".45" strokeDasharray="4 3" fill="none" strokeWidth="2" />
        <path d={forecast} stroke={alternate ? 'var(--warning)' : 'var(--signal)'} strokeDasharray="4 3"
          fill="none" strokeWidth="2.4" data-forecast="" />
        <circle cx="116" cy="199" r="4" fill="var(--signal)" />
        <circle cx="186" cy={alternate ? 219 : 171} r="4" fill={alternate ? 'var(--warning)' : 'var(--signal)'} />
        <path d="M202 157V235" stroke="var(--line)" />
      </g>
      <g data-beat="2.45" className="treasury-balances">
        <text x="216" y="170" textAnchor="start">Available</text>
        <text x="384" y="170" textAnchor="end">{alternate ? '₹96,000' : '₹1,20,000'}</text>
        <text x="216" y="199" textAnchor="start">Reserve</text>
        <text x="384" y="199" textAnchor="end">₹40,000</text>
        <path d="M216 211H384" stroke="var(--line)" />
        <text x="216" y="233" textAnchor="start">For payouts</text>
        <text x="384" y="233" textAnchor="end" className={alternate ? 'warning' : 'signal'}>{alternate ? '₹56,000' : '₹80,000'}</text>
      </g>
      <g className={alternate ? 'warning' : 'signal'} data-beat="3.03">
        <rect x="14" y="254" width="372" height="50" rx="12" fill="currentColor" fillOpacity=".08" stroke="currentColor" strokeOpacity=".48" />
        <Store x="27" y="267" width="24" height="24" />
        <text x="62" y="284" textAnchor="start">Merchant payout</text>
        <text x="372" y="284" textAnchor="end">{alternate ? '₹65,000 held' : '₹65,000 ready'}</text>
      </g>
    </svg>
  )
}

const accounts = [
  [31,53], [83,23], [61,112], [137,84], [108,168], [183,128], [192,43],
  [249,89], [265,177], [334,125], [368,61], [41,203], [187,210], [353,205],
]
const links = [[0,1],[0,2],[1,3],[1,6],[2,3],[2,4],[2,11],[3,5],[3,6],[4,11],[4,12],[5,12],[6,10],[10,9],[12,8],[9,13],[13,8]]
const ring = [[5,7],[7,9],[9,8],[8,5],[5,9]]

function Surveillance({ alternate }) {
  const selected = alternate ? 8 : 3
  const status = alternate ? 'var(--failure)' : 'var(--success)'
  return (
    <svg viewBox="0 0 400 312" role="img" aria-label={alternate
      ? 'Circular transfers among four accounts are flagged for investigation. Example risk score 81 out of 100.'
      : 'Transfers follow the account’s typical pattern. Example risk score 12 out of 100.'}>
      {alternate && <ellipse cx="261" cy="132" rx="99" ry="70" fill="var(--failure)" fillOpacity=".065"
        stroke="var(--failure)" strokeDasharray="4 5" opacity=".75" />}
      {links.map(([a,b], i) => (
        <Route key={i} d={`M${accounts[a]} L${accounts[b]}`} at={i*.065} time={.68} />
      ))}
      {ring.map(([a,b], i) => {
        if (!alternate && i > 1) return null
        const [x,y] = accounts[a]
        const [u,v] = accounts[b]
        const angle = Math.atan2(v-y, u-x) * 180 / Math.PI
        return <Route key={i} d={`M${x} ${y} L${u} ${v}`} at={1.09+i*.39} time={.49} alert={alternate}
          arrow={`translate(${(x+u)/2} ${(y+v)/2}) rotate(${angle})`} />
      })}
      {accounts.map(([x,y],i) => {
        const suspect = alternate && [5,7,8,9].includes(i)
        const color = i === selected || suspect ? status : 'var(--signal)'
        return <g key={i} transform={`translate(${x} ${y})`}>
          {i === selected && <circle r="20" stroke={color} fill="none" strokeWidth="2" data-beat="1.26" />}
          <circle r={suspect ? 12 : 9} fill="var(--canvas)" stroke={color} strokeWidth="2" />
          <circle r={suspect ? 5 : 3} fill={color} />
        </g>
      })}
      <g data-beat="1.42">
        <rect x="216" y="3" width="169" height="42" rx="11" fill="var(--tile)" stroke={status} />
        <text x="234" y="29" textAnchor="start">{alternate ? 'A08' : 'A03'}</text>
        <text x="368" y="29" textAnchor="end" style={{color:status}}>Risk {alternate ? '81' : '12'}/100</text>
        <path d={alternate ? 'M310 45Q391 120 288 174' : 'M216 32 Q160 38 147 65'}
          stroke={status} fill="none" strokeDasharray="3 4" />
      </g>
      <circle cx="61" cy="236" r="5" fill="var(--signal)" />
      <text x="110" y="241">Account</text>
      <circle cx="202" cy="236" r="5" fill={status} />
      <text x="280" y="241">{alternate ? 'Flagged cluster' : 'Account in review'}</text>
      <Outcome failed={alternate} at={alternate ? 3.16 : 2.05}
        message={alternate ? 'Circular transfers flagged for review' : 'No unusual activity detected'} />
    </svg>
  )
}

function Authentication({ alternate }) {
  const Verdict = alternate ? ShieldX : ShieldCheck
  return (
    <svg viewBox="0 0 400 312" role="img" aria-label="A treasury service and a payment processor establish a shared key. The sender signs and encrypts a payout. The recipient checks the authenticated message and signature before accepting it.">
      <Landmark x="37" y="10" width="27" height="27" color="var(--signal)" />
      <Waypoints x="337" y="10" width="27" height="27" color="var(--signal)" />
      <text x="51" y="56">Treasury</text>
      <text x="350" y="56">Processor</text>
      <path d="M51 69 V243 M350 69 V243" stroke="var(--line)" strokeWidth="2" strokeDasharray="4 5" />
      <Route d="M350 88 H51" at={0} time={.8} />
      <Route d="M51 97 H350" at={.79} time={.8} />
      <text x="201" y="79">ML-KEM-768 · Establish key</text>
      <path d="M62 83 L51 88 L62 93 M339 92 L350 97 L339 102" fill="none" stroke="var(--signal)" strokeWidth="2" />
      <g data-beat="1.54">
        <FileSignature x="40" y="121" width="22" height="22" color="var(--signal)" />
        <text x="81" y="138" textAnchor="start">Sign with ML-DSA-65</text>
      </g>
      <g data-beat="2.05">
        <LockKeyhole x="40" y="157" width="22" height="22" color="var(--signal)" />
        <text x="81" y="174" textAnchor="start">Encrypt with AES-256-GCM</text>
      </g>
      <Route d="M51 203 H350" at={2.48} time={1.04} alert={alternate} />
      <path d="M339 198 L350 203 L339 208" stroke={alternate ? 'var(--failure)' : 'var(--signal)'} fill="none" strokeWidth="2" />
      <g data-beat="3.49">
        <text x="319" y="235" textAnchor="end">{alternate ? 'Authentication failed' : 'Decrypt and verify signature'}</text>
        <Verdict x="338" y="217" width="24" height="24" color={alternate ? 'var(--failure)' : 'var(--success)'} />
      </g>
      <Outcome failed={alternate} at={3.56}
        message={alternate ? 'Altered instruction rejected' : 'Payout instruction verified'} />
    </svg>
  )
}

function Replies({ alternate }) {
  const replies = ['Yep, by five.', 'Absolutely! I’ll send it over by five!', 'I can send the report by five.']
  return (
    <div className="reply-demo">
      <div className="style-sample">
        <span>Writing sample</span>
        <q>{alternate ? 'Of course! See you soon!' : 'Sure, see you.'}</q>
      </div>
      <div className="message-bubble" data-beat="0">Can you send the report today?</div>
      <div className="draft-label">Language model drafts</div>
      {replies.map((text,i) => {
        const selected = i === (alternate ? 1 : 0)
        return <div key={text} className={'reply-option' + (selected ? ' preferred' : '')} data-beat={.48+i*.35}>
          {text}{selected && <Check size={17} aria-label="Best match" />}
        </div>
      })}
      <div className="match-reason" data-beat="1.75">
        <strong>Style match</strong>
        {alternate ? 'Expressive wording and exclamation marks' : 'Short reply with minimal punctuation'}
      </div>
    </div>
  )
}

const views = {
  flowora: {
    Graphic: Treasury, choices: ['Settled', 'Delayed'],
    captions: ['After setting aside the reserve, treasury can cover the payout with ₹15,000 to spare.', 'The settlement delay leaves a ₹9,000 shortfall. The payout waits to protect the reserve.'],
  },
  aml: {
    Graphic: Surveillance, choices: ['Routine', 'Suspicious'],
    captions: ['A03’s transfers match its usual activity. The example risk score stays low.', 'Funds return to an earlier sender through A08. The circular pattern calls for review.'],
  },
  pqc: {
    Graphic: Authentication, choices: ['Original', 'Tampered'],
    captions: ['The processor authenticates the encrypted message and checks the sender’s signature.', 'A change to the encrypted message causes authentication to fail. Processing stops before payout.'],
  },
  picky: {
    Graphic: Replies, choices: ['Concise', 'Expressive'],
    captions: ['The ranking service compares the drafts with the writing profile and explains the closest match.', 'The same incoming message gets a different top reply when the writing profile changes.'],
  },
}

export function ProjectDiagram({ project }) {
  const [alternate, setAlternate] = useState(false)
  const { Graphic, choices, captions } = views[project.id]
  const ref = useRef(null)
  const playback = useRef(null)
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add(motionAllowed, () => {
      const timeline = gsap.timeline({ delay: .18 })
      playback.current = timeline
      ref.current.querySelectorAll('[data-start]').forEach(dot => {
        const path = dot.parentElement.querySelector('[data-track]')
        const length = path.getTotalLength()
        const position = { fraction: 0 }
        const at = Number(dot.dataset.start)
        const duration = Number(dot.dataset.time)
        timeline.to(dot, { opacity: 1, duration: .1 }, at)
          .to(position, {
            fraction: 1, duration, ease: 'none',
            onUpdate() {
              const p = path.getPointAtLength(length * position.fraction)
              dot.setAttribute('cx', p.x)
              dot.setAttribute('cy', p.y)
            },
          }, at)
          .to(dot, { opacity: 0, duration: .09 }, at + duration - .09)
      })
      ref.current.querySelectorAll('[data-beat]').forEach(element => {
        timeline.from(element, { opacity: .76, y: 4, duration: .37, ease: 'power2.out' }, Number(element.dataset.beat))
      })
      const chart = ref.current.querySelector('[data-forecast]')
      if (chart) timeline.from(chart, { drawSVG: '0%', duration: .66, ease: 'power1.out' }, 2.05)

      const result = ref.current.querySelector('[data-outcome]')
      if (result) {
        const failed = result.classList.contains('negative')
        const marks = result.querySelectorAll('.result-mark path')
        const beat = Number(result.dataset.outcome)
        // Respond to the selection immediately, then emphasise the verdict
        // when the last transfer reaches the receiving system.
        timeline.from(marks, { drawSVG: '0%', duration: failed ? .16 : .39, stagger: .14 }, 0)
        if (failed) {
          timeline.to(result, { x: -4, duration: .07, ease: 'power1.inOut' }, .14)
            .to(result, { x: 4, duration: .09, repeat: 2, yoyo: true, ease: 'sine.inOut' }, .21)
            .to(result, { x: 0, duration: .1 }, .48)
        }
        timeline.to(result, { scale: 1.035, transformOrigin: '50% 50%', duration: .21,
          repeat: 1, yoyo: true, ease: 'sine.inOut' }, beat)
      }
      return () => { playback.current = null }
    })
    return () => media.revert()
  }, { scope: ref, dependencies: [alternate], revertOnUpdate: true })

  return (
    <figure className={'project-diagram diagram-' + project.id} ref={ref}>
      <div className="diagram-toolbar">
        <span>Example</span>
        <button type="button" aria-label="Replay diagram" onClick={() => playback.current?.restart()}>
          <RotateCcw size={15} />
        </button>
      </div>
      <Graphic alternate={alternate} />
      <div className="diagram-options" role="group" aria-label="Example scenario">
        {choices.map((choice, index) =>
          <button type="button" key={choice} aria-pressed={alternate === Boolean(index)}
            onClick={() => {
              if (alternate === Boolean(index)) playback.current?.restart()
              else setAlternate(Boolean(index))
            }}>{choice}</button>
        )}
      </div>
      <figcaption aria-live="polite">{captions[Number(alternate)]}</figcaption>
    </figure>
  )
}
