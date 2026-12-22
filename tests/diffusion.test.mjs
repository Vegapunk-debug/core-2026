import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { STEPS, denoise, examplesOf, noise } from '../src/brain/diffusion.ts'
import { bytes, openModel, read } from '../src/brain/net.ts'
import { seeded } from '../src/brain/random.ts'

const load = async (name) => JSON.parse(await readFile(new URL(`../data/model/${name}.json`, import.meta.url), 'utf8'))
const net = openModel(await load('digits'))
const packed = bytes((await load('prototypes')).data)

test('noise turns into the digit that was asked for', () => {
  let right = 0
  for (let digit = 0; digit < 10; digit++) {
    const examples = examplesOf(packed, digit)
    let image = noise(seeded(digit + 1))
    for (let s = 0; s < STEPS; s++) image = denoise(image, examples, s)
    if (read(net, image.map((v) => Math.max(0, (v + 1) / 2))).digit === digit) right++
  }
  assert.ok(right >= 9, `${right} of 10`)
})
test('the same seed gives the same noise', () => assert.deepEqual(noise(seeded(4)), noise(seeded(4))))
