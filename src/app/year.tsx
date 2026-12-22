import { useEffect } from 'react'
import { EVENTS, formatDate } from '../events.ts'
import type { World } from '../world/world.ts'
import { Panel, Source } from './panel.tsx'
import { poke, play, usePlay } from './store.ts'

const events = EVENTS.filter((e) => e.date.startsWith('2026'))
const monthOf = (date: string) => Number(date.slice(5, 7)) - 1
const MONTHS = Array.from({ length: 12 }, (_, m) => ({
  name: new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2026, m, 1)),
  events: events.filter((e) => monthOf(e.date) === m),
}))
const most = Math.max(...MONTHS.map((m) => m.events.length))

export function Year({ world }: { world: World | null }) {
  const { month, event } = usePlay()
  const chosen = events.find((e) => e.id === event) ?? MONTHS[month].events[0], at = events.indexOf(chosen)
  const pick = (id: string) => { play.event = id; play.month = monthOf(events.find((e) => e.id === id)!.date); poke() }
  useEffect(() => { world?.focusOn(event ? `event-${event}` : null) }, [event, world])
  useEffect(() => () => { play.event = null }, [])
  return (
    <Panel title="2026, month by month" lead={`${events.length} events, each with its source. Choose a month, or a tower above.`} world={world} prefix="event-" onPick={pick}>
      <div className="months-row" role="group" aria-label="Months">
        {MONTHS.map((m, i) => (
          <button type="button" key={m.name} aria-pressed={i === month} aria-label={`${m.name.slice(0, 3)} 2026, ${m.events.length} events`} style={{ '--g': m.events.length / most } as React.CSSProperties} onClick={() => pick(m.events[0].id)}>
            <span>{m.name.slice(0, 3)}</span>
          </button>
        ))}
      </div>
      <div className="split">
        <ul className="picks">
          {MONTHS[month].events.map((e) => <li key={e.id}><button type="button" aria-pressed={e === chosen} onClick={() => pick(e.id)}>{e.title}</button></li>)}
        </ul>
        <article aria-live="polite">
          <p>{formatDate(chosen)}</p>
          <h2>{chosen.title}</h2>
          <p>{chosen.summary}</p>
          <p><strong>Why it matters.</strong> {chosen.impact}</p>
          <p className="note">Source: {chosen.sources.map((s, i) => <span key={s.url}>{i ? ', ' : ''}<Source {...s} /></span>)}. Confidence: {chosen.confidence}.{chosen.vendorClaim ? ' Includes claims made by the company itself.' : ''}</p>
          <div className="act">
            <button type="button" disabled={at === 0} onClick={() => pick(events[at - 1].id)}>Earlier</button>
            <button type="button" disabled={at === events.length - 1} onClick={() => pick(events[at + 1].id)}>Later</button>
          </div>
        </article>
      </div>
    </Panel>
  )
}
