import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const skills = JSON.parse(await readFile(new URL('../data/study/skills.json', import.meta.url), 'utf8'))

test('each skill can be learned, practised and checked', () => {
  for (const s of skills) {
    assert.ok(s.plain && s.project && s.check, s.id)
    assert.ok(s.resources.length && s.exercises.length >= 2 && s.cards.length >= 4 && s.quiz.length >= 2, s.id)
    for (const r of s.resources) assert.equal(new URL(r.url).protocol, 'https:')
    for (const q of s.quiz) assert.ok(q.options[q.answer] && q.why, q.ask)
  }
})
test('prerequisites come earlier, so no skill waits for itself', () => {
  const before = new Set()
  for (const s of skills) { for (const n of s.needs) assert.ok(before.has(n), `${s.id} needs ${n}`); before.add(s.id) }
})
