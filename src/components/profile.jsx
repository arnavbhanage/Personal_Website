import { useEffect, useState } from 'react'
import { Shortcuts, version } from '../interactions'
import {
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Logs,
  Mail,
  ScanSearch,
  Wrench,
} from 'lucide-react'
import {
  about,
  contact,
  education,
  experience,
  leadership,
  certifications,
  papers,
  skills,
} from '../profile'
import './profile.css'
import { ContributionCalendar } from './contribution-calendar'
import { BeyondEngineering } from './beyond-engineering'

const steps = [Logs, ScanSearch, Wrench]

export function Experience() {
  return (
    <section className="profile-section" id="experience">
      <h2>Experience</h2>
      <div className="role-intro" data-reveal>
        <div>
          <div className="employment-period">{experience.period}</div>
          <h3>{experience.company}</h3>
          <div className="role-name">{experience.role}</div>
        </div>
        <p>{experience.description}</p>
      </div>
      <div className="diagnostics" data-reveal>
        <h4>What the tool aims to do</h4>
        <ol>
          {experience.goals.map(([title, text], i) => {
            const Icon = steps[i] || ScanSearch
            return (
              <li key={title}>
                <Icon size={23} aria-hidden="true" />
                <strong>{title}</strong>
                <p>{text}</p>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

export function Research() {
  return (
    <section className="profile-section" id="research">
      <h2>Research</h2>
      {papers.map(({ title, domains, summary, credit, pdf }, index) => (
        <article key={title} className="paper-row" data-reveal>
          <div className="paper-credit">
            <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{credit}
          </div>
          <div>
            <h3>{title}</h3>
            <p>{summary}</p>
            <ul aria-label="Research domains">
              {domains.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </div>
          <a
            className="document-link"
            href={pdf}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={'Read PDF of ' + title}
          >
            <FileText size={17} /> Read PDF <ArrowUpRight size={16} />
          </a>
        </article>
      ))}
    </section>
  )
}

export function About() {
  return (
    <section className="profile-section bio" id="about">
      <h2>About Me</h2>
      <div data-reveal>
        {about.map((text) => (
          <p key={text}>{text}</p>
        ))}
        <div className="profile-shortcuts">
          <a href="#learning">
            Learning <ArrowDownRight />
          </a>
          <a href="#leadership">
            Leadership <ArrowDownRight />
          </a>
          <a href="#skills">
            Skills <ArrowDownRight />
          </a>
          <a href="#beyond">
            Beyond Engineering <ArrowDownRight />
          </a>
        </div>
      </div>
    </section>
  )
}

function Background() {
  return (
    <>
      <section id="learning" className="profile-section">
        <h2>Learning</h2>
        <div id="education" className="course-list" data-reveal>
          <h3>Education</h3>
          <div>
            <strong>{education.degree}</strong>
            <small>{education.institution}, {education.location}</small>
            <span className="study-status">{education.status}</span>
          </div>
        </div>
        <Certifications />
      </section>
      <section id="leadership" className="profile-section credential">
        <h2>Leadership</h2>
        <div data-reveal>
          <h3>{leadership.role}</h3>
          <strong>{leadership.organisation}</strong>
          <p>{leadership.description}</p>
          <a className="document-link guide-link" href={leadership.guide} target="_blank" rel="noopener noreferrer">
            <FileText size={17} aria-hidden="true" />
            View SPECPOL research guide · TCET MUN 2026
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  )
}

function Certifications() {
  return (
    <div id="certification" className="course-list" data-reveal>
      <h3>Certifications</h3>
      <ul>
        {certifications.map(({ title, provider, url, status }) => (
          <li key={title}>
            {url ? (
              <a href={url} target="_blank" rel="noopener noreferrer">
                {title} <ArrowUpRight size={16} />
              </a>
            ) : (
              title
            )}
            <small>{provider}</small>
            {status && <span className="study-status">{status}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Skills() {
  return (
    <section id="skills" className="profile-section">
      <h2>Skills &amp; Interests</h2>
      <div className="skills-columns" data-reveal>
        {[
          ['Applied skills', skills.applied],
          ['Currently exploring', skills.exploring],
        ].map(([title, groups]) => (
          <div key={title}>
            <h3>{title}</h3>
            <dl>
              {groups.map(([domain, detail]) => (
                <div key={domain}>
                  <dt>{domain}</dt>
                  <dd>{detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <ContributionCalendar />
    </section>
  )
}

function Email() {
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), 2400)
    return () => clearTimeout(timer)
  }, [message])
  async function copy() {
    try {
      await navigator.clipboard.writeText(contact.email)
      setMessage('Email copied')
    } catch {
      const text = document.getElementById('email-address')
      const range = document.createRange()
      range.selectNodeContents(text)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      setMessage('Email selected. Use Copy.')
    }
  }
  return <div className="email-link">
    <a href={'mailto:' + contact.email}><Mail /><span id="email-address">{contact.email}</span></a>
    <button aria-label="Copy email address" title="Copy email address" onClick={copy}>
      {message === 'Email copied' ? <Check/> : <Copy/>}
    </button>
    <output>{message}</output>
  </div>
}

function Contact() {
  return (
    <section id="contact" className="profile-section">
      <h2>Get in Touch</h2>
      <div className="contact-links" data-reveal>
        <Email/>
        <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">
          LinkedIn <ArrowUpRight />
        </a>
        <a href={contact.github} target="_blank" rel="noopener noreferrer">
          GitHub <ArrowUpRight />
        </a>
        <a href={contact.resume} target="_blank" rel="noopener noreferrer">
          Resume <ArrowUpRight />
        </a>
        <a href="/?card">Business card <ArrowUpRight /></a>
      </div>
      <footer data-reveal>
        <span>Arnav Bhanage</span>
        <a href="/?changelog">v{version} · Changelog</a>
        <Shortcuts />
        <a href="#home">
          Back to top <ArrowUp size={16} />
        </a>
      </footer>
    </section>
  )
}

export function Profile() {
  return (
    <>
      <Background />
      <Skills />
      <BeyondEngineering />
      <Contact />
    </>
  )
}
