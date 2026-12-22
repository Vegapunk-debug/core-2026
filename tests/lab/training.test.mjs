import assert from 'node:assert/strict'
import { test } from 'node:test'
import { seeded } from '../../src/brain/random.ts'
import { guess, loss, pattern, start, trainStep } from '../../src/lab/training.ts'

const share = (n, points) => points.filter((p) => guess(n, p.x, p.y) > 0.5 === !!p.label).length / points.length
test('training separates corners that no straight line can', () => {
  const random = seeded(5), points = pattern('corners', random), n = start(8, random), before = loss(n, points)
  for (let i = 0; i < 3000; i++) trainStep(n, points, 1.2)
  assert.ok(loss(n, points) < before / 2)
  assert.ok(share(n, points) > 0.93, `${share(n, points)}`)
})
test('one neuron is not enough for a ring', () => {
  const random = seeded(5), points = pattern('ring', random), n = start(1, random)
  for (let i = 0; i < 2000; i++) trainStep(n, points, 1)
  assert.ok(share(n, points) < 0.9)
})
test('no points means no change', () => { const n = start(2, seeded(1)), copy = structuredClone(n); trainStep(n, [], 1); assert.deepEqual(n, copy) })
