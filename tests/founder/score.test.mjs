import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MEASURES, scoreIdea } from '../../src/founder/score.ts'

const all = (v) => Object.fromEntries(MEASURES.map((m) => [m.id, v]))
test('the scale runs from 0 to 100', () => assert.deepEqual([1, 3, 5].map((v) => scoreIdea(all(v)).score), [0, 50, 100]))
test('every part explains itself', () => assert.equal(scoreIdea(all(4)).lines.length, MEASURES.length))
test('nobody willing to pay is a warning even when the rest is perfect', () => {
  const v = scoreIdea({ ...all(5), pay: 1 })
  assert.match(v.blocker, /Willingness to pay/)
  assert.match(v.next, /by hand/)
})
