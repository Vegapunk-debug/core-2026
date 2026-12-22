import assert from 'node:assert/strict'
import { test } from 'node:test'
import { seeded } from '../../src/brain/random.ts'
import { chances, draw } from '../../src/lab/sampling.ts'

const words = [{ word: 'tea', score: 3 }, { word: 'coffee', score: 2 }, { word: 'soup', score: 0 }]
test('low temperature is nearly certain and high temperature is nearly even', () => {
  assert.ok(chances(words, 0.1, 1)[0].share > 0.99)
  assert.ok(chances(words, 50, 1)[0].share < 0.36)
})
test('top-p removes unlikely words and always keeps one', () => {
  assert.deepEqual(chances(words, 1, 0.9).filter((c) => c.kept).map((c) => c.word), ['tea', 'coffee'])
  assert.equal(chances(words, 1, 0).filter((c) => c.kept).length, 1)
})
test('many draws match the chances', () => {
  const options = chances(words, 1, 1), random = seeded(3)
  let tea = 0
  for (let i = 0; i < 4000; i++) if (draw(options, random) === 'tea') tea++
  assert.ok(Math.abs(tea / 4000 - options[0].share) < 0.03)
})
