import type { Personal } from '../store.ts'
import { SKILLS, nextSkills, progressOf } from '../study/skills.ts'

export function Next({ me }: { me: Personal }) {
  const list = nextSkills(me)
  return (
    <section aria-labelledby="next-h">
      <h2 id="next-h">{list.length ? 'The next five skills' : 'Every skill on the map is finished'}</h2>
      <p>{list.length ? 'Chosen from your progress on the Study page. A skill never comes before the ones it needs.' : 'Choose a project below and go deeper.'}</p>
      <ol className="path">
        {list.map((s, i) => (
          <li key={s.id} className={i ? '' : 'is-now'}>
            <h3><a href="./study.html#learn">{s.name}</a></h3>
            <p>{s.plain}</p>
            <p>{Math.round(progressOf(s, me) * 100)}% done.{s.needs.length ? ` Needs ${s.needs.map((n) => SKILLS.find((k) => k.id === n)!.name).join(' and ')}.` : ''}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
