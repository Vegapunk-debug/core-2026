import { useState } from 'react'
import { Field, type LabInfo } from './frame.tsx'
import { answer, search } from './retrieval.ts'

const NOTES = 'The library opens at nine. It closes at six on weekdays and at two on Saturdays.\nA lost card costs five euros to replace. Bring some form of identification.\nStudy rooms can be booked for two hours. Groups of three or more have priority.\nBooks can be renewed twice unless another reader has asked for them.'

function Work() {
  const [text, setText] = useState(NOTES), [ask, setAsk] = useState('When does the library close?')
  const notes = text.split('\n').map((l) => l.trim()).filter(Boolean), found = search(notes, ask), reply = answer(notes, ask)
  return (
    <div className="bench">
      <div>
        <Field label="Notes, one on each line">{(id) => <textarea id={id} rows={9} value={text} onChange={(e) => setText(e.target.value)} />}</Field>
        <Field label="Question">{(id) => <input id={id} value={ask} onChange={(e) => setAsk(e.target.value)} />}</Field>
        <div className="row"><button type="button" onClick={() => setAsk('How much is a lost card?')}>Try a lost card</button><button type="button" onClick={() => setAsk('Who designed the building?')}>Try something missing</button></div>
      </div>
      <div aria-live="polite">
        <p className="answer">{reply.text}</p>
        <p>{reply.from === null ? 'No note shares a useful word with the question, so it does not guess.' : `Taken from note ${reply.from + 1}.`}</p>
        <ol className="found">{found.map((f) => <li key={f.index}><strong>Note {f.index + 1}</strong>, score {f.score.toFixed(2)}, matched on: {f.matched.join(', ')}<p>{notes[f.index]}</p></li>)}</ol>
      </div>
    </div>
  )
}

export const retrievalLab: LabInfo = { id: 'retrieval', name: 'Retrieval', question: 'Can it look things up first?', plain: 'Instead of answering from memory, the system finds the right note and answers from that. Change a note and the answer changes with it.', simplified: 'This matches word beginnings and quotes a sentence. Real systems compare meaning, and a language model writes the reply, so they can still misread a source.', Work }
