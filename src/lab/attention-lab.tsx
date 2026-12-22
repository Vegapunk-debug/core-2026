import { useState } from 'react'
import { attend, type Token } from './attention.ts'
import { Bar, type LabInfo } from './frame.tsx'

const START: Token[] = [
  { word: 'dog', seeks: [0, 1], offers: [3, 0], carries: 10 },
  { word: 'barked', seeks: [2, 0], offers: [0, 2], carries: 20 },
  { word: 'at', seeks: [1, 1], offers: [0, 0], carries: 0 },
  { word: 'postman', seeks: [0, 2], offers: [2, 0], carries: 30 },
]

function Work() {
  const [tokens, setTokens] = useState(START), [from, setFrom] = useState(1), [back, setBack] = useState(false)
  const { scores, shares, mixed } = attend(tokens, from, back)
  const edit = (i: number, change: Partial<Token>) => setTokens(tokens.map((t, k) => (k === i ? { ...t, ...change } : t)))
  const cell = (i: number, key: 'seeks' | 'offers', at: 0 | 1, label: string) => (
    <input type="number" step="0.5" aria-label={`${tokens[i].word} ${label}`} value={tokens[i][key][at]} onChange={(e) => { const pair: [number, number] = [...tokens[i][key]]; pair[at] = Number(e.target.value); edit(i, { [key]: pair }) }} />
  )
  return (
    <div className="bench">
      <div>
        <div className="scroller"><table className="small">
          <thead><tr><th>Word</th><th colSpan={2}>Looks for: thing, action</th><th colSpan={2}>Offers: thing, action</th></tr></thead>
          <tbody>{tokens.map((t, i) => <tr key={i}><td><input aria-label={`Word ${i + 1}`} value={t.word} onChange={(e) => edit(i, { word: e.target.value })} /></td><td>{cell(i, 'seeks', 0, 'looks for thing')}</td><td>{cell(i, 'seeks', 1, 'looks for action')}</td><td>{cell(i, 'offers', 0, 'offers thing')}</td><td>{cell(i, 'offers', 1, 'offers action')}</td></tr>)}</tbody>
        </table></div>
        <label className="tick"><input type="checkbox" checked={back} onChange={(e) => setBack(e.target.checked)} /> Look only at earlier words, as a chatbot does while writing</label>
        <button type="button" onClick={() => setTokens(START)}>Reset the numbers</button>
      </div>
      <div aria-live="polite">
        <p className="pieces" role="group" aria-label="Choose the word that is looking">{tokens.map((t, i) => <button type="button" className="piece" key={i} aria-pressed={i === from} onClick={() => setFrom(i)}>{t.word || '?'}</button>)}</p>
        <p className="answer">“{tokens[from].word}” looks mostly at “{tokens[shares.indexOf(Math.max(...shares))].word}”</p>
        <ul className="shares">{tokens.map((t, i) => <Bar key={i} name={t.word} share={shares[i]} strong={shares[i] === Math.max(...shares)} />)}</ul>
        <p>Match scores: {scores.map((s) => (Number.isFinite(s) ? s.toFixed(2) : 'hidden')).join(', ')}. If the words carry {tokens.map((t) => t.carries).join(', ')}, the mixed result is {mixed.toFixed(1)}.</p>
      </div>
    </div>
  )
}

export const attentionLab: LabInfo = { id: 'attention', name: 'Attention', question: 'How does a word know what it refers to?', plain: 'Each word looks for something and offers something. Where they match, attention flows. Change a number and the shares move at once.', simplified: 'You set two numbers for each word here. A trained model learns thousands, and does this many times side by side.', Work }
