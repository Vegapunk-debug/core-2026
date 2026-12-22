import '../fonts'
import '../styles/lab.css'
import '../styles/founder.css'
import { createRoot } from 'react-dom/client'
import { mountHeader } from '../header.ts'
import { YourData, usePersonal } from '../personal.tsx'
import { Path } from './path.tsx'
import { Scorer } from './scorer.tsx'
import { Opportunities } from './opportunities.tsx'
import { Calculators } from './calculators.tsx'
import { Decision } from './decision.tsx'

mountHeader('founder')

function Page() {
  const { me, change, blocked } = usePersonal()
  return (
    <>
      <h1>Find out in 30 days if anyone will pay</h1>
      <p className="lead">Most ideas fail because nobody needed them, not because the code was bad. This page helps you find that out early and cheaply.</p>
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
