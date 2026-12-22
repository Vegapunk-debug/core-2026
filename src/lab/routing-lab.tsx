import { useState } from 'react'
import { Bar, Field, Slide, type LabInfo } from './frame.tsx'
import { EXPERTS, route, workload } from './routing.ts'

function Work() {
  const [text, setText] = useState('Why does print(total) show 42% when the shop sold 7 apples ?'), [use, setUse] = useState(1), [at, setAt] = useState(2)
  const routes = route(text, use), now = routes[Math.min(at, routes.length - 1)], load = workload(routes), busy = Math.max(1, ...load)
  return (
    <div className="bench">
      <div>
        <Field label="Your sentence">{(id) => <textarea id={id} value={text} onChange={(e) => setText(e.target.value)} />}</Field>
        <Slide label="Experts used for each word" value={use} min={1} max={4} onChange={setUse} />
        <h3>Work done by each expert</h3>
        <ul className="shares">{EXPERTS.map((e, i) => <Bar key={e} name={e} share={load[i] / busy} note={`${load[i]} ${load[i] === 1 ? 'word' : 'words'}`} />)}</ul>
      </div>
      <div aria-live="polite">
        {now ? (
          <>
            <p className="pieces" role="group" aria-label="Choose a word">{routes.map((r, i) => <button type="button" className="piece" key={i} aria-pressed={r === now} onClick={() => setAt(i)}>{r.word}</button>)}</p>
            <p className="answer">“{now.word}” goes to {now.used.map((u) => EXPERTS[u].toLowerCase()).join(' and ')}</p>
            <ul className="shares">{EXPERTS.map((e, i) => <Bar key={e} name={e} share={now.shares[i]} strong={now.used.includes(i)} />)}</ul>
            <p>{use} of 4 experts work on each word, so {Math.round((1 - use / 4) * 100)}% of the specialist part rests.</p>
          </>
        ) : <p className="answer">Write a sentence to begin</p>}
      </div>
    </div>
  )
}

export const routingLab: LabInfo = { id: 'experts', name: 'Mixture of experts', question: 'Why switch off most of a model?', plain: 'A router sends each word to a few specialists and lets the others rest. The model can know more without costing more for each word.', simplified: 'These four specialists have names and rules written by hand. In a real model both are learned, and their roles are rarely this tidy.', Work }
