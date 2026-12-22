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
