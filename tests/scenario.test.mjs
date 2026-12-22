import assert from 'node:assert/strict'
import { test } from 'node:test'
import { LIMITS, neutral, pathShares, tightest } from '../src/brain/scenario.ts'

const all = (v) => Object.fromEntries(LIMITS.map((l) => [l.id, v]))
const sum = (s) => s.reduce((a, b) => a + b, 0)

test('the shares always add up to one', () => { for (const s of [all(0), neutral(), all(100)]) assert.ok(Math.abs(sum(pathShares(s)) - 1) < 1e-6) })
test('the expected path leads in the middle, and the limits decide the rest', () => {
  const lead = (s) => { const p = pathShares(s); return p.indexOf(Math.max(...p)) }
  assert.deepEqual([lead(all(0)), lead(neutral()), lead(all(100))], [0, 1, 2])
})
test('easing any single limit makes the fast path more likely', () => {
  for (const l of LIMITS) assert.ok(pathShares({ ...neutral(), [l.id]: 90 })[2] > pathShares(neutral())[2])
})
test('the strongest limit is named', () => {
  assert.equal(tightest(neutral()).id, 'reliability')
  assert.equal(tightest({ ...all(100), energy: 10 }).id, 'energy')
})
