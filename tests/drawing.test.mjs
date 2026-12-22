import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { inkOf, prepare, press, stroke } from '../src/brain/drawing.ts'
import { openModel, read } from '../src/brain/net.ts'

const net = openModel(JSON.parse(await readFile(new URL('../data/model/digits.json', import.meta.url), 'utf8')))
const draw = (...points) => {
  const grid = new Float32Array(784)
  for (let i = 1; i < points.length; i++) stroke(grid, ...points[i - 1], ...points[i])
  return grid
}
const circle = (cx, cy, rx, ry) => Array.from({ length: 25 }, (_, i) => [cx + rx * Math.cos((i / 24) * 6.2832), cy + ry * Math.sin((i / 24) * 6.2832)])

test('pressing near the edge stays inside the grid', () => {
  const grid = new Float32Array(784)
  press(grid, -0.5, 27.9)
  assert.ok(inkOf(grid) > 0 && grid.every((v) => v >= 0 && v <= 1))
})

test('an empty drawing stays empty', () => assert.equal(inkOf(prepare(new Float32Array(784))), 0))

test('hand-drawn strokes are read correctly wherever they are drawn', () => {
  const cases = [
    [0, draw(...circle(14, 14, 6, 9))],
    [0, draw(...circle(7, 9, 4, 6))],
    [1, draw([14, 4], [14, 24])],
    [1, draw([5, 3], [5, 14])],
    [7, draw([7, 5], [20, 5], [12, 24])],
    [3, draw([8, 6], [13, 4], [18, 7], [17, 11], [13, 13], [18, 16], [18, 21], [13, 24], [8, 22])],
    [2, draw([8, 8], [11, 4], [17, 5], [18, 10], [8, 23], [20, 23])],
  ]
  for (const [digit, grid] of cases) assert.equal(read(net, prepare(grid)).digit, digit)
})
