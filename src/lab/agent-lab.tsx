import { useEffect, useState } from 'react'
import { readPrices, runAgent } from './agent.ts'
import { Field, Slide, type LabInfo } from './frame.tsx'

const KIND = { think: 'Plan', use: 'Use a tool', see: 'Look at the result', done: 'Finished', stop: 'Stopped' }

function Work() {
  const [list, setList] = useState('notebook: 4\npen: 1.5\nlamp: 22'), [ask, setAsk] = useState('Buy 3 notebooks and 2 pens'), [budget, setBudget] = useState(20), [limit, setLimit] = useState(5), [shown, setShown] = useState(99)
  const steps = runAgent(ask, readPrices(list), budget, limit)
  useEffect(() => {
    if (shown >= steps.length) return
    const t = setTimeout(() => setShown(shown + 1), 650)
    return () => clearTimeout(t)
  }, [shown, steps.length])
  return (
    <div className="bench">
      <div>
        <Field label="Request">{(id) => <input id={id} value={ask} onChange={(e) => setAsk(e.target.value)} />}</Field>
        <Field label="Price list, its first tool">{(id) => <textarea id={id} value={list} onChange={(e) => setList(e.target.value)} />}</Field>
        <Slide label="Budget" value={budget} min={0} max={60} onChange={setBudget} />
        <Slide label="Tool uses allowed" value={limit} min={1} max={8} onChange={setLimit} />
        <button type="button" onClick={() => setShown(1)}>Run it step by step</button>
      </div>
      <ol className="steps-log" aria-live="polite">
        {steps.slice(0, shown).map((s, i) => <li key={i} className={s.kind}><strong>{KIND[s.kind]}</strong><p>{s.text}</p></li>)}
      </ol>
    </div>
  )
}

export const agentLab: LabInfo = { id: 'agent', name: 'Agent loop', question: 'What makes something an agent?', plain: 'It plans, uses a tool, looks at what came back, and decides again. Lower the budget or remove a price to see where it stops.', simplified: 'The plan follows fixed rules here. In a real agent a language model writes each step, which makes it flexible and also less predictable.', Work }
