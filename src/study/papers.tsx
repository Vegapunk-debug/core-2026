import papers from '../../data/study/papers.json'
import type { Change, Personal } from '../store.ts'
import { SKILLS } from './skills.ts'

const month = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export function Papers({ me, change }: { me: Personal; change: (next: Change) => void }) {
  const read = papers.filter((p) => me.done.includes(`paper-${p.id}`)).length
  return (
    <section aria-labelledby="papers-h">
      <h2 id="papers-h">Fourteen papers, oldest first</h2>
      <p>Read each one with its question in mind. Three passes work well: headings first, then the figures, then the details. You have read {read} of {papers.length}.</p>
      <ol className="papers">
        {[...papers].sort((a, b) => a.date.localeCompare(b.date)).map((p) => {
          const id = `paper-${p.id}`, done = me.done.includes(id)
          return (
            <li key={p.id} className={done ? 'is-done' : ''}>
              <p className="figure">{month.format(new Date(p.date))}</p>
              <div><p className="answer">{p.question}</p><p><a href={p.url} rel="noreferrer">{p.title}</a></p></div>
              <div><p><strong>Look for.</strong> {p.look}</p><p className="note">Helps with {SKILLS.find((s) => s.id === p.skill)!.name}</p>
                <label className="tick"><input type="checkbox" checked={done} onChange={() => change((now) => ({ done: done ? now.done.filter((d) => d !== id) : [...now.done, id] }))} /> I can explain it<span className="sr">: {p.title}</span></label></div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
