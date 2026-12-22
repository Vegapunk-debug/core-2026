import test from 'node:test'
import assert from 'node:assert/strict'
import { blank, load, parsePersonal, update } from '../src/store.ts'

test('an export can be imported again unchanged', () => {
  const data = { ...blank(), profile: { year: '3' }, answers: [0, null, 3], week: 'exam', done: ['0-outcome'], notes: 'private' }
  assert.deepEqual(parsePersonal(JSON.stringify(data)), data)
})

test('unrelated or damaged files are refused', () => {
  for (const bad of ['', '[]', '{}', '{"version":1}', JSON.stringify({ ...blank(), week: 'party' }), JSON.stringify({ ...blank(), answers: [9] }), JSON.stringify({ ...blank(), notes: 5 })]) {
    assert.equal(parsePersonal(bad), null, bad)
  }
})

test('older exports without ideas or cards still open', () => {
  const { ideas, cards, ...old } = blank()
  assert.deepEqual(parsePersonal(JSON.stringify(old)), { ...old, ideas, cards })
})
test('broken ideas and cards are refused', () => {
  assert.equal(parsePersonal(JSON.stringify({ ...blank(), ideas: [{ name: 'x', answers: { pain: 9 } }] })), null)
  assert.equal(parsePersonal(JSON.stringify({ ...blank(), cards: { a: { step: 1, due: 'soon' } } })), null)
})

test('saving one field keeps what another part of the page saved', () => {
  const kept = new Map()
  globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) }
  update({ notes: 'mine' })
  update({ cards: { 'maths-0': { step: 1, due: '2026-12-23' } } })
  assert.equal(load().notes, 'mine')
  assert.equal(load().cards['maths-0'].step, 1)
  delete globalThis.localStorage
})
