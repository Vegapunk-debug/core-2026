import '../styles/lab.css'
import '../styles/journey.css'
import { createRoot } from 'react-dom/client'
import { arrive, openPage } from '../page.ts'
import { YourData, usePersonal } from '../personal.tsx'
import { Path } from './path.tsx'
import { Picks } from './picks.tsx'
import { Next } from './next.tsx'
import { Projects } from './projects.tsx'
import { Private } from './private.tsx'

openPage('journey')

function Page() {
  const { me, change, blocked } = usePersonal()
  return (
    <>
      <Path />
      <Picks />
      <Next me={me} />
      <Projects />
      <Private me={me} change={change} />
      <YourData me={me} blocked={blocked} />
    </>
  )
}

createRoot(document.getElementById('app')!).render(<Page />)
arrive()
