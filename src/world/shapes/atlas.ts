import { Draft, PAPER, SLATE, hex } from '../draft.ts'
import type { Grid } from '../grid.ts'

export interface Axis { id: string; entries: { id: string }[] }
const STONE = hex('#A39E94')

/** One terrace for each axis. Each block on it is one type of AI. */
export function atlas(grid: Grid, strength: Float32Array, axes: Axis[]): Draft {
  const d = new Draft(grid, strength, 'day')
  axes.forEach((axis, a) => {
    const z = (a - (axes.length - 1) / 2) * 15
    axis.entries.forEach((entry, k) => {
      const x = (k - (axis.entries.length - 1) / 2) * 10.5, high = 3 + a * 1.4
      d.add(`type-${entry.id}`, x, high - 1, z, 7, high, STONE)
      d.add(`type-${entry.id}`, x, high, z, 5.2, 1.2, a % 2 ? PAPER : SLATE)
    })
  })
  return d
}
