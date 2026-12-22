import assert from 'node:assert/strict'
import { test } from 'node:test'
import { embed, likeness, nearest } from '../../src/lab/embeddings.ts'

const v = embed('The cat drinks milk. The dog drinks water. The cat chases mice. The dog chases balls. The bank lends money. The bank stores money.')
test('words used in the same way end up close together', () => {
  assert.equal(nearest(v, 'cat')[0].word, 'dog')
  assert.ok(likeness(v.get('cat'), v.get('dog')) > likeness(v.get('cat'), v.get('bank')))
})
test('an unknown word has no neighbours', () => assert.deepEqual(nearest(v, 'zebra'), []))
