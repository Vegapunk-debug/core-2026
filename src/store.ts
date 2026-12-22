import type { WeekType } from './diagnostic'

export interface Personal {
  version: 1
  profile: Record<string, string>
  answers: (number | null)[] | null
  week: WeekType
  done: string[]
  notes: string
  ideas: Idea[]
  cards: Record<string, Card>
}

export interface Idea { name: string; answers: Record<string, number> }
/** How far a study card has moved, and the day it should come back. */
export interface Card { step: number; due: string }

const KEY = 'core-2026-personal'

export const blank = (): Personal => ({ version: 1, profile: {}, answers: null, week: 'normal', done: [], notes: '', ideas: [], cards: {} })

const isText = (v: unknown): v is string => typeof v === 'string'
const isMap = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

/** Accepts only the shape this site writes, so an unrelated file cannot corrupt saved data. */
export function parsePersonal(text: string): Personal | null {
  let raw: any
  try { raw = JSON.parse(text) } catch { return null }
  if (raw?.version !== 1 || typeof raw.profile !== 'object' || !raw.profile || Array.isArray(raw.profile)) return null
  if (!Object.values(raw.profile).every(isText) || !isText(raw.notes)) return null
  if (!Array.isArray(raw.done) || !raw.done.every(isText) || !['normal', 'exam', 'internship'].includes(raw.week)) return null
  const okAnswer = (v: unknown) => v === null || (Number.isInteger(v) && (v as number) >= 0 && (v as number) < 4)
  if (raw.answers !== null && !(Array.isArray(raw.answers) && raw.answers.every(okAnswer))) return null
  const ideas = raw.ideas ?? [], cards = raw.cards ?? {}
  const okIdea = (i: any) => isText(i?.name) && isMap(i.answers) && Object.values(i.answers).every((v) => typeof v === 'number' && v >= 1 && v <= 5)
  const okCard = (c: any) => Number.isInteger(c?.step) && c.step >= 0 && /^\d{4}-\d{2}-\d{2}$/.test(c.due)
  if (!Array.isArray(ideas) || !ideas.every(okIdea) || !isMap(cards) || !Object.values(cards).every(okCard)) return null
  return { version: 1, ideas, cards: cards as Record<string, Card>, profile: raw.profile, answers: raw.answers, week: raw.week, done: raw.done, notes: raw.notes }
}

export function load(): Personal {
  try { return parsePersonal(localStorage.getItem(KEY) ?? '') ?? blank() } catch { return blank() }
}

/** Returns false when the browser refuses to save, for example in some private windows. */
export function save(data: Personal): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true } catch { return false }
}

export type Change = Partial<Personal> | ((now: Personal) => Partial<Personal>)

/** Saves only the given fields, so two parts of a page, or two tabs, cannot undo each other's work. */
export function update(change: Change): { data: Personal; saved: boolean } {
  const now = load(), data = { ...now, ...(typeof change === 'function' ? change(now) : change) }
  return { data, saved: save(data) }
}

export function erase() { try { localStorage.removeItem(KEY) } catch { /* nothing was saved */ } }
