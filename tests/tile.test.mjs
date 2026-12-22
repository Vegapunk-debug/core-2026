import assert from 'node:assert/strict'
import { test } from 'node:test'
import { tileGeometry } from '../src/world/tile-geometry.ts'

test('every face of a tile points outwards', () => {
  const g = tileGeometry(1), p = g.attributes.position, n = g.attributes.normal, ix = g.index.array
  assert.equal(ix.length / 3, 20)
  for (let f = 0; f < ix.length; f += 3) {
    const [a, b, c] = [ix[f], ix[f + 1], ix[f + 2]].map((i) => [p.getX(i), p.getY(i), p.getZ(i)])
    const u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k])
    const cross = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
    assert.ok(cross[0] * n.getX(ix[f]) + cross[1] * n.getY(ix[f]) + cross[2] * n.getZ(ix[f]) > 0, `face ${f / 3}`)
  }
})
