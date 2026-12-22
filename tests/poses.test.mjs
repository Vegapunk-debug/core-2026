import assert from 'node:assert/strict'
import { test } from 'node:test'
import { POSES, backAway, poseBetween, storyMix } from '../src/world/poses.ts'

test('a scene holds still around its own position', () => {
  assert.deepEqual(storyMix(3.2, 9), { from: 3, to: 4, mix: 0 })
  assert.equal(storyMix(3.8, 9).mix, 1)
  assert.deepEqual(storyMix(99, 9), { from: 7, to: 8, mix: 1 })
})
test('a camera move starts and ends exactly on its scenes', () => {
  assert.deepEqual(poseBetween(POSES.opening, POSES.rules, 0), { tall: 0, ...POSES.opening })
  assert.deepEqual(poseBetween(POSES.opening, POSES.rules, 1), { tall: 0, ...POSES.rules })
})
test('the camera backs away on a phone and never moves closer', () => {
  for (const pose of Object.values(POSES)) {
    assert.ok(backAway(pose, 0.46) > 1)
    assert.ok(backAway(pose, 3) === 1)
  }
})
