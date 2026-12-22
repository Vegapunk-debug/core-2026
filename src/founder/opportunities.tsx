import { useState } from 'react'
import horizon from '../../data/horizon.json'
import ideas from '../../data/founder/opportunities.json'
import { EVENTS } from '../events.ts'

export function Opportunities() {
  const [open, setOpen] = useState(ideas[0].id), idea = ideas.find((i) => i.id === open)!
  const trend = horizon.forecasts.find((f) => f.id === idea.trend)!
  return (
    <section aria-labelledby="ideas-h">
      <h2 id="ideas-h">Fifteen problems worth testing</h2>
      <p>Each starts from something that happened in the sourced timeline. They are starting points for conversations, not proven businesses.</p>
      <div className="bench">
        <ul className="titles">{ideas.map((i) => <li key={i.id}><button type="button" aria-pressed={i.id === open} onClick={() => setOpen(i.id)}>{i.name}</button></li>)}</ul>
        <article className="verdict" aria-live="polite">
          <p className="answer">{idea.name}</p>
          <dl className="facts-sheet">
            <dt>For</dt><dd>{idea.user}</dd>
            <dt>Problem</dt><dd>{idea.problem}</dd>
            <dt>Used today</dt><dd>{idea.today}</dd>
            <dt>Smallest version</dt><dd>{idea.smallest}</dd>
            <dt>First step</dt><dd><strong>{idea.firstStep}</strong></dd>
            <dt>Why it may fail</dt><dd>{idea.fails}</dd>
            <dt>Evidence</dt><dd>{idea.evidence.map((id) => EVENTS.find((e) => e.id === id)!).map((e) => <div key={e.id}><a href={e.sources[0].url} rel="noreferrer">{e.title}</a></div>)}</dd>
            <dt>Our forecast</dt><dd>{trend.claim} {trend.low}% to {trend.high}% likely.</dd>
          </dl>
        </article>
      </div>
    </section>
  )
}
