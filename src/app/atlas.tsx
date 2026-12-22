import { useEffect, useRef } from 'react'
import axes from '../../data/atlas.json'
import type { World } from '../world/world.ts'
import { Glossary } from './glossary.tsx'
import { Panel } from './panel.tsx'
import { poke, play, usePlay } from './store.ts'

const all = axes.flatMap((a) => a.entries.map((e) => ({ ...e, axis: a })))

export function Atlas({ world }: { world: World | null }) {
  const { type } = usePlay(), chosen = all.find((e) => e.id === type) ?? all[0]
  const related = all.filter((e) => chosen.related.includes(e.id) || e.related.includes(chosen.id))
  const article = useRef<HTMLElement>(null)
  const pick = (id: string) => {
    play.type = id
    poke()
    // On a phone the answer is far from the button, so bring it into view.
    if (innerWidth <= 860) requestAnimationFrame(() => article.current?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }))
  }
  useEffect(() => { world?.focusOn(type ? `type-${type}` : null) }, [type, world])
  useEffect(() => () => { play.type = null }, [])
  return (
    <Panel title="Every kind of AI" lead="People mix these up because they answer four different questions. One product sits in all four rows at once." world={world} prefix="type-" onPick={pick}>
      <div className="split">
        <div className="axes">
          {axes.map((a) => (
            <section key={a.id}>
              <h2 className="axis">{a.name}</h2>
              <p className="note">{a.note}</p>
              <div className="row">{a.entries.map((e) => <button type="button" key={e.id} aria-pressed={e.id === chosen.id} onClick={() => pick(e.id)}>{e.name}</button>)}</div>
            </section>
          ))}
        </div>
        <article ref={article} aria-live="polite">
          <p>{chosen.axis.name}{chosen.status ? `. Status: ${chosen.status.toLowerCase()}` : ''}</p>
          <h2>{chosen.name}</h2>
          <p className="lead">{chosen.what}</p>
          <dl className="facts">
            <dt>Everyday example</dt><dd>{chosen.example}</dd>
            <dt>How it works</dt><dd>{chosen.how}</dd>
            <dt>Good at</dt><dd>{chosen.strengths}</dd>
            <dt>Weak at</dt><dd>{chosen.limits}</dd>
          </dl>
          <div className="row"><span>Connected to</span>{related.map((e) => <button type="button" key={e.id} onClick={() => pick(e.id)}>{e.name}</button>)}</div>
        </article>
      </div>
      <Glossary />
    </Panel>
  )
}
