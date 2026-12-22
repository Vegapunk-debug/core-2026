import { errorAt } from '../../brain/descent.ts'
import { CLAY, Draft, INK, PAPER, mixed } from '../draft.ts'
import { homeX, homeZ, type Grid } from '../grid.ts'

export const HALF_X = 42, HALF_Z = 30, RISE = 15

/** The floor becomes the error surface: the height of each tile is the error at that spot. */
export function learning(grid: Grid, strength: Float32Array): Draft {
  const d = new Draft(grid, strength, 'night')
  for (let i = 0; i < grid.count; i++) {
    const x = homeX(grid, i) / HALF_X, z = homeZ(grid, i) / HALF_Z, edge = Math.max(Math.abs(x), Math.abs(z))
    if (edge > 1.25) continue
    const fade = Math.min(1, Math.max(0, (1.25 - edge) / 0.25)), error = errorAt(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, z)))
    const tone = Math.min(1, error / 1.6)
    d.put(i, x * HALF_X, error * RISE * fade, z * HALF_Z, 0.95, 3 + error * RISE * fade, mixed(INK, mixed(CLAY, PAPER, tone * 0.5), tone ** 2.2 * fade + 0.06))
  }
  return d
}

/** Tiles close to a point on the surface, given from -1 to 1. */
export function tilesNear(grid: Grid, x: number, z: number, reach = 1.4): number[] {
  const col = x * HALF_X + (grid.cols - 1) / 2, row = z * HALF_Z + (grid.rows - 1) / 2, out: number[] = []
  for (let r = Math.floor(row - reach); r <= row + reach; r++) for (let c = Math.floor(col - reach); c <= col + reach; c++) {
    if (r >= 0 && c >= 0 && r < grid.rows && c < grid.cols && Math.hypot(r - row, c - col) <= reach) out.push(r * grid.cols + c)
  }
  return out
}
