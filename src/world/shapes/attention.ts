import { attentionTable } from '../../brain/attention.ts'
import { CLAY, Draft, PAPER, mixed } from '../draft.ts'
import type { Grid } from '../grid.ts'

/** One row for each word. The height of a block is how much attention it gives to the word in that column. */
export function attention(grid: Grid, strength: Float32Array): Draft {
  const d = new Draft(grid, strength, 'night'), table = attentionTable(), middle = (table.length - 1) / 2
  table.forEach((row, r) => row.forEach((share, c) => {
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      d.add(`row-${r}`, (c - middle) * 4.6 + a, 1.2 + share * 26, (r - middle) * 4.6 + b, 0.95, 2 + share * 26, mixed(CLAY, PAPER, Math.min(1, share * 1.6)))
    }
  }))
  return d
}
