import { useState } from 'react'
import { FACTS, decide, type FactId } from './decide.ts'

export function Decision() {
  const [facts, setFacts] = useState<FactId[]>([]), roads = decide(facts)
  return (
    <section aria-labelledby="decide-h">
      <h2 id="decide-h">Job, internship, startup or more study?</h2>
      <p>Tick what is true today. The order changes with your facts, and every road comes with a reason to leave it.</p>
      <fieldset className="facts-list"><legend className="sr">What is true today</legend>{FACTS.map((f) => <label key={f.id} className="tick"><input type="checkbox" checked={facts.includes(f.id)} onChange={() => setFacts(facts.includes(f.id) ? facts.filter((x) => x !== f.id) : [...facts, f.id])} /> {f.text}</label>)}</fieldset>
      <ol className="path" aria-live="polite">
        {roads.map((r, i) => (
          <li key={r.id} className={facts.length && !i ? 'is-now' : ''}>
            <h3>{r.name}</h3>
            <p><strong>You gain.</strong> {r.gain}</p><p><strong>It costs.</strong> {r.cost}</p><p><strong>Change direction when.</strong> {r.change}</p>
            {r.because.map((b) => <p className="note" key={b}>{b}</p>)}
          </li>
        ))}
      </ol>
      <p className="note">This sorts your own facts with simple weights. Talk to someone who knows your situation before you decide.</p>
    </section>
  )
}
