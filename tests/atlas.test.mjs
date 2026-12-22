import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const axes = JSON.parse(await readFile(new URL('../data/atlas.json', import.meta.url), 'utf8'))
const all = axes.flatMap((a) => a.entries)

test('every type is complete and links only to types that exist', () => {
  const ids = new Set(all.map((e) => e.id))
  assert.equal(ids.size, all.length)
  for (const e of all) {
    for (const key of ['name', 'what', 'example', 'how', 'strengths', 'limits']) assert.ok(e[key]?.trim(), `${e.id}: ${key}`)
    for (const r of e.related) assert.ok(ids.has(r) && r !== e.id, `${e.id} -> ${r}`)
  }
})
test('anything beyond narrow AI is marked as disputed or hypothetical', () => {
  const status = Object.fromEntries(axes[0].entries.map((e) => [e.id, e.status]))
  assert.deepEqual(status, { narrow: 'Exists', general: 'Disputed', super: 'Hypothetical' })
})
