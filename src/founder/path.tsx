import steps from '../../data/founder/path.json'
import type { Change, Personal } from '../store.ts'

export function Path({ me, change }: { me: Personal; change: (next: Change) => void }) {
  const now = steps.findIndex((s) => !me.done.includes(`path-${s.id}`))
  return (
    <section aria-labelledby="path-h">
      <h2 id="path-h">Nine steps, in this order</h2>
      <p>{now < 0 ? 'All nine are done. Return to the first when you start something new.' : `Your next step: ${steps[now].name.toLowerCase()}.`} Each has a test that tells you when to move on.</p>
      <ol className="path">
        {steps.map((s, i) => {
          const id = `path-${s.id}`, done = me.done.includes(id)
          return (
            <li key={s.id} className={done ? 'is-done' : i === now ? 'is-now' : ''}>
              <h3>{s.name}</h3><p>{s.do}</p>
              <label className="tick"><input type="checkbox" checked={done} onChange={() => change((now) => ({ done: done ? now.done.filter((d) => d !== id) : [...now.done, id] }))} /> {s.done}</label>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
