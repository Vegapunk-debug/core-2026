import { useState } from 'react'
import { Bar, Field, Slide, type LabInfo } from './frame.tsx'
import { chances, draw, type Choice } from './sampling.ts'

const read = (text: string): Choice[] => text.split('\n').map((l) => l.match(/^\s*(.+?)\s*[:=]\s*(-?\d+(?:\.\d+)?)\s*$/)).filter((m) => m !== null).map((m) => ({ word: m[1], score: Number(m[2]) }))

function Work() {
  const [text, setText] = useState('tea: 4\ncoffee: 3.6\nwater: 2.5\nsoup: 1\npaint: -2'), [heat, setHeat] = useState(1), [top, setTop] = useState(100), [drawn, setDrawn] = useState<string[]>([])
  const options = chances(read(text), heat, top / 100)
  return (
    <div className="bench">
      <div>
        <Field label="Next words and their scores">{(id) => <textarea id={id} value={text} onChange={(e) => { setText(e.target.value); setDrawn([]) }} />}</Field>
        <Slide label="Temperature" value={heat} min={0.1} max={3} step={0.1} show={(v) => v.toFixed(1)} onChange={(v) => { setHeat(v); setDrawn([]) }} />
        <Slide label="Keep the most likely" value={top} min={10} max={100} step={5} show={(v) => `${v}%`} onChange={(v) => { setTop(v); setDrawn([]) }} />
        <button type="button" disabled={!options.length} onClick={() => setDrawn(Array.from({ length: 100 }, () => draw(options, Math.random)))}>Write the next word 100 times</button>
      </div>
      <div aria-live="polite">
        <p className="answer">Every morning she drinks a cup of {drawn[0] ?? '...'}</p>
        <ul className="shares">{options.map((o, i) => <Bar key={o.word} name={o.word} share={o.share} strong={!i} note={o.kept ? `${Math.round(o.share * 100)}%` : 'removed'} />)}</ul>
        {drawn.length ? <p>Out of 100: {options.filter((o) => o.kept).map((o) => `${o.word} ${drawn.filter((d) => d === o.word).length}`).join(', ')}.</p> : null}
      </div>
    </div>
  )
}

export const samplingLab: LabInfo = { id: 'sampling', name: 'Sampling', question: 'Why does it answer differently each time?', plain: 'A model gives every possible next word a score, then picks by chance. Temperature decides how adventurous the pick is.', simplified: 'You write the scores here. A model works them out for its whole vocabulary before every single piece of text.', Work }
