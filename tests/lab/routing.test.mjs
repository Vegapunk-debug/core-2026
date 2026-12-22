import assert from 'node:assert/strict'
import { test } from 'node:test'
import { route, workload } from '../../src/lab/routing.ts'

test('different words wake different experts', () => {
  assert.deepEqual(route('Why does 42% break parse(x); today', 1).map((r) => r.used[0]), [2, 3, 0, 3, 1, 3])
})
test('work equals words times experts used', () => assert.equal(workload(route('one two 3', 2)).reduce((a, b) => a + b, 0), 6))
