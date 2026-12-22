import '../styles/lab.css'
import '../styles/journey.css'
import { createRoot } from 'react-dom/client'
import { openPage } from '../page.ts'
import { YourData, usePersonal } from '../personal.tsx'
import { Path } from './path.tsx'
import { Picks } from './picks.tsx'
import { Next } from './next.tsx'
import { Projects } from './projects.tsx'

openPage('journey')

function Page() {
  const { me, blocked } = usePersonal()
  return (
    <>
      <Path />
      <Picks />
      <Next me={me} />
      <Projects />
      <YourData me={me} blocked={blocked} />
    </>
  )
}

createRoot(document.getElementById('app')!).render(<Page />)
