import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { queue, score, switchOff } from '../src/brain/damage.ts'
import { allNumbers, bytes, openModel } from '../src/brain/net.ts'

const load = async (name) => JSON.parse(await readFile(new URL(`../data/model/${name}.json`, import.meta.url), 'utf8'))
const net = openModel(await load('digits')), packed = bytes((await load('prototypes')).data)
const total = allNumbers(net).length

test('every number has its own place in the queue', () => {
  for (const order of ['random', 'smallest']) assert.equal(new Set(queue(net, order)).size, total)
  assert.notDeepEqual(queue(net, 'random', 1), queue(net, 'random', 2))
  assert.deepEqual(queue(net, 'random', 1), queue(net, 'random', 1))
})
test('switching numbers off changes exactly those, and never the original', () => {
  const before = allNumbers(net), place = queue(net, 'random'), after = allNumbers(switchOff(net, place, 5000))
  assert.deepEqual(allNumbers(net), before)
  after.forEach((v, i) => assert.equal(v, place[i] < 5000 ? 0 : before[i]))
})
test('the smallest numbers go first when asked', () => {
  const numbers = allNumbers(net).map(Math.abs), place = queue(net, 'smallest'), half = total / 2
  let off = 0, on = Infinity
  numbers.forEach((v, i) => { if (place[i] < half) off = Math.max(off, v); else on = Math.min(on, v) })
  assert.ok(off <= on)
})
test('losing the smallest numbers hurts far less than losing random ones', () => {
  const at = (order, seed) => score(switchOff(net, queue(net, order, seed), Math.round(total * 0.6)), packed)
  assert.ok(at('smallest') >= 95)
  for (const seed of [1, 2, 3, 4]) assert.ok(at('random', seed) < 60)
})
test('with everything switched off, the network can only guess', () => assert.equal(score(switchOff(net, queue(net, 'random'), total), packed), 10))
