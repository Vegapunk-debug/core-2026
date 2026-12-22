import data from '../../data/study/skills.json' with { type: 'json' }
import type { Personal } from '../store.ts'

export type Skill = (typeof data)[number]
export const SKILLS: Skill[] = data
export const cardIds = (s: Skill) => s.cards.map((_, i) => `${s.id}-${i}`)
export const projectId = (s: Skill) => `skill-${s.id}-project`
export const checkId = (s: Skill) => `skill-${s.id}-check`

/** From 0 to 1: half comes from cards you remembered, half from the finished project and the mastery check. */
export function progressOf(skill: Skill, me: Pick<Personal, 'cards' | 'done'>): number {
  const ids = cardIds(skill), known = ids.filter((id) => (me.cards[id]?.step ?? 0) > 0).length / ids.length
  return known / 2 + (me.done.includes(projectId(skill)) ? 0.25 : 0) + (me.done.includes(checkId(skill)) ? 0.25 : 0)
}

/** The next skills to learn. The list is in order, so what a skill needs always comes before it. */
export const nextSkills = (me: Pick<Personal, 'cards' | 'done'>, count = 5) => SKILLS.filter((s) => progressOf(s, me) < 1).slice(0, count)
