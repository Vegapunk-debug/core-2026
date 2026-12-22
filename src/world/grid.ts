import { SIDE } from '../brain/drawing.ts'

/** Tile counts by quality. The top one shows every number in the network. */
export const TIERS = { high: [270, 195], medium: [200, 144], low: [128, 92] } as const
export type Tier = keyof typeof TIERS

export interface Grid {
  cols: number
  rows: number
  count: number
  /** Tile that sits under each of the 28 x 28 drawing cells. */
  pad: Int32Array
  /** All other tiles, nearest to the centre first. */
  free: Int32Array
}

export const homeX = (grid: Grid, i: number) => (i % grid.cols) - (grid.cols - 1) / 2
export const homeZ = (grid: Grid, i: number) => Math.floor(i / grid.cols) - (grid.rows - 1) / 2

export function makeGrid(tier: Tier): Grid {
  const [cols, rows] = TIERS[tier]
  const count = cols * rows, left = Math.floor((cols - SIDE) / 2), top = Math.floor((rows - SIDE) / 2)
  const pad = Int32Array.from({ length: SIDE * SIDE }, (_, k) => (top + Math.floor(k / SIDE)) * cols + left + (k % SIDE))
  const inPad = new Set(pad)
  const grid: Grid = { cols, rows, count, pad, free: new Int32Array(0) }
  const far = Float32Array.from({ length: count }, (_, i) => Math.hypot(homeX(grid, i), homeZ(grid, i)))
  grid.free = Int32Array.from({ length: count }, (_, i) => i).filter((i) => !inPad.has(i)).sort((a, b) => far[a] - far[b])
  return grid
}
