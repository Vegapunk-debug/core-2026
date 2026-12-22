const SMALL = new Set(['the', 'a', 'an', 'and', 'of', 'in', 'on', 'to', 'is', 'was', 'it', 'its', 'with', 'for', 'at', 'by'])
export const wordsOf = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? []

/** Describes each word by the words found near it, then favours neighbours that are unusual overall. */
export function embed(text: string, reach = 1): Map<string, Float64Array> {
  const lines = text.split(/[.\n!?]+/).map((l) => wordsOf(l).filter((w) => !SMALL.has(w)))
  const names = [...new Set(lines.flat())], at = new Map(names.map((n, i) => [n, i]))
  const near = names.map(() => new Float64Array(names.length))
  for (const l of lines) l.forEach((w, i) => { for (let j = Math.max(0, i - reach); j <= Math.min(l.length - 1, i + reach); j++) if (j !== i) near[at.get(w)!][at.get(l[j])!]++ })
  const totals = near.map((r) => r.reduce((a, b) => a + b, 0)), all = totals.reduce((a, b) => a + b, 0)
  return new Map(names.map((n, i) => [n, near[i].map((c, j) => (c ? Math.max(0, Math.log((c * all) / (totals[i] * totals[j]))) : 0))]))
}

export function likeness(a: Float64Array, b: Float64Array): number {
  let dot = 0, x = 0, y = 0
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; x += a[i] ** 2; y += b[i] ** 2 }
  return x && y ? dot / Math.sqrt(x * y) : 0
}

export function nearest(vectors: Map<string, Float64Array>, word: string, keep = 6): { word: string; score: number }[] {
  const from = vectors.get(word)
  if (!from) return []
  return [...vectors].filter(([w]) => w !== word).map(([w, v]) => ({ word: w, score: likeness(from, v) })).filter((r) => r.score > 0).sort((a, b) => b.score - a.score).slice(0, keep)
}
