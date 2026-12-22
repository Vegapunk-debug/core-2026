import { useState } from 'react'
import type { Change, Personal } from '../store.ts'
import { MEASURES, scoreIdea } from './score.ts'

const middle = () => Object.fromEntries(MEASURES.map((m) => [m.id, 3]))

export function Scorer({ me, change }: { me: Personal; change: (next: Change) => void }) {
  const [name, setName] = useState(''), [answers, setAnswers] = useState<Record<string, number>>(middle)
  const { score, lines, blocker, next } = scoreIdea(answers), title = name.trim()
  const keep = () => { change((now) => ({ ideas: [...now.ideas.filter((i) => i.name !== title), { name: title, answers }] })) }
  const ranked = me.ideas.map((i) => ({ ...i, score: scoreIdea(i.answers).score })).sort((a, b) => b.score - a.score)
  return (
    <section aria-labelledby="score-h">
      <h2 id="score-h">Score an idea honestly</h2>
      <div className="bench">
        <div>
          <label className="stack"><strong>Idea</strong><input type="text" value={name} placeholder="One line, in plain words" onChange={(e) => setName(e.target.value)} /></label>
          {MEASURES.map((m) => (
            <fieldset key={m.id} className="scale"><legend>{m.ask}</legend>
              <div>{[1, 2, 3, 4, 5].map((v) => <label key={v}><input type="radio" name={m.id} checked={answers[m.id] === v} onChange={() => setAnswers({ ...answers, [m.id]: v })} /><span>{v}</span></label>)}</div>
              <p className="ends"><span>{m.low}</span><span>{m.high}</span></p>
            </fieldset>
          ))}
        </div>
        <div className="verdict">
          <p className="huge" aria-live="polite">{score}<span> of 100</span></p>
          {blocker ? <p className="warning">{blocker}</p> : null}
          <p className="answer">{next}</p>
          <ul className="bullets">{lines.map((l) => <li key={l}>{l}</li>)}</ul>
          <div className="row"><button type="button" disabled={!title} onClick={keep}>Save this idea</button>{title ? null : <span>Name it to save it</span>}</div>
          {ranked.length ? <><h3>Your ideas</h3><ul className="levels">{ranked.map((i) => <li key={i.name}><span>{i.score}, {i.name}</span><span className="row"><button type="button" onClick={() => { setName(i.name); setAnswers(i.answers) }}>Open</button><button type="button" aria-label={`Remove ${i.name}`} onClick={() => change((now) => ({ ideas: now.ideas.filter((x) => x.name !== i.name) }))}>Remove</button></span></li>)}</ul></> : null}
          <p className="note">The weights are this site's judgement. The score helps you compare ideas. It does not predict success.</p>
        </div>
      </div>
    </section>
  )
}
