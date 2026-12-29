import { leadership, personal } from '../profile'
import './beyond-engineering.css'

function Sports() {
  return (
    <figure className="sports">
      <figcaption>Sports &amp; Loyalty</figcaption>
      <div className="interest-pair">
        <svg className="pitch" viewBox="0 0 164 116" aria-hidden="true">
          <rect x="2" y="4" width="160" height="108" rx="12" className="pitch-surface" />
          <g fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".62">
            <rect x="9" y="11" width="146" height="94" rx="5" />
            <path d="M82 11V105 M9 30H34V86H9 M9 43H20V73H9 M155 30H130V86H155 M155 43H144V73H155" />
            <circle cx="82" cy="58" r="17" />
            <path d="M34 48Q45 58 34 68 M130 48Q119 58 130 68" />
          </g>
          <path d="M35 72L72 38L108 75Q139 89 152 56" stroke="currentColor" strokeWidth="1.6"
            strokeDasharray="3 4" fill="none" strokeLinecap="round" />
          {[[35,72],[72,38],[108,75]].map(([x,y]) =>
            <circle key={x} cx={x} cy={y} r="5.5" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2" />
          )}
          <g className="match-ball" fill="#16203d">
            <circle r="10" stroke="#16203d" strokeWidth="1.3" fill="#fff" />
            <path d="M0 -4 4 -1 2 4H-2L-4 -1Z M-4 -9H4L0 -7Z M9 -4 9 3 7 0Z M-9 -4 -9 3 -7 0Z M2 9 5 6 7 7Z M-2 9 -5 6 -7 7Z" />
          </g>
        </svg>
        <div className="sports-notes">
          <strong>Football &amp; cricket</strong>
          <span className="club">{personal.football}</span>
          <div><span>Inspiration</span> {personal.inspiration}</div>
          <div><span>One to watch</span> {personal.prospect}</div>
        </div>
      </div>
    </figure>
  )
}

const levels = [3,5,7,4,9,14,6,10,5,7,11,18,12,5,8,16,19,9,6,10,5,8,11,7,4,5,14,11,6,7,5,3]

function Music() {
  return (
    <figure className="music">
      <figcaption>Music &amp; Culture</figcaption>
      <div className="interest-pair">
        <div className="vinyl" aria-hidden="true"><div /></div>
        <div>
          <svg className="soundwave" viewBox="0 0 192 42" aria-hidden="true">
            {levels.map((height,i) =>
              <path key={i} d={`M${i*6+3} ${21-height}v${2*height}`} style={{ animationDelay: `${-i*.137}s` }} />
            )}
          </svg>
          <ul>{personal.artists.map(artist => <li key={artist}>{artist}</li>)}</ul>
        </div>
      </div>
    </figure>
  )
}

function Stories() {
  return (
    <figure className="stories">
      <figcaption>Stories &amp; Choices</figcaption>
      <div className="story-tree">
        <svg viewBox="0 0 154 96" preserveAspectRatio="none" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M11 48H46C80 48 72 16 103 16H148" />
            <path d="M46 48H148" />
            <path d="M46 48C80 48 72 80 103 80H148" />
          </g>
          <path d="M2 48 11 39 20 48 11 57Z" fill="currentColor" />
          <circle cx="46" cy="48" r="4" fill="currentColor" />
          <path className="choice-trace" pathLength="1" d="M11 48H46C80 48 72 16 103 16H148"
            fill="none" stroke="var(--accent)" strokeWidth="3" />
        </svg>
        <ul>{personal.games.map(game => <li key={game}>{game}</li>)}</ul>
      </div>
      <div className="interest-note">Morality, human behaviour and the consequences of each choice.</div>
    </figure>
  )
}

function Academics() {
  return (
    <figure className="academics">
      <figcaption>Beyond Academics</figcaption>
      <div className="interest-map">
        <ul>{personal.interests.slice(0,3).map(label => <li key={label}>{label}</li>)}</ul>
        <div className="mun-hub">
          <svg viewBox="0 0 202 96" preserveAspectRatio="none" aria-hidden="true">
            <path d="M4 16C35 16 21 48 66 48H4M4 80C35 80 21 48 66 48M198 16C167 16 181 48 136 48H198M198 80C167 80 181 48 136 48"
              stroke="currentColor" fill="none" strokeWidth="1.5" />
            {[4,198].map(x => [16,48,80].map(y =>
              <circle key={x+'-'+y} cx={x} cy={y} r="3.2" fill="currentColor" />
            ))}
          </svg>
          <strong>TCET MUN<br/>{leadership.role}</strong>
        </div>
        <ul>{personal.interests.slice(3).map(label => <li key={label}>{label}</li>)}</ul>
      </div>
      <div className="interest-note">{personal.recognition}</div>
    </figure>
  )
}

export function BeyondEngineering() {
  return (
    <section id="beyond" className="profile-section">
      <h2>Beyond Engineering</h2>
      <div className="interests" data-reveal>
        <Sports />
        <Music />
        <Stories />
        <Academics />
      </div>
    </section>
  )
}
