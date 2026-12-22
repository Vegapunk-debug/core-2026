import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readPrices, runAgent } from '../../src/lab/agent.ts'

const prices = readPrices('Notebooks: 4\npen = 1.5\nnot a price')
const last = (...a) => runAgent(...a).at(-1)
test('the price list is read and bad lines are ignored', () => assert.deepEqual(prices, { notebook: 4, pen: 1.5 }))
test('it finishes when the order fits', () => { const s = last('Buy 3 notebooks and 2 pens', prices, 20, 5); assert.equal(s.kind, 'done'); assert.match(s.text, /15/) })
test('it asks a person when the budget is too small', () => assert.match(last('Buy 3 notebooks and 2 pens', prices, 10, 5).text, /5 over/))
test('it does not guess a missing price', () => assert.match(last('Buy 1 lamp', prices, 50, 5).text, /not guess/))
test('it respects its step limit', () => assert.match(last('Buy 3 notebooks and 2 pens', prices, 50, 1).text, /limit of 1/))
