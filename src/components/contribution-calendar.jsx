import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { contact } from '../profile'
import snapshot from '../github-year.json'
import './contribution-calendar.css'

const dayMs = 86400000
const formatDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })
const formatMonth = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' })
const username = new URL(contact.github).pathname.split('/')[1]

function calendar(start, counts, levels) {
  const days = counts.map((count, i) => {
    const date = new Date(Date.parse(start) + i * dayMs)
    const label = count === 1 ? '1 contribution' : count.toLocaleString('en') + ' contributions'
    return { date, level: levels[i], text: label + ' on ' + formatDate.format(date) }
  })
  const total = counts.reduce((a, b) => a + b, 0)
  return { days, total, range: formatDate.format(days[0].date) + ' – ' + formatDate.format(days.at(-1).date) }
}

const saved = username === snapshot.user && calendar(snapshot.start, snapshot.counts, snapshot.levels)

async function getYear(signal) {
  const response = await fetch('https://github-contributions-api.jogruber.de/v4/' + username + '?y=last', {
    signal,
    referrerPolicy: 'no-referrer',
    credentials: 'omit',
    cache: 'no-store',
  })
  if (!response.ok) throw new Error('Calendar unavailable')
  const { contributions } = await response.json()
  const start = Date.parse(contributions[0].date)
  const valid =
    [365, 366].includes(contributions.length) &&
    contributions.every(
      ({ date, count, level }, i) =>
        Date.parse(date) === start + i * dayMs &&
        Number.isSafeInteger(count) &&
        count >= 0 &&
        Number.isInteger(level) &&
        level >= 0 &&
        level <= 4,
    )
  if (!valid) throw new Error('Invalid contribution data')
  return calendar(
    contributions[0].date,
    contributions.map((d) => d.count),
    contributions.map((d) => d.level),
  )
}

function Weeks({ days, offset, selected, select }) {
  const first = days[0].date.getUTCDay()
  const columns = Math.ceil((days.length + first) / 7)
  return (
    <div className="contribution-weeks" style={{ '--columns': columns }}>
      {days.map(({ date, level, text }, i) => {
        const column = Math.floor((i + first) / 7) + 1
        const showMonth = date.getUTCDate() <= 7 && date.getUTCDay() === 0 && column <= columns - 2
        return (
          <div
            key={i}
            data-level={level}
            title={text}
            data-selected={selected === offset + i || undefined}
            style={{ gridColumn: column, gridRow: date.getUTCDay() + 1 }}
            onPointerEnter={() => select(offset + i)}
            onClick={() => select(offset + i)}
          >
            {showMonth && <span>{formatMonth.format(date).slice(0, 3)}</span>}
          </div>
        )
      })}
    </div>
  )
}

export function ContributionCalendar() {
  const ref = useRef(null)
  const [year, setYear] = useState(saved)
  const [selected, select] = useState(null)
  const [compact, setCompact] = useState(false)

  useEffect(() => {
    const size = new ResizeObserver(([entry]) => setCompact(entry.contentRect.width < 660))
    size.observe(ref.current)
    const controller = new AbortController()
    let timer
    let loading = false
    let nextRefresh = 0

    async function refresh() {
      if (loading || document.hidden || Date.now() < nextRefresh) return
      loading = true
      const today = Math.floor(Date.now() / dayMs)
      try {
        const latest = await getYear(AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]))
        if (controller.signal.aborted) return
        setYear(latest)
        select(null)
        // The calendar dates use UTC. Retry if the provider is still on yesterday.
        const current = latest.days.at(-1).date.getTime() >= today * dayMs
        nextRefresh = current ? (today + 1) * dayMs : Date.now() + 3600000
      } catch {
        // Retain the last successful chart during outages.
        nextRefresh = Date.now() + 3600000
      } finally {
        loading = false
        if (!controller.signal.aborted) {
          timer = window.setTimeout(refresh, Math.max(0, nextRefresh - Date.now()))
        }
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        document.addEventListener('visibilitychange', refresh)
        window.addEventListener('pageshow', refresh)
        refresh()
      },
      { rootMargin: '500px' },
    )
    observer.observe(ref.current)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('pageshow', refresh)
      controller.abort()
      observer.disconnect()
      size.disconnect()
    }
  }, [])

  const split = compact && year ? 7 * 26 - year.days[0].date.getUTCDay() : 0
  return (
    <figure className="contributions" ref={ref} data-reveal>
      <figcaption>
        <div>
          <h3>GitHub contributions</h3>
          {year && (
            <div className="year-total">
              {year.total.toLocaleString('en')} contributions · {year.range}
            </div>
          )}
        </div>
        <a href={contact.github} target="_blank" rel="noopener noreferrer">
          @{username} <ArrowUpRight size={17} />
        </a>
      </figcaption>
      {year && (
        <>
          <div
            role="img"
            aria-label={year.total + ' GitHub contributions from ' + year.range}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') select(null)
            }}
          >
            {split > 0 && (
              <Weeks days={year.days.slice(0, split)} offset={0} selected={selected} select={select} />
            )}
            <Weeks days={year.days.slice(split)} offset={split} selected={selected} select={select} />
          </div>
          <div className="chart-key">
            <span>{year.days[selected]?.text ?? 'Sun – Sat'}</span>
            <span>
              Less{' '}
              {[0, 1, 2, 3, 4].map((n) => (
                <i key={n} data-level={n} />
              ))}{' '}
              More
            </span>
          </div>
        </>
      )}
    </figure>
  )
}
