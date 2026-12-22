import { useRef } from 'react'
import story from '../../data/story.json'
import { EVENTS, formatDate } from '../events.ts'
import { Source } from './panel.tsx'

/** The real events behind one scene. A dialog keeps the scene in place, and Escape closes it. */
export function History({ scene, name }: { scene: string; name: string }) {
  const box = useRef<HTMLDialogElement>(null), ids = (story as Record<string, string[]>)[scene]
  if (!ids) return null
  const events = ids.map((id) => EVENTS.find((e) => e.id === id)!)
  return (
    <>
      <button type="button" className="history-open" aria-haspopup="dialog" onClick={() => box.current?.showModal()}>See the real history</button>
      <dialog ref={box} className="history" aria-label={`${name}: the real history`} data-lenis-prevent onClick={(e) => { if (e.target === box.current) box.current.close() }}>
        <div>
          <p className="history-top"><span>{events[0].date.slice(0, 4)} to {events.at(-1)!.date.slice(0, 4)}</span><button type="button" onClick={() => box.current?.close()}>Close</button></p>
          <ol>
            {events.map((e) => (
              <li key={e.id}>
                <p>{formatDate(e)}</p>
                <h3>{e.title}</h3>
                <p>{e.summary}</p>
                <p><strong>Why it matters.</strong> {e.impact}</p>
                <p className="note">{e.vendorClaim ? 'Includes company claims. ' : ''}Source: {e.sources.map((s, i) => <span key={s.url}>{i ? ', ' : ''}<Source url={s.url} kind={s.kind} /></span>)}</p>
              </li>
            ))}
          </ol>
        </div>
      </dialog>
    </>
  )
}
