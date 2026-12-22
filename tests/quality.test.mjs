import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Governor, startingTier } from '../src/world/quality.ts'

test('phones start with the fewest tiles', () => {
  assert.equal(startingTier({ width: 390, touch: true, memory: 8, cores: 8 }), 'low')
  assert.equal(startingTier({ width: 1440, touch: false, memory: 4, cores: 8 }), 'medium')
  assert.equal(startingTier({ width: 1440, touch: false, memory: 8, cores: 8 }), 'high')
})
test('slow frames lower the picture size in steps, and fast frames leave it alone', () => {
  const slow = new Governor(1.5), fast = new Governor(1.5)
  const changes = Array.from({ length: 800 }, () => slow.add(40)).filter(Boolean)
  assert.deepEqual(changes, [1.25, 1, 0.75])
  assert.ok(Array.from({ length: 200 }, () => fast.add(16)).every((r) => r === null))
})
test('one long pause, such as switching tabs, is ignored', () => assert.equal(new Governor(1).add(5000), null))
