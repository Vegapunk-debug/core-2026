import { normal } from '../brain/random.ts'

export interface Point { x: number; y: number; label: 0 | 1 }
export interface Small { size: number; w1: number[][]; b1: number[]; w2: number[]; b2: number }

export function start(size: number, random: () => number): Small {
  const list = (scale: number) => Array.from({ length: size }, () => normal(random) * scale)
  return { size, w1: Array.from({ length: size }, () => [normal(random), normal(random)]), b1: list(0.5), w2: list(0.5), b2: 0 }
}

function forward(n: Small, x: number, y: number) {
  const hidden = n.w1.map(([a, b], i) => Math.tanh(a * x + b * y + n.b1[i]))
  return { hidden, out: 1 / (1 + Math.exp(-hidden.reduce((s, h, i) => s + h * n.w2[i], n.b2))) }
}
export const guess = (n: Small, x: number, y: number) => forward(n, x, y).out

export function loss(n: Small, points: Point[]): number {
  return points.reduce((s, p) => { const o = Math.min(1 - 1e-9, Math.max(1e-9, guess(n, p.x, p.y))); return s - Math.log(p.label ? o : 1 - o) }, 0) / Math.max(1, points.length)
}

/** One pass over the points: guess, measure the error, and pass the blame back through both layers. */
export function trainStep(n: Small, points: Point[], rate: number): void {
  if (!points.length) return
  const g1 = n.w1.map(() => [0, 0]), gb = n.b1.map(() => 0), g2 = n.w2.map(() => 0)
  let gb2 = 0
  for (const p of points) {
    const { hidden, out } = forward(n, p.x, p.y), error = (out - p.label) / points.length
    gb2 += error
    hidden.forEach((h, i) => {
      g2[i] += error * h
      const back = error * n.w2[i] * (1 - h * h)
      g1[i][0] += back * p.x; g1[i][1] += back * p.y; gb[i] += back
    })
  }
  n.b2 -= rate * gb2
  for (let i = 0; i < n.size; i++) { n.w2[i] -= rate * g2[i]; n.b1[i] -= rate * gb[i]; n.w1[i][0] -= rate * g1[i][0]; n.w1[i][1] -= rate * g1[i][1] }
}

export const PATTERNS = ['corners', 'ring', 'halves'] as const
export type Pattern = (typeof PATTERNS)[number]

/** The first two cannot be separated by one straight line. */
export function pattern(kind: Pattern, random: () => number, count = 80): Point[] {
  return Array.from({ length: count }, () => {
    const x = random() * 2 - 1, y = random() * 2 - 1
    const label = kind === 'corners' ? x * y > 0 : kind === 'ring' ? Math.hypot(x, y) < 0.62 : x + y > 0
    return { x, y, label: label ? 1 : 0 }
  })
}
