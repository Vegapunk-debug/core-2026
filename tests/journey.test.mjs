import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const read = async (name) => JSON.parse(await readFile(new URL(`../data/${name}.json`, import.meta.url), 'utf8'))
const skills = new Set((await read('study/skills')).map((s) => s.id))

test('the snapshot holds public facts only, in date order', async () => {
  const { repos } = await read('journey/repos')
  repos.forEach((r, i) => {
    assert.deepEqual(Object.keys(r), ['name', 'url', 'created', 'pushed', 'languages', 'about', 'skill'])
    assert.equal(r.url, `https://github.com/Vegapunk-debug/${r.name}`)
    assert.ok(r.pushed >= r.created && skills.has(r.skill) && r.languages.length)
    assert.ok(!/intern/i.test(r.about), 'nothing is called an internship')
    if (i) assert.ok(r.created >= repos[i - 1].created)
  })
})

test('each suggested project practises known skills and starts from a known idea', async () => {
  const ideas = new Set((await read('founder/opportunities')).map((i) => i.id)), projects = await read('journey/projects')
  assert.equal(projects.length, 3)
  for (const p of projects) { assert.ok(ideas.has(p.idea) && p.skills.every((s) => skills.has(s)), p.id); assert.ok(p.build && p.proof && p.weeks) }
})
