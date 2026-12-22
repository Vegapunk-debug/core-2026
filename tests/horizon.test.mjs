import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const { scheduled, forecasts, unknown } = JSON.parse(await readFile(new URL('../data/horizon.json', import.meta.url), 'utf8'))

test('scheduled items have a real future date and a source', () => {
  for (const s of scheduled) {
    assert.match(s.date, /^202[78]-\d\d-\d\d$/)
    assert.ok(!Number.isNaN(Date.parse(s.date)) && s.title && s.why)
    assert.ok(s.sources.length && s.sources.every((u) => u.startsWith('https://')))
  }
})
test('every forecast gives a range, its reasons and what would prove it wrong', () => {
  for (const f of forecasts) {
    assert.ok(f.low >= 0 && f.low < f.high && f.high <= 100, f.id)
    for (const key of ['claim', 'reasoning', 'assumes', 'wrongIf', 'sourceDate']) assert.ok(f[key]?.trim(), `${f.id}: ${key}`)
    assert.deepEqual(Object.keys(f.effects), ['students', 'jobs', 'startups', 'daily'])
    assert.ok(f.sources.length)
  }
})
test('open questions show more than one side', () => { for (const u of unknown) assert.ok(u.question.endsWith('?') && u.sides.length >= 2) })
