import { useState } from 'react'
import words from '../../data/glossary.json'

export function Glossary() {
  const [find, setFind] = useState(''), need = find.trim().toLowerCase()
  const shown = words.filter((w) => `${w.word} ${w.means}`.toLowerCase().includes(need))
  return (
    <section aria-labelledby="words-h">
      <h2 id="words-h">The words people use</h2>
      <label className="find">Find a word <input type="search" value={find} onChange={(e) => setFind(e.target.value)} /></label>
      <p role="status" className="note">{shown.length ? `${shown.length} of ${words.length} words` : 'No word matches. Try a shorter one.'}</p>
      <dl className="words-list">{shown.map((w) => <div key={w.word}><dt>{w.word}</dt><dd>{w.means}<span>Think of it as: {w.like}</span></dd></div>)}</dl>
    </section>
  )
}
