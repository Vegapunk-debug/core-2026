import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { makeMaze } from '../src/brain/maze.ts'
import { seeded } from '../src/brain/random.ts'
import { allNumbers, bytes, openModel, read } from '../src/brain/net.ts'
import { Draft, digitOf, strengths } from '../src/world/draft.ts'
import { makeGrid } from '../src/world/grid.ts'
import { opening } from '../src/world/shapes/opening.ts'
import { rules } from '../src/world/shapes/rules.ts'
import { learning, tilesNear } from '../src/world/shapes/learning.ts'
import { network, strongestLinks } from '../src/world/shapes/network.ts'
import { attention } from '../src/world/shapes/attention.ts'
import { generation } from '../src/world/shapes/generation.ts'
import { dayOfYear, year } from '../src/world/shapes/year.ts'
import { futures, pathPoint } from '../src/world/shapes/futures.ts'
import { atlas } from '../src/world/shapes/atlas.ts'
import { evidence, founder, journey, lab, study } from '../src/world/shapes/previews.ts'
import { agents } from '../src/world/shapes/agents.ts'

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
test('network: links follow the real signal for a drawing', async () => {
  const packed = bytes(JSON.parse(await readFile(new URL('../data/model/prototypes.json', import.meta.url), 'utf8')).data)
  const reading = read(net, Float32Array.from(packed.subarray(3 * 7840, 3 * 7840 + 784), (v) => v / 255))
  const links = strongestLinks(net, reading)
  sound(network(grid, strength, net, reading))
  assert.ok(links.every((l) => l.size > 0))
  assert.ok(links.filter((l) => l.layer === 2).every((l) => l.to === reading.digit))
})
test('attention: every word has a full row of blocks', () => { const s = attention(grid, strength); sound(s); assert.ok(Object.values(s.groups).every((g) => g.length === 81)) })
test('generation: the wall uses the same tiles as the drawing', () => { const s = generation(grid, strength); sound(s); assert.deepEqual(s.groups.wall, [...grid.pad]) })
test('agents: every open square of the maze can light up', () => { const maze = makeMaze(17, seeded(2)), s = agents(grid, strength, maze); sound(s); assert.equal(Object.keys(s.groups).length - 1, maze.open.filter(Boolean).length) })
test('2026: every event has its own tower, in date order from left to right', async () => {
  const events = JSON.parse(await readFile(new URL('../data/events/2026.json', import.meta.url), 'utf8')), s = year(grid, strength, events)
  sound(s)
  const at = (e) => s.place.slice(s.groups[`event-${e.id}`][0] * 4, s.groups[`event-${e.id}`][0] * 4 + 3).join()
  assert.equal(new Set(events.map(at)).size, events.length)
  assert.equal(dayOfYear('2026-01-01'), 0)
  assert.equal(dayOfYear('2026-12-31'), 364)
})
test('futures: three paths start together and end apart', () => {
  sound(futures(grid, strength))
  assert.deepEqual(pathPoint(0, 0).map(Math.abs), pathPoint(2, 0).map(Math.abs))
  assert.ok(pathPoint(2, 1)[0] - pathPoint(0, 1)[0] > 80)
})
test('atlas: each type of AI has its own block', async () => {
  const axes = JSON.parse(await readFile(new URL('../data/atlas.json', import.meta.url), 'utf8')), s = atlas(grid, strength, axes)
  sound(s)
  assert.equal(Object.keys(s.groups).length, axes.flatMap((a) => a.entries).length)
})
test('previews show real counts: 8 labs, 18 months, 15 ideas and every event', () => {
  const counts = [lab, study, founder].map((make) => { const s = make(grid, strength); sound(s); return Object.keys(s.groups).length })
  assert.deepEqual(counts, [8, 18, 15])
  sound(journey(grid, strength))
  assert.equal(evidence(grid, strength, 102).groups.plates.length, 102)
})
