import type { WeekType } from './diagnostic'

export interface Personal {
  version: 1
  profile: Record<string, string>
  answers: (number | null)[] | null
  week: WeekType
  done: string[]
  notes: string
}

const KEY = 'core-2026-personal'

export const blank = (): Personal => ({ version: 1, profile: {}, answers: null, week: 'normal', done: [], notes: '' })

const isText = (v: unknown): v is string => typeof v === 'string'

/** Accepts only the shape this site writes, so an unrelated file cannot corrupt saved data. */
export function parsePersonal(text: string): Personal | null {
  let raw: any
  try { raw = JSON.parse(text) } catch { return null }
  if (raw?.version !== 1 || typeof raw.profile !== 'object' || !raw.profile || Array.isArray(raw.profile)) return null
  if (!Object.values(raw.profile).every(isText) || !isText(raw.notes)) return null
  if (!Array.isArray(raw.done) || !raw.done.every(isText) || !['normal', 'exam', 'internship'].includes(raw.week)) return null
  const okAnswer = (v: unknown) => v === null || (Number.isInteger(v) && (v as number) >= 0 && (v as number) < 4)
  if (raw.answers !== null && !(Array.isArray(raw.answers) && raw.answers.every(okAnswer))) return null
  return { version: 1, profile: raw.profile, answers: raw.answers, week: raw.week, done: raw.done, notes: raw.notes }
}

export function load(): Personal {
  try { return parsePersonal(localStorage.getItem(KEY) ?? '') ?? blank() } catch { return blank() }
}

/** Returns false when the browser refuses to save, for example in some private windows. */
export function save(data: Personal): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true } catch { return false }
}

export function erase() { try { localStorage.removeItem(KEY) } catch { /* nothing was saved */ } }
