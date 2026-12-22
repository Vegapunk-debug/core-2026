import assert from 'node:assert/strict'
import { test } from 'node:test'
import { decide } from '../../src/founder/decide.ts'

const first = (...facts) => decide(facts)[0].id
test('the facts decide the order', () => {
  assert.equal(first('income', 'offer'), 'job')
  assert.equal(first('users', 'savings'), 'startup')
  assert.equal(first('research', 'degree'), 'study')
  assert.equal(first('proof'), 'internship')
})
test('needing income counts against a startup and says so', () => assert.ok(decide(['income']).find((r) => r.id === 'startup').because[0].startsWith('Against')))
test('every road has a condition for changing direction', () => assert.ok(decide([]).every((r) => r.change)))
