import { useState } from 'react'
import { Field, Slide, type LabInfo } from './frame.tsx'
import { encode, learnMerges } from './tokenizer.ts'

function Work() {
  const [learn, setLearn] = useState('low lower lowest\nslow slower slowest\nnew newer newest\nwide wider widest')
  const [text, setText] = useState('the newest and slowest is widest')
  const [joins, setJoins] = useState(12)
  const merges = learnMerges(learn, joins), pieces = encode(text, merges)
  return (
    <div className="bench">
      <div>
        <Field label="Text to learn from">{(id) => <textarea id={id} value={learn} onChange={(e) => setLearn(e.target.value)} />}</Field>
        <Field label="Text to cut up">{(id) => <input id={id} value={text} onChange={(e) => setText(e.target.value)} />}</Field>
        <Slide label="Joins allowed" value={joins} min={0} max={40} onChange={setJoins} />
      </div>
      <div aria-live="polite">
        <p className="answer">{pieces.length} pieces</p>
        <p className="pieces">{pieces.map((p, i) => <span key={i} className={p.endsWith('_') ? 'piece end' : 'piece'}>{p.replace('_', '') || '.'}</span>)}</p>
        <p>Pairs it joined, in order: {merges.length ? merges.map((m) => m.join('').replace('_', ' (end)')).join(', ') : 'none yet'}.</p>
      </div>
    </div>
  )
}

export const tokenizerLab: LabInfo = { id: 'tokenizer', name: 'Tokenizer', question: 'How does AI cut up words?', plain: 'A language model does not read letters or whole words. It reads pieces, learned by joining the pairs that appear together most often.', simplified: 'Real tokenizers use the same idea with huge amounts of text and up to a few hundred thousand pieces. A dot marks a piece that only ends a word.', Work }
