import { softmax } from './net.ts'

export interface Limit { id: string; name: string; low: string; high: string; pull: number }

/** Each limit runs from 0 to 100. Pull is how strongly it moves the result, and it is our judgement. */
export const LIMITS: Limit[] = [
  { id: 'compute', name: 'Computing power', low: 'Short supply', high: 'Plentiful', pull: 1.2 },
  { id: 'energy', name: 'Electricity', low: 'Grids are full', high: 'Enough for all', pull: 0.9 },
  { id: 'data', name: 'Useful training data', low: 'Running out', high: 'New sources found', pull: 0.7 },
  { id: 'reliability', name: 'Reliability', low: 'Still makes things up', high: 'Rarely wrong', pull: 1.3 },
  { id: 'cost', name: 'Cost to use', low: 'Expensive', high: 'Nearly free', pull: 0.8 },
  { id: 'regulation', name: 'Rules', low: 'Strict and slow', high: 'Clear and quick', pull: 0.6 },
  { id: 'safety', name: 'Safety', low: 'Serious incidents', high: 'Few incidents', pull: 0.9 },
]

export type Settings = Record<string, number>
export const neutral = (): Settings => Object.fromEntries(LIMITS.map((l) => [l.id, 50]))

/**
 * Shares for the slow, expected and fast paths. With every limit in the middle the expected path leads.
 * This is a simple weighted sum made for thinking with, not a trained forecast.
 */
export function pathShares(settings: Settings): [slow: number, expected: number, fast: number] {
  const push = LIMITS.reduce((sum, l) => sum + (((settings[l.id] ?? 50) - 50) / 50) * l.pull, 0)
  const [slow, expected, fast] = softmax([-push * 0.6, 0.8, push * 0.6 - 0.2])
  return [slow, expected, fast]
}

/** The limit whose change would move the result most, given where it stands now. */
export function tightest(settings: Settings): Limit {
  return LIMITS.reduce((worst, l) => ((100 - (settings[l.id] ?? 50)) * l.pull > (100 - (settings[worst.id] ?? 50)) * worst.pull ? l : worst))
}
