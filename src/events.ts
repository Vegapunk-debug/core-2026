import type { CoreEvent } from './types'

const files = import.meta.glob<CoreEvent[]>('../data/events/*.json', { eager: true, import: 'default' })

export const EVENTS: CoreEvent[] = Object.values(files).flat().sort((a, b) => a.date.localeCompare(b.date))

export function formatDate(event: CoreEvent): string {
  const [year, month = 1, day = 1] = event.date.split('-').map(Number)
  const options: Intl.DateTimeFormatOptions = { timeZone: 'UTC', year: 'numeric' }
  if (event.datePrecision !== 'year') options.month = 'long'
  if (event.datePrecision === 'day') options.day = 'numeric'
  return new Intl.DateTimeFormat('en-GB', options).format(Date.UTC(year, month - 1, day))
}
