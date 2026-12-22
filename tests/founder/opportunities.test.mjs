import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const load = async (f) => JSON.parse(await readFile(new URL(`../../data/${f}.json`, import.meta.url), 'utf8'))
const ideas = await load('founder/opportunities'), events = [...(await load('events/before-2026')), ...(await load('events/2026'))], { forecasts } = await load('horizon')

test('every idea is complete and rests on evidence that exists', () => {
  assert.equal(new Set(ideas.map((i) => i.id)).size, ideas.length)
  for (const i of ideas) {
    for (const key of ['name', 'user', 'problem', 'today', 'smallest', 'firstStep', 'fails']) assert.ok(i[key]?.trim(), `${i.id}: ${key}`)
    assert.ok(i.evidence.length)
    for (const e of i.evidence) assert.ok(events.some((x) => x.id === e), `${i.id}: no event ${e}`)
    assert.ok(forecasts.some((f) => f.id === i.trend), `${i.id}: no forecast ${i.trend}`)
  }
})
