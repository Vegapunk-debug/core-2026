import test from 'node:test'
import assert from 'node:assert/strict'
import { STRATA, CORE_HEIGHT, decimalYear, heightAt, yearAt } from '../src/timescale.ts'

test('strata join without gaps or overlaps', () => {
  for (let i = 1; i < STRATA.length; i++) assert.equal(STRATA[i].from, STRATA[i - 1].to)
})

test('later dates always sit higher', () => {
  const dates = ['1950', '1956-06', '1997-05-11', '2012', '2017-06-12', '2022-11-30', '2026-01-07', '2026-12-21']
  const heights = dates.map((d) => heightAt(decimalYear(d)))
  assert.deepEqual(heights, [...heights].sort((a, b) => a - b))
  assert.equal(new Set(heights).size, heights.length)
})

test('height and year convert back to each other', () => {
  for (const year of [1950, 1980, 2014.5, 2024, 2026.5]) assert.ok(Math.abs(yearAt(heightAt(year)) - year) < 1e-6)
})

test('nothing from 2026 is placed in undrilled ground', () => {
  assert.ok(heightAt(decimalYear('2026-12-31')) < CORE_HEIGHT)
})
