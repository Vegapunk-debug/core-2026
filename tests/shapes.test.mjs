import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { allNumbers, openModel } from '../src/brain/net.ts'
import { Draft, digitOf, strengths } from '../src/world/draft.ts'
import { makeGrid } from '../src/world/grid.ts'
import { opening } from '../src/world/shapes/opening.ts'
import { rules } from '../src/world/shapes/rules.ts'
import { learning, tilesNear } from '../src/world/shapes/learning.ts'

const net = openModel(JSON.parse(await readFile(new URL('../data/model/digits.json', import.meta.url), 'utf8')))
const grid = makeGrid('low')
const strength = strengths(allNumbers(net), grid.count)

export function sound(shape) {
  assert.ok([...shape.place, ...shape.paint, ...shape.turn].every(Number.isFinite), 'every value is a number')
  for (const [name, tiles] of Object.entries(shape.groups)) {
    assert.equal(new Set(tiles).size, tiles.length, `${name} repeats a tile`)
    assert.ok(tiles.every((i) => i >= 0 && i < grid.count))
  }
}

test('each digit from 0 to 9 appears on about a tenth of the tiles', () => {
  const counts = Array(10).fill(0)
  for (const s of strength) counts[digitOf(s)]++
  for (const n of counts) assert.ok(Math.abs(n / grid.count - 0.1) < 0.03)
})
test('the floor is sound and never hands out the same tile twice', () => {
  const floor = new Draft(grid, strength, 'night')
  sound(floor)
  const taken = Array.from({ length: 500 }, (_, k) => floor.take(k % 3 ? undefined : k % 10))
  assert.equal(new Set(taken).size, 500)
})
test('opening: 784 tiles invite a drawing', () => { const s = opening(grid, strength); sound(s); assert.equal(s.groups.pad.length, 784) })
test('rules: one question leads to eight endings', () => { const s = rules(grid, strength); sound(s); assert.equal(Object.keys(s.groups).filter((g) => g.startsWith('node-3')).length, 8) })
test('learning: lower error means lower ground', () => {
  const s = learning(grid, strength), high = (x, z) => s.place[tilesNear(grid, x, z)[0] * 4 + 1]
  sound(s)
  assert.ok(high(0.42, 0.25) < high(-0.45, -0.3) && high(-0.45, -0.3) < high(0.9, -0.8))
})
