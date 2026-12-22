import { Draft, INK, PAPER, SIGNAL, hex } from '../draft.ts'
import type { Grid } from '../grid.ts'

const STONE = hex('#8C8271')

/** Eight benches, one for each experiment. */
export function lab(grid: Grid, strength: Float32Array): Draft {
  const d = new Draft(grid, strength, 'day')
  for (let k = 0; k < 8; k++) for (let p = 0; p < 36; p++) {
    const high = 2 + ((p * (k + 3)) % 7) * 1.1
    d.add(`bench-${k}`, ((k % 4) - 1.5) * 15 + ((p % 6) - 2.5) * 1.7, high, (Math.floor(k / 4) - 0.5) * 17 + (Math.floor(p / 6) - 2.5) * 1.7, 1.6, high + 1, p === (k * 5) % 36 ? SIGNAL : k % 2 ? PAPER : INK)
  }
  return d
}

/** Eighteen steps, one for each month of the study plan. */
export function study(grid: Grid, strength: Float32Array): Draft {
  const d = new Draft(grid, strength, 'day')
  for (let m = 0; m < 18; m++) for (let w = 0; w < 9; w++) d.add(`month-${m}`, (m - 8.5) * 3, 1 + m * 1.35, (w - 4) * 2.2, 2.1, 3 + m * 1.35, m === 17 ? SIGNAL : m % 6 === 5 ? INK : PAPER)
  return d
}

/** Fifteen ideas of different heights around one that is worth testing. */
export function founder(grid: Grid, strength: Float32Array): Draft {
  const d = new Draft(grid, strength, 'day')
  for (let k = 0; k < 15; k++) for (let p = 0; p < 9; p++) {
    const high = k === 7 ? 16 : 3 + ((k * 7) % 5) * 1.3
    d.add(`idea-${k}`, ((k % 5) - 2) * 10 + ((p % 3) - 1) * 2.1, high, (Math.floor(k / 5) - 1) * 11 + (Math.floor(p / 3) - 1) * 2.1, 2, high + 1, k === 7 ? SIGNAL : k % 2 ? STONE : INK)
  }
  return d
}

/** A path of stones that goes on past the last one. */
export function journey(grid: Grid, strength: Float32Array): Draft {
  const d = new Draft(grid, strength, 'day')
  for (let k = 0; k < 26; k++) {
    const t = k / 25, x = (t - 0.5) * 78, z = Math.sin(t * 7) * 13
    for (let p = 0; p < 9; p++) d.add('stones', x + ((p % 3) - 1) * 1.5, 1.8 + t * 7, z + (Math.floor(p / 3) - 1) * 1.5, 1.42, 3 + t * 7, k === 25 ? SIGNAL : k % 5 === 0 ? INK : PAPER)
  }
  return d
}

/** A standing wall with one plate for every sourced event. */
export function evidence(grid: Grid, strength: Float32Array, events: number): Draft {
  const d = new Draft(grid, strength, 'day'), wide = 17
  for (let k = 0; k < events; k++) d.add('plates', ((k % wide) - (wide - 1) / 2) * 3.7, 29 - Math.floor(k / wide) * 3.7, -4, 3.5, 1.4, k % 11 === 4 ? SIGNAL : k % 2 ? INK : STONE, 1)
  return d
}
