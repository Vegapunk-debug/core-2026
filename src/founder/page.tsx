import '../styles/lab.css'
import '../styles/founder.css'
import { createRoot } from 'react-dom/client'
import { arrive, openPage } from '../page.ts'
import { YourData, usePersonal } from '../personal.tsx'
import { Path } from './path.tsx'
import { Scorer } from './scorer.tsx'
import { Opportunities } from './opportunities.tsx'
import { Calculators } from './calculators.tsx'
import { Decision } from './decision.tsx'

openPage('founder')

function Page() {
  const { me, change, blocked } = usePersonal()
  return (
    <>
      <Path me={me} change={change} />
      <Scorer me={me} change={change} />
      <Opportunities />
      <Calculators />
      <Decision />
      <YourData me={me} blocked={blocked} />
    </>
  )
}

createRoot(document.getElementById('app')!).render(<Page />)
arrive()
