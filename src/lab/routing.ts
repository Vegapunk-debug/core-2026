import { softmax } from '../brain/net.ts'

export const EXPERTS = ['Numbers', 'Code', 'Questions', 'Everyday words']
const FEATURES: ((w: string) => boolean)[] = [(w) => /\d|[%+=]/.test(w), (w) => /[(){}[\];<>_]|=>/.test(w), (w) => /\?$|^(who|what|when|where|why|how|which)$/i.test(w), (w) => /^[\p{L}'’,.!]+$/u.test(w)]
const PULL = [3, 3.4, 2.6, 1.2]

export interface Route { word: string; shares: number[]; used: number[] }

/** Scores every expert for each word and sends the word to the best few. The pulls were set by hand. */
export function route(text: string, use: number): Route[] {
  return text.split(/\s+/).filter(Boolean).map((word) => {
    const shares = [...softmax(FEATURES.map((f, i) => (f(word) ? PULL[i] : 0)))]
    const used = shares.map((_, i) => i).sort((a, b) => shares[b] - shares[a]).slice(0, use)
    return { word, shares, used }
  })
}

export const workload = (routes: Route[]) => EXPERTS.map((_, i) => routes.filter((r) => r.used.includes(i)).length)
