import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addDays, queue, review } from '../../src/study/repeat.ts'

test('waits grow with each correct answer and never pass the last one', () => {
  let card, day = '2026-12-22'
  const waits = []
  for (let i = 0; i < 8; i++) { const next = review(card, true, day); waits.push((Date.parse(next.due) - Date.parse(day)) / 864e5); card = next; day = next.due }
  assert.deepEqual(waits, [1, 3, 7, 14, 30, 60, 60, 60])
})
test('a forgotten card starts again tomorrow', () => assert.deepEqual(review({ step: 4, due: '2026-12-22' }, false, '2026-12-22'), { step: 0, due: '2026-12-23' }))
test('days roll over months, years and leap days', () => { assert.equal(addDays('2026-12-31', 1), '2027-01-01'); assert.equal(addDays('2028-02-28', 1), '2028-02-29') })
test('due cards come first, oldest first, then new ones', () => {
  const cards = { a: { step: 1, due: '2026-12-22' }, b: { step: 1, due: '2026-12-20' }, c: { step: 2, due: '2026-12-30' } }
  assert.deepEqual(queue(['a', 'b', 'c', 'd', 'e', 'f'], cards, '2026-12-22', 2), ['b', 'a', 'd', 'e'])
})
