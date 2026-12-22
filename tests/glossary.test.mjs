import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const words = JSON.parse(await readFile(new URL('../data/glossary.json', import.meta.url), 'utf8'))
test('the glossary is in order, short and free of repeats', () => {
  const names = words.map((w) => w.word)
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'en')))
  assert.equal(new Set(names).size, names.length)
  for (const w of words) assert.ok(w.means.split(' ').length <= 20 && w.like.split(' ').length <= 16, w.word)
})
