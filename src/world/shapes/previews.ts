import { Draft, PAPER, SIGNAL, SLATE, hex } from '../draft.ts'
import type { Grid } from '../grid.ts'

const STONE = hex('#A39E94')

/** Eight benches, one for each experiment. */
export function lab(grid: Grid, strength: Float32Array): Draft {
  const d = new Draft(grid, strength, 'day')
  for (let k = 0; k < 8; k++) for (let p = 0; p < 9; p++) {
    const high = 2 + ((p * (k + 3)) % 7) * 1.1
    d.add(`bench-${k}`, ((k % 4) - 1.5) * 15 + ((p % 3) - 1) * 3.5, high, (Math.floor(k / 4) - 0.5) * 17 + (Math.floor(p / 3) - 1) * 3.5, 3.4, high + 1, p === (k * 5) % 9 ? SIGNAL : k % 2 ? PAPER : SLATE)
  }
  return d
}

/** Eighteen steps, one for each month of the study plan. */
export function study(grid: Grid, strength: Float32Array): Draft {
  const d = new Draft(grid, strength, 'day')
  for (let m = 0; m < 18; m++) for (let w = 0; w < 6; w++) d.add(`month-${m}`, (m - 8.5) * 3, 1 + m * 1.35, (w - 2.5) * 3, 3.02, 3 + m * 1.35, m === 17 ? SIGNAL : m % 6 === 5 ? SLATE : PAPER)
  return d
}

/** Fifteen ideas of different heights around one that is worth testing. */
export function founder(grid: Grid, strength: Float32Array): Draft {
  const d = new Draft(grid, strength, 'day')
  for (let k = 0; k < 15; k++) {
    const high = k === 7 ? 16 : 3 + ((k * 7) % 5) * 1.3
    d.add(`idea-${k}`, ((k % 5) - 2) * 10 , high, (Math.floor(k / 5) - 1) * 11, 6.2, high + 1, k === 7 ? SIGNAL : k % 2 ? STONE : SLATE)
  }
  return d
}

/** A path of stones that goes on past the last one. */
export function journey(grid: Grid, strength: Float32Array): Draft {
  const d = new Draft(grid, strength, 'day')
  for (let k = 0; k < 26; k++) {
    const t = k / 25, x = (t - 0.5) * 78, z = Math.sin(t * 7) * 13
    d.add('stones', x, 1.8 + t * 7, z, 4.4, 3 + t * 7, k === 25 ? SIGNAL : k % 5 === 0 ? SLATE : PAPER)
  }
  return d
}

/** A standing wall with one plate for every sourced event. */
export function evidence(grid: Grid, strength: Float32Array, events: number): Draft {
  const d = new Draft(grid, strength, 'day'), wide = 17
  for (let k = 0; k < events; k++) d.add('plates', ((k % wide) - (wide - 1) / 2) * 3.7, 29 - Math.floor(k / wide) * 3.7, -4, 3.5, 1.4, k % 11 === 4 ? SIGNAL : k % 2 ? SLATE : STONE, 1)
  return d
}
