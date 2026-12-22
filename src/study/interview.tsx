import { useState } from 'react'
import questions from '../../data/study/interview.json'
import type { Change, Personal } from '../store.ts'

const KINDS = { coding: 'Coding', ml: 'Machine learning', llm: 'Language models', design: 'System design', people: 'You' }
type Kind = keyof typeof KINDS

export function Interview({ me, change }: { me: Personal; change: (next: Change) => void }) {
  const [kind, setKind] = useState<Kind>('coding'), [at, setAt] = useState(0), [open, setOpen] = useState(false)
  const list = questions.filter((q) => q.kind === kind), q = list[at % list.length], id = `interview-${q.id}`, done = me.done.includes(id)
  const go = (k: Kind, i: number) => { setKind(k); setAt(i); setOpen(false) }
  return (
    <section aria-labelledby="talk-h">
      <h2 id="talk-h">Answer out loud</h2>
      <p>Speak for two minutes before you look. These are practice questions written for this site, not questions from any company.</p>
      <div className="row" role="group" aria-label="Kind of question">{(Object.keys(KINDS) as Kind[]).map((k) => <button type="button" key={k} aria-pressed={k === kind} onClick={() => go(k, 0)}>{KINDS[k]}</button>)}</div>
      <div className="bench">
        <div><p className="title ask-aloud">{q.ask}</p></div>
        <div>
          {open ? <><h3>A good answer</h3><p className="answer" role="status">{q.good}</p></> : null}
          <div className="row">
            {open ? null : <button type="button" onClick={() => setOpen(true)}>Show what a good answer covers</button>}
            <button type="button" onClick={() => go(kind, (at + 1) % list.length)}>Next question</button>
          </div>
          <label className="tick"><input type="checkbox" checked={done} onChange={() => change((now) => ({ done: done ? now.done.filter((d) => d !== id) : [...now.done, id] }))} /> I answered this well</label>
          <p>{questions.filter((x) => me.done.includes(`interview-${x.id}`)).length} of {questions.length} answered well.</p>
        </div>
      </div>
    </section>
  )
}
