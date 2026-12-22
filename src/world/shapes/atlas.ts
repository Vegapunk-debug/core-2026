import { Draft, INK, PAPER, hex } from '../draft.ts'
import type { Grid } from '../grid.ts'

export interface Axis { id: string; entries: { id: string }[] }
const STONE = hex('#8C8271')

/** One terrace for each axis. Each block on it is one type of AI. */
export function atlas(grid: Grid, strength: Float32Array, axes: Axis[]): Draft {
  const d = new Draft(grid, strength, 'day')
  axes.forEach((axis, a) => {
    const z = (a - (axes.length - 1) / 2) * 15
    axis.entries.forEach((entry, k) => {
      const x = (k - (axis.entries.length - 1) / 2) * 10.5, high = 3 + a * 1.4
      for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) {
        const rim = Math.max(Math.abs(p), Math.abs(q)) === 2
        d.add(`type-${entry.id}`, x + p * 1.4, high - (rim ? 1 : 0), z + q * 1.4, 1.33, high + 1, rim ? STONE : a % 2 ? PAPER : INK)
      }
    })
  })
  return d
}
