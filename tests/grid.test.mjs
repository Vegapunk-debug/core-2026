import assert from 'node:assert/strict'
import { test } from 'node:test'
import { TIERS, homeX, homeZ, makeGrid } from '../src/world/grid.ts'

test('the best quality has one tile for every number in the network', () => assert.equal(TIERS.high[0] * TIERS.high[1], 52650))
for (const tier of Object.keys(TIERS)) {
  test(`${tier}: every tile is used once and the pad is centred`, () => {
    const g = makeGrid(tier)
    assert.equal(new Set([...g.pad, ...g.free]).size, g.count)
    assert.ok(Math.abs(homeX(g, g.pad[0]) + homeX(g, g.pad[783])) <= 1)
    assert.ok(Math.abs(homeZ(g, g.pad[0]) + homeZ(g, g.pad[783])) <= 1)
  })
}
