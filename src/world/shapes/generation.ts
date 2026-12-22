import { CLAY, Draft, INK, mixed } from '../draft.ts'
import type { Grid } from '../grid.ts'

/** A standing wall of 784 tiles. Its picture comes from the live calculation, not from this shape. */
export function generation(grid: Grid, strength: Float32Array): Draft {
  const d = new Draft(grid, strength, 'night')
  grid.pad.forEach((i, k) => d.put(i, ((k % 28) - 13.5) * 1.42, 25 - (Math.floor(k / 28) - 13.5) * 1.42, -4, 1.38, 1.6, mixed(INK, CLAY, 0.3), 1))
  for (const i of grid.pad) d.used.add(i)
  d.patch()
  d.groups.wall = [...grid.pad]
  return d
}
