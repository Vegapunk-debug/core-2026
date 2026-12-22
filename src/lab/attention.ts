import { softmax } from '../brain/net.ts'

export interface Token { word: string; seeks: [number, number]; offers: [number, number]; carries: number }

/** Scaled dot-product attention for one word: compare, share out, then mix the values. */
export function attend(tokens: Token[], from: number, backOnly: boolean): { scores: number[]; shares: number[]; mixed: number } {
  const { seeks } = tokens[from]
  const scores = tokens.map((t, i) => (backOnly && i > from ? -Infinity : (seeks[0] * t.offers[0] + seeks[1] * t.offers[1]) / Math.SQRT2))
  const shares = [...softmax(scores)]
  return { scores, shares, mixed: shares.reduce((s, w, i) => s + w * tokens[i].carries, 0) }
}
