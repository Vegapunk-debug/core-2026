import { Draft, PAPER } from '../draft.ts'
import { homeX, homeZ, type Grid } from '../grid.ts'

/** A dark sea with 784 pale tiles in the middle. Those are the ones to draw on. */
export function opening(grid: Grid, strength: Float32Array): Draft {
  const d = new Draft(grid, strength, 'night')
  for (const i of grid.pad) d.put(i, homeX(grid, i), 0.75, homeZ(grid, i), 0.95, 1.6, PAPER)
  d.groups.pad = [...grid.pad]
  return d
}
