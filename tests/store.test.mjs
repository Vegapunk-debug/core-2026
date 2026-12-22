import test from 'node:test'
import assert from 'node:assert/strict'
import { blank, parsePersonal } from '../src/store.ts'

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
