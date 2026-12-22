import '../styles/lab.css'
import { createRoot } from 'react-dom/client'
import { arrive, openPage } from '../page.ts'
import { LABS } from './labs.ts'

openPage('lab')

function Page() {
  return (
    <>
      <nav className="contents" aria-label="Experiments">{LABS.map((l) => <a key={l.id} href={`#${l.id}`}>{l.name}</a>)}</nav>
      {LABS.map(({ id, name, question, plain, simplified, Work }) => (
        <section className="lab" id={id} key={id} aria-labelledby={`${id}-h`}>
          <h2 id={`${id}-h`}>{question}</h2>
          <p className="lead">{plain}</p>
          <Work />
          <p className="note"><strong>{name}, simplified.</strong> {simplified}</p>
        </section>
      ))}
    </>
  )
}

createRoot(document.getElementById('app')!).render(<Page />)
arrive()
