import type { Card } from '../store.ts'

/** Days to wait after each correct answer in a row. */
export const WAITS = [1, 3, 7, 14, 30, 60]

export const dayOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number)
  return dayOf(new Date(y, m - 1, d + n, 12))
}

/** A remembered card waits longer each time. A forgotten one returns tomorrow. */
export function review(card: Card | undefined, knew: boolean, today: string): Card {
  const step = knew ? Math.min(WAITS.length, (card?.step ?? 0) + 1) : 0
  return { step, due: addDays(today, knew ? WAITS[step - 1] : 1) }
}

/** Cards to see today: those that are due, oldest first, then a few new ones. */
export function queue(ids: string[], cards: Record<string, Card>, today: string, fresh = 6): string[] {
  const due = ids.filter((id) => cards[id] && cards[id].due <= today).sort((a, b) => cards[a].due.localeCompare(cards[b].due))
  return [...due, ...ids.filter((id) => !cards[id]).slice(0, fresh)]
}
