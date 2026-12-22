import { Draft, PAPER, SLATE, hex, mixed } from '../draft.ts'
import { homeX, homeZ, type Grid } from '../grid.ts'

export interface Marker { id: string; date: string; category: string }

export const CATEGORIES = ['model', 'product', 'hardware', 'research', 'science', 'business', 'policy', 'safety', 'society']
const WIDTH = 128, ROW = 6, SAND = hex('#DAD4C7')

/** Day of the year. A date that names only a month sits in the middle of that month. */
export function dayOfYear(date: string): number {
  const [y, m, d = 15] = date.split('-').map(Number)
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 864e5)
}
export const yearX = (day: number) => (day / 365 - 0.5) * WIDTH

/** Left to right is January to December. Each row is one kind of event, and each tower is one event. */
export function year(grid: Grid, strength: Float32Array, events: Marker[]): Draft {
  const d = new Draft(grid, strength, 'day'), used: [number, number][] = []
  for (let i = 0; i < grid.count; i++) {
    const x = homeX(grid, i), z = homeZ(grid, i)
    if (Math.abs(x) > WIDTH / 2 || Math.abs(z) > 27) continue
    const month = Math.floor((x / WIDTH + 0.5) * 12)
    d.tint(i, month % 2 ? SAND : mixed(PAPER, SAND, 0.25))
  }
  for (const e of events) {
    const row = Math.max(0, CATEGORIES.indexOf(e.category))
    let x = yearX(dayOfYear(e.date))
    const z = (row - (CATEGORIES.length - 1) / 2) * ROW
    while (used.some(([ux, uz]) => uz === z && Math.abs(ux - x) < 3.1)) x += 3.1
    used.push([x, z])
    d.add(`event-${e.id}`, x, 6, z, 2.9, 7, SLATE)
  }
  return d
}
