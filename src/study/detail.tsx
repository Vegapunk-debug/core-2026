import type { Change, Personal } from '../store.ts'
import { SKILLS, checkId, projectId, type Skill } from './skills.ts'

export function SkillDetail({ skill, me, change, choose }: { skill: Skill; me: Personal; change: (next: Change) => void; choose: (id: string) => void }) {
  const tick = (id: string, text: string) => (
    <label className="tick"><input type="checkbox" checked={me.done.includes(id)} onChange={(e) => { const on = e.target.checked; change((now) => ({ done: on ? [...now.done, id] : now.done.filter((d) => d !== id) })) }} /> {text}</label>
  )
  const leads = SKILLS.filter((s) => (s.needs as string[]).includes(skill.id))
  const jump = (list: Skill[]) => list.length ? <span className="row">{list.map((s) => <button type="button" key={s.id} onClick={() => choose(s.id)}>{s.name}</button>)}</span> : 'Nothing. You can start here.'
  return (
    <div className="bench skill" aria-live="polite">
      <div>
        <p className="title">{skill.name}</p>
        <p className="answer">{skill.plain}</p>
        <h3>Learn first</h3>{jump(SKILLS.filter((s) => (skill.needs as string[]).includes(s.id)))}
        {leads.length ? <><h3>Leads to</h3>{jump(leads)}</> : null}
      </div>
      <div>
        <h3>Best free resources</h3>
        <ul className="bullets">{skill.resources.map((r) => <li key={r.url}><a href={r.url} rel="noreferrer">{r.name}</a></li>)}</ul>
        <h3>Practise</h3>
        <ul className="bullets">{skill.exercises.map((e) => <li key={e}>{e}</li>)}</ul>
        <h3>Build</h3>{tick(projectId(skill), skill.project)}
        <h3>You have mastered it when</h3>{tick(checkId(skill), skill.check)}
      </div>
    </div>
  )
}
