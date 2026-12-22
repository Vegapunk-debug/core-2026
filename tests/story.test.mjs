import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const read = async (name) => JSON.parse(await readFile(new URL(`../data/${name}.json`, import.meta.url), 'utf8'))

test('every milestone before 2026 belongs to exactly one scene, in date order', async () => {
  const story = await read('story'), events = await read('events/before-2026')
  assert.deepEqual(Object.values(story).flat().sort(), events.map((e) => e.id).sort())
  for (const ids of Object.values(story)) {
    const dates = ids.map((id) => events.find((e) => e.id === id).date)
    assert.deepEqual(dates, [...dates].sort())
  }
})
