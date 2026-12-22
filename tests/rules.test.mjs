import assert from 'node:assert/strict'
import { test } from 'node:test'
import { decide, endingIndex } from '../src/brain/rules.ts'

test('answers lead to eight different endings', () => {
  const all = Array.from({ length: 8 }, (_, i) => endingIndex([!(i & 4), !(i & 2), !(i & 1)]))
  assert.deepEqual(all, [0, 1, 2, 3, 4, 5, 6, 7])
})
test('a feathered swimmer that cannot fly is a penguin', () => assert.match(decide([true, false, true]), /penguin/))
test('a case without a rule stops the program', () => assert.match(decide([false, true, true]), /No rule/))
