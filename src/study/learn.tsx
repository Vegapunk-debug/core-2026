import '../styles/lab.css'
import '../styles/learn.css'
import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import { usePersonal } from '../personal.tsx'
import { SkillDetail } from './detail.tsx'
import { SkillMap } from './map.tsx'
import { SKILLS } from './skills.ts'
import { Quiz } from './quiz.tsx'
import { Cards } from './cards.tsx'
import { Papers } from './papers.tsx'
import { Interview } from './interview.tsx'

function Learn() {
  const { me, change, blocked } = usePersonal(), [chosen, setChosen] = useState('maths'), skill = SKILLS.find((s) => s.id === chosen)!
  return (
    <>
      <section aria-labelledby="skills-h">
        <h2 id="skills-h">Twelve skills, and how they connect</h2>
        <p>Drag to turn the map. Orange shows how far you are, and the lines show what each skill needs first.</p>
        <SkillMap me={me} chosen={chosen} choose={setChosen} />
        <SkillDetail key={chosen} skill={skill} me={me} change={change} choose={setChosen} />
        {blocked ? <p role="alert">This browser is blocking saved data. Export a copy before you leave.</p> : null}
      </section>
      <Quiz key={`quiz-${chosen}`} skill={skill} />
      <Cards me={me} change={change} />
      <Papers me={me} change={change} />
      <Interview me={me} change={change} />
    </>
  )
}

export const mountLearn = (host: HTMLElement) => createRoot(host).render(<Learn />)
