import assert from 'node:assert/strict'
import { test } from 'node:test'
import { errorAt, stepDown } from '../src/brain/descent.ts'

const run = (x, z, steps = 200) => { for (let i = 0; i < steps; i++) [x, z] = stepDown(x, z); return [x, z] }

test('every step lowers the error', () => {
  let [x, z] = [0.9, -0.8]
  for (let i = 0; i < 60; i++) {
    const before = errorAt(x, z)
    ;[x, z] = stepDown(x, z)
    assert.ok(errorAt(x, z) <= before + 1e-9)
  }
})
test('the starting point decides which valley it finds', () => {
  assert.ok(run(0.8, 0.8)[0] > 0.3)
  assert.ok(run(-0.8, -0.7)[0] < -0.3)
})
