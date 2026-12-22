export type Merge = [left: string, right: string]
const END = '_'
const split = (text: string) => text.toLowerCase().split(/\s+/).filter(Boolean).map((w) => [...w, END])

function join(word: string[], [a, b]: Merge): string[] {
  const out: string[] = []
  for (let i = 0; i < word.length; i++) {
    if (word[i] === a && word[i + 1] === b) { out.push(a + b); i++ } else out.push(word[i])
  }
  return out
}

/** Byte-pair encoding: joins the most common neighbouring pair again and again. */
export function learnMerges(text: string, limit: number): Merge[] {
  let words = split(text)
  const merges: Merge[] = []
  while (merges.length < limit) {
    const counts = new Map<string, number>()
    for (const w of words) for (let i = 1; i < w.length; i++) { const k = `${w[i - 1]}\n${w[i]}`; counts.set(k, (counts.get(k) ?? 0) + 1) }
    const best = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]
    if (!best || best[1] < 2) break
    const merge = best[0].split('\n') as Merge
    merges.push(merge)
    words = words.map((w) => join(w, merge))
  }
  return merges
}

export const encode = (text: string, merges: Merge[]): string[] => split(text).flatMap((w) => merges.reduce(join, w))
export const decode = (tokens: string[]): string => tokens.join('').replaceAll(END, ' ').trim()
