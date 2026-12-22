import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dilute, runway, stake, unitEconomics, valueNeeded } from '../../src/founder/money.ts'

test('one customer: 10 a month, 4 to serve, a tenth leave each month', () => {
  const u = unitEconomics(10, 4, 10, 20)
  assert.deepEqual([u.margin, u.months, u.lifetime, u.ratio], [6, 10, 60, 3])
})
test('selling below cost never pays back', () => assert.equal(unitEconomics(3, 4, 5, 10).payback, Infinity))
test('money runs out when spending is higher than income', () => {
  assert.equal(runway(1000, 100, 0, 0), 10)
  assert.equal(runway(1000, 100, 120, 0), Infinity)
  assert.equal(runway(1000, 100, 50, 20), Infinity)
})
test('two rounds at a fifth each leave 64 percent', () => {
  const after = dilute(100, [{ raised: 1, before: 4, pool: 0 }, { raised: 2, before: 8, pool: 0 }])
  assert.ok(Math.abs(after[1] - 64) < 1e-9)
})
test('a tenth of a company must be worth ten times the goal', () => { assert.equal(valueNeeded(1e9, 10), 1e10); assert.equal(stake(1e10, 10), 1e9) })
