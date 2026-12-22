import test from 'node:test'
import assert from 'node:assert/strict'
import { checkEvent, checkAll } from '../scripts/event-rules.mjs'

const valid = {
  id: 'example-event',
  date: '2026-03-04',
  datePrecision: 'day',
  title: 'Example',
  summary: 'A plain summary of what happened.',
  category: 'model',
  entities: ['Example Lab'],
  impact: 'Why this matters to ordinary people.',
  sources: [{ url: 'https://example.com/a', kind: 'primary' }],
  vendorClaim: false,
  confidence: 'high',
  verifiedAt: '2026-12-22',
}

test('accepts a complete event', () => {
  assert.deepEqual(checkEvent(valid), [])
})

test('rejects a date that is more exact than its stated precision', () => {
  assert.match(checkEvent({ ...valid, datePrecision: 'month' })[0], /precision/)
})

test('rejects a calendar date that does not exist', () => {
  assert.match(checkEvent({ ...valid, date: '2026-02-30' })[0], /real date/)
})

test('rejects an event without a source', () => {
  assert.match(checkEvent({ ...valid, sources: [] })[0], /source/)
})

test('rejects a source that is not https', () => {
  assert.match(checkEvent({ ...valid, sources: [{ url: 'ftp://x.y', kind: 'primary' }] })[0], /https/)
})

test('rejects an event verified before it happened', () => {
  assert.match(checkEvent({ ...valid, verifiedAt: '2026-01-01' })[0], /before/)
})

test('rejects duplicate ids across the set', () => {
  assert.ok(checkAll([valid, valid]).some((e) => /duplicate/.test(e)))
})
