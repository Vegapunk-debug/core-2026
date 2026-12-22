import assert from 'node:assert/strict'
import { test } from 'node:test'
import { WORDS, attentionFrom, attentionTable } from '../src/brain/attention.ts'

test('"it" looks mostly at "cup", not at "shelf"', () => {
  const shares = attentionFrom(WORDS.indexOf('it'))
  assert.equal(WORDS[shares.indexOf(Math.max(...shares))], 'cup')
  assert.ok(shares[WORDS.indexOf('cup')] > 2 * shares[WORDS.indexOf('shelf')])
})
test('each word shares out exactly one unit of attention', () => {
  for (const row of attentionTable()) assert.ok(Math.abs(row.reduce((a, b) => a + b, 0) - 1) < 1e-6)
})
