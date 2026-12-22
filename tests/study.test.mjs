import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { AREAS, levelFor, studyOrder, weekPlan } from '../src/diagnostic.ts'

const read = async (name) => JSON.parse(await readFile(new URL(`../data/study/${name}.json`, import.meta.url), 'utf8'))
const all = (level) => Object.fromEntries(AREAS.map((a) => [a.id, level]))

test('three questions sort into known, refresh and gap', () => {
  assert.deepEqual([3, 2, 1, 0].map((n) => levelFor(n, 3)), ['known', 'refresh', 'gap', 'gap'])
})

test('nothing to study when everything is known', () => assert.deepEqual(studyOrder(all('known')), []))

test('a known prerequisite is skipped', () => {
  assert.deepEqual(studyOrder({ ...all('known'), llm: 'gap' }), ['llm'])
})

test('gap prerequisites come before what needs them', () => {
  assert.deepEqual(studyOrder({ ...all('known'), llm: 'gap', dl: 'gap', maths: 'gap', ml: 'gap' }), ['maths', 'ml', 'dl', 'llm'])
})

test('weekly blocks add up, and exam weeks are lightest', () => {
  for (const hours of [2, 7, 12, 25, 40]) for (const type of ['normal', 'exam', 'internship']) {
    const plan = weekPlan(hours, type)
    assert.equal(plan.blocks.reduce((sum, b) => sum + b.hours, 0), plan.total)
  }
  assert.ok(weekPlan(12, 'exam').total < weekPlan(12, 'internship').total)
  assert.ok(weekPlan(12, 'internship').total < weekPlan(12, 'normal').total)
})

test('the diagnostic asks three answerable questions in each area', async () => {
  const questions = await read('questions')
  for (const { id } of AREAS) assert.equal(questions.filter((q) => q.area === id).length, 3, id)
  for (const q of questions) {
    assert.equal(q.options.length, 4, q.ask)
    assert.equal(new Set(q.options).size, 4, q.ask)
    assert.ok(q.answer >= 0 && q.answer < 4 && q.why, q.ask)
  }
  for (let i = 0; i < 4; i++) assert.ok(questions.filter((q) => q.answer === i).length >= 4, 'answers are spread out')
})

test('the roadmap has 18 complete months', async () => {
  const months = await read('roadmap')
  assert.equal(months.length, 18)
  for (const m of months) {
    for (const key of ['focus', 'job', 'ai', 'founder', 'outcome', 'project', 'review']) assert.ok(m[key]?.trim(), `${m.focus}: ${key}`)
    assert.match(m.outcome, /\d/, `${m.focus}: the outcome needs a number`)
  }
  assert.equal(new Set(months.map((m) => m.project)).size, 18)
})
