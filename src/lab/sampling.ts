export interface Choice { word: string; score: number }
export interface Chance { word: string; share: number; kept: boolean }

/** Turns scores into chances. Low temperature favours the leader, and top-p drops the unlikely tail. */
export function chances(choices: Choice[], temperature: number, topP: number): Chance[] {
  if (!choices.length) return []
  const top = Math.max(...choices.map((c) => c.score)), heat = Math.max(0.01, temperature)
  const powers = choices.map((c) => Math.exp((c.score - top) / heat)), sum = powers.reduce((a, b) => a + b, 0)
  const ranked = choices.map((c, i) => ({ word: c.word, share: powers[i] / sum, kept: false })).sort((a, b) => b.share - a.share)
  let total = 0
  for (const r of ranked) { if (total >= topP && total > 0) break; r.kept = true; total += r.share }
  return ranked.map((r) => ({ ...r, share: r.kept ? r.share / total : 0 }))
}

export function draw(options: Chance[], random: () => number): string {
  let left = random()
  for (const o of options) { left -= o.share; if (left <= 0 && o.kept) return o.word }
  return options.filter((o) => o.kept).at(-1)?.word ?? ''
}
