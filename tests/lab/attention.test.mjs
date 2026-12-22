import assert from 'node:assert/strict'
import { test } from 'node:test'
import { attend } from '../../src/lab/attention.ts'

const t = (word, seeks, offers, carries) => ({ word, seeks, offers, carries })
const tokens = [t('dog', [0, 1], [3, 0], 10), t('barked', [3, 0], [0, 2], 20), t('loudly', [0, 3], [0, 0], 30)]
test('a word looks at the word that offers what it seeks', () => { const { shares } = attend(tokens, 1, false); assert.equal(shares.indexOf(Math.max(...shares)), 0) })
test('looking only backwards hides later words', () => { const { shares } = attend(tokens, 1, true); assert.equal(shares[2], 0); assert.ok(Math.abs(shares[0] + shares[1] - 1) < 1e-6) })
test('the result stays between the smallest and largest value', () => { const { mixed } = attend(tokens, 2, false); assert.ok(mixed >= 10 && mixed <= 30) })
