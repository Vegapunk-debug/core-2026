import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const read = async (name) => JSON.parse(await readFile(new URL(`../data/study/${name}.json`, import.meta.url), 'utf8'))
const skills = await read('skills')

test('each skill can be learned, practised and checked', () => {
  for (const s of skills) {
    assert.ok(s.plain && s.project && s.check, s.id)
    assert.ok(s.resources.length && s.exercises.length >= 2 && s.cards.length >= 4 && s.quiz.length >= 2, s.id)
    for (const r of s.resources) assert.equal(new URL(r.url).protocol, 'https:')
    for (const q of s.quiz) assert.ok(q.options[q.answer] && q.why, q.ask)
  }
})
test('prerequisites come earlier, so no skill waits for itself', () => {
  const before = new Set()
  for (const s of skills) { for (const n of s.needs) assert.ok(before.has(n), `${s.id} needs ${n}`); before.add(s.id) }
})
test('papers point to arXiv, belong to a known skill', async () => {
  const papers = await read('papers')
  assert.equal(new Set(papers.map((p) => p.url)).size, papers.length)
  for (const p of papers) { assert.match(p.url, /^https:\/\/arxiv\.org\/abs\/\d{4}\.\d{4,5}$/); assert.ok(skills.some((s) => s.id === p.skill)); assert.ok(p.question && p.look) }
})
test('interview questions say what a good answer covers', async () => {
  const all = await read('interview')
  assert.equal(new Set(all.map((q) => q.id)).size, all.length)
  for (const kind of ['coding', 'ml', 'llm', 'design', 'people']) assert.ok(all.filter((q) => q.kind === kind && q.good.length > 30).length >= 3, kind)
})
