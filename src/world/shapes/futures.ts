import { CLAY, Draft, hex } from '../draft.ts'
import type { Grid } from '../grid.ts'

export const PATHS = ['slow', 'expected', 'fast'] as const
const LEAN = [-1, 0, 1], CLIMB = [5, 13, 24], TONES = [CLAY, hex('#6E6454'), hex('#3B342B')]

/** Where a path is after a share of 2027, from 0 to 1. */
export function pathPoint(path: number, t: number): [number, number, number] {
  return [LEAN[path] * (t ** 1.5) * 46, 1.5 + CLIMB[path] * t ** 1.6, 24 - t * 62]
}

/** One road that splits into three. How far each one climbs is an assumption, not a measurement. */
export function futures(grid: Grid, strength: Float32Array): Draft {
  const d = new Draft(grid, strength, 'day'), steps = 52
  for (let path = 0; path < 3; path++) for (let s = 0; s < steps; s++) {
    const [x, y, z] = pathPoint(path, s / (steps - 1))
    for (let w = -2; w <= 2; w++) d.add(`path-${PATHS[path]}`, x + w * 1.2, y, z, 1.14, 1.2 + y, TONES[path])
  }
  return d
}
