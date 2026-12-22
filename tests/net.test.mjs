import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { allNumbers, bytes, openModel, read, softmax } from '../src/brain/net.ts'

const load = async (name) => JSON.parse(await readFile(new URL(`../data/model/${name}.json`, import.meta.url), 'utf8'))
const net = openModel(await load('digits'))
const samples = bytes((await load('prototypes')).data)

test('the network holds exactly 52,650 numbers, one for each tile', () => {
  assert.equal(allNumbers(net).length, 52650)
  assert.equal(270 * 195, 52650)
})

test('chances add up to one', () => {
  const sum = softmax([3, 1, -2]).reduce((a, b) => a + b, 0)
  assert.ok(Math.abs(sum - 1) < 1e-6)
})

test('the network reads the averaged digits', () => {
  let right = 0
  for (let k = 0; k < 100; k++) {
    const image = Float32Array.from(samples.subarray(k * 784, k * 784 + 784), (v) => v / 255)
    if (read(net, image).digit === Math.floor(k / 10)) right++
  }
  assert.ok(right >= 95, `read ${right} of 100`)
})
