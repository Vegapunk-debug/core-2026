import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SKILLS, cardIds, checkId, nextSkills, progressOf, projectId } from '../../src/study/skills.ts'

const none = { cards: {}, done: [] }, [first] = SKILLS
const full = { cards: Object.fromEntries(cardIds(first).map((id) => [id, { step: 1, due: '2026-12-23' }])), done: [projectId(first), checkId(first)] }
test('progress runs from nothing to finished', () => { assert.equal(progressOf(first, none), 0); assert.equal(progressOf(first, full), 1) })
test('cards alone are not mastery', () => assert.equal(progressOf(first, { ...full, done: [] }), 0.5))
test('a forgotten card no longer counts', () => assert.ok(progressOf(first, { ...full, cards: { ...full.cards, [cardIds(first)[0]]: { step: 0, due: '2026-12-23' } } }) < 1))
test('finished skills leave the list of what to learn next', () => { assert.equal(nextSkills(none)[0].id, first.id); assert.equal(nextSkills(full).length, 5); assert.notEqual(nextSkills(full)[0].id, first.id) })
