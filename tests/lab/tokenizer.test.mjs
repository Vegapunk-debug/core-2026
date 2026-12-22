import assert from 'node:assert/strict'
import { test } from 'node:test'
import { decode, encode, learnMerges } from '../../src/lab/tokenizer.ts'

const text = 'low lower lowest slow slower slowest'
test('common pairs are joined first', () => assert.ok(learnMerges(text, 4).map((m) => m.join('')).some((t) => t === 'low' || t === 'lo')))
test('more joins never make more tokens, and nothing is lost', () => {
  let last = Infinity
  for (const n of [0, 2, 5, 20]) {
    const tokens = encode('slow newest lower', learnMerges(text, n))
    assert.ok(tokens.length <= last)
    assert.equal(decode(tokens), 'slow newest lower')
    last = tokens.length
  }
})
test('empty text has no tokens', () => assert.deepEqual(encode('  ', learnMerges('', 5)), []))
