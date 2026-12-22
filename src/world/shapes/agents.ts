import type { Maze } from '../../brain/maze.ts'
import { Draft, PAPER, SIGNAL, hex } from '../draft.ts'
import type { Grid } from '../grid.ts'

const WALL = hex('#45423D')
export const CELL = 2.7

/** Walls stand up and open squares stay low. The exit is marked. */
export function agents(grid: Grid, strength: Float32Array, maze: Maze): Draft {
  const d = new Draft(grid, strength, 'day'), middle = (maze.size - 1) / 2
  maze.open.forEach((open, n) => {
    const x = ((n % maze.size) - middle) * CELL, z = (Math.floor(n / maze.size) - middle) * CELL
    d.add(open ? `cell-${n}` : 'walls', x, open ? 1 : 4, z, CELL * (open ? 0.96 : 1.01), open ? 2 : 5, n === maze.exit ? SIGNAL : open ? PAPER : WALL)
  })
  return d
}
