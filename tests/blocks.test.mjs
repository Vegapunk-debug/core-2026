import assert from 'node:assert/strict'
import { test } from 'node:test'
import { blocksFor } from '../src/world/blocks.ts'

test('each page has its own shape, and evidence has one plate per event', () => {
  assert.equal(blocksFor('lab', 0).length, 8 * 36)
  assert.equal(blocksFor('study', 0).length, 18 * 9)
  assert.equal(blocksFor('evidence', 102).length, 102)
  assert.equal(blocksFor('story', 0), null)
})
test('blocks stand on or above the floor and are drawn back to front', () => {
  for (const view of ['lab', 'study', 'founder', 'journey', 'evidence']) {
    const all = blocksFor(view, 102)
    for (const [i, b] of all.entries()) {
      assert.ok(b.low >= 0 && b.high > b.low, view)
      if (i) assert.ok(b.x + b.z >= all[i - 1].x + all[i - 1].z - 1e-6)
    }
  }
})
