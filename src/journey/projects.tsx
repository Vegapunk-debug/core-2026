import ideas from '../../data/founder/opportunities.json'
import projects from '../../data/journey/projects.json'
import { SKILLS } from '../study/skills.ts'

export function Projects() {
  return (
    <section aria-labelledby="projects-h">
      <h2 id="projects-h">Three projects worth finishing</h2>
      <p>Each one practises skills from the map and tests one of the fifteen problems, so a single project counts three times.</p>
      <div className="thirds">
        {projects.map((p) => (
          <div key={p.id}>
            <p className="pick">{p.name}</p>
            <p>{p.build}</p>
            <h3>How you will know it is good</h3><p>{p.proof}</p>
            <h3>Skills</h3><p>{p.skills.map((id) => SKILLS.find((s) => s.id === id)!.name).join(', ')}</p>
            <h3>Starts from</h3><p><a href="./founder.html#ideas-h">{ideas.find((i) => i.id === p.idea)!.name}</a></p>
            <p className="note">Our estimate is {p.weeks} weeks at about ten hours a week.</p>
          </div>
        ))}
      </div>
    </section>
  )
}
