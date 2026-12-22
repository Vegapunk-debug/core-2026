import { wordsOf } from './embeddings.ts'

export interface Found { index: number; score: number; matched: string[] }
const stem = (w: string) => w.replace(/(ing|ed|es|e|s)$/, '')
const SKIP = /^(the|and|for|are|was|what|when|how|does|can|with|you|your|our)$/
const terms = (t: string) => wordsOf(t).filter((w) => w.length > 2 && !SKIP.test(w)).map(stem)

/** Ranks notes by shared words, where rare words count for more. */
export function search(notes: string[], question: string, keep = 2): Found[] {
  const bags = notes.map(terms), asked = [...new Set(terms(question))]
  const rarity = (t: string) => Math.log(1 + notes.length / bags.filter((b) => b.includes(t)).length)
  return bags.map((bag, index) => {
    const matched = asked.filter((t) => bag.includes(t))
    return { index, matched, score: matched.reduce((s, t) => s + (bag.filter((b) => b === t).length / bag.length) * rarity(t), 0) }
  }).filter((f) => f.score > 0).sort((a, b) => b.score - a.score).slice(0, keep)
}

/** Answers only with sentences from the notes, or says that the notes do not contain it. */
export function answer(notes: string[], question: string): { text: string; from: number | null } {
  const [best] = search(notes, question, 1)
  if (!best) return { text: 'The notes do not say.', from: null }
  const lines = notes[best.index].match(/[^.!?]+[.!?]?/g) ?? []
  const rate = (l: string) => terms(l).filter((t) => best.matched.includes(t)).length
  // Sentences that match equally well are all quoted, because choosing one could drop the real answer.
  const top = Math.max(...lines.map(rate))
  return { text: lines.filter((l) => rate(l) === top).map((l) => l.trim()).join(' '), from: best.index }
}
