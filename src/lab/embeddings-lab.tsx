import { useMemo, useState } from 'react'
import { embed, nearest } from './embeddings.ts'
import { Bar, Field, Slide, type LabInfo } from './frame.tsx'

const TEXT = 'The cat drinks milk. The dog drinks water. The cat chases mice. The dog chases balls.\nThe king rules land. The queen rules land. The king wears gold. The queen wears silver.\nThe train leaves London. The bus leaves Paris. The train carries people. The bus carries people.'

function Work() {
  const [text, setText] = useState(TEXT), [reach, setReach] = useState(1), [word, setWord] = useState('king')
  const vectors = useMemo(() => embed(text, reach), [text, reach])
  const names = [...vectors.keys()], now = vectors.has(word) ? word : (names[0] ?? ''), close = nearest(vectors, now)
  return (
    <div className="bench">
      <div>
        <Field label="Text to learn from">{(id) => <textarea id={id} value={text} onChange={(e) => setText(e.target.value)} />}</Field>
        <Slide label="Words to look at on each side" value={reach} min={1} max={4} onChange={setReach} />
        <Field label="Word">{(id) => <select id={id} value={now} onChange={(e) => setWord(e.target.value)}>{names.map((n) => <option key={n}>{n}</option>)}</select>}</Field>
      </div>
      <div aria-live="polite">
        <p className="answer">{close.length ? `“${now}” is used most like “${close[0].word}”` : 'Nothing is used in a similar way yet'}</p>
        <ul className="shares">{close.map((c, i) => <Bar key={c.word} name={c.word} share={c.score} strong={!i} />)}</ul>
        <p>Each word became a list of {names.length} numbers, one for every word in your text.</p>
      </div>
    </div>
  )
}

export const embeddingsLab: LabInfo = { id: 'embeddings', name: 'Embeddings', question: 'How can a word become numbers?', plain: 'Words that appear beside the same neighbours get similar numbers. Nobody tells the computer that a king and a queen are alike.', simplified: 'This counts neighbours directly. Trained models learn a shorter and richer list of numbers, from far more text.', Work }
