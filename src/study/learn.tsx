import '../styles/lab.css'
import '../styles/learn.css'
import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import { usePersonal } from '../personal.tsx'
import { SkillMap } from './map.tsx'

function Learn() {
  const { me } = usePersonal(), [chosen, setChosen] = useState('maths')
  return (
    <section aria-labelledby="skills-h">
      <h2 id="skills-h">Twelve skills, and how they connect</h2>
      <p>Drag to turn the map. Orange shows how far you are, and the lines show what each skill needs first.</p>
      <SkillMap me={me} chosen={chosen} choose={setChosen} />
    </section>
  )
}

export const mountLearn = (host: HTMLElement) => createRoot(host).render(<Learn />)
