import { useState } from 'react'
import type { Change, Personal } from '../store.ts'
import { dayOf, queue, review } from './repeat.ts'
import { SKILLS, cardIds } from './skills.ts'

const ALL = SKILLS.flatMap((s) => s.cards.map((c, i) => ({ id: cardIds(s)[i], skill: s.name, ...c })))

export function Cards({ me, change }: { me: Personal; change: (next: Change) => void }) {
  const today = dayOf(new Date()), [list, setList] = useState(() => queue(ALL.map((c) => c.id), me.cards, today)), [open, setOpen] = useState(false)
  const card = ALL.find((c) => c.id === list[0]), learned = ALL.filter((c) => (me.cards[c.id]?.step ?? 0) > 0).length
  const answer = (knew: boolean) => {
    const id = list[0]
    change((now) => ({ cards: { ...now.cards, [id]: review(now.cards[id], knew, today) } }))
    setList(list.slice(1))
    setOpen(false)
  }
  const next = Object.values(me.cards).map((c) => c.due).filter((d) => d > today).sort()[0]
  return (
    <section aria-labelledby="cards-h">
      <h2 id="cards-h">A few minutes of memory</h2>
      <p>Cards you remember come back after 1, 3, 7, 14, 30 and 60 days. Cards you forget come back tomorrow.</p>
      {card ? (
        <div className="flash">
          <p>{card.skill}, {list.length} left today</p>
          <p className="title">{card.ask}</p>
          {open ? <><p className="answer" role="status">{card.answer}</p><div className="row"><button type="button" autoFocus onClick={() => answer(true)}>I knew it</button><button type="button" onClick={() => answer(false)}>I forgot</button></div></> : <div className="row"><button type="button" onClick={() => setOpen(true)}>Show the answer</button></div>}
        </div>
      ) : (
        <div className="flash">
          <p className="title">Done for today</p>
          <p>{next ? `The next card returns on ${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' }).format(new Date(`${next}T12:00`))}.` : 'There is nothing waiting.'}</p>
          {learned < ALL.length ? <div className="row"><button type="button" onClick={() => setList(queue(ALL.map((c) => c.id), me.cards, today))}>Learn a few more</button></div> : null}
        </div>
      )}
      <p>{learned} of {ALL.length} cards remembered.</p>
    </section>
  )
}
