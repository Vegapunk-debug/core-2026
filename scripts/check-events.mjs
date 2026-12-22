import { readdir, readFile } from 'node:fs/promises'
import { checkAll } from './event-rules.mjs'

const dir = new URL('../data/events/', import.meta.url)
const files = (await readdir(dir)).filter((name) => name.endsWith('.json')).sort()
const events = (await Promise.all(files.map(async (name) => JSON.parse(await readFile(new URL(name, dir), 'utf8'))))).flat()
const errors = checkAll(events)

for (const error of errors) console.error(error)
const in2026 = events.filter((event) => event.date?.startsWith('2026')).length
console.log(`${events.length} events: ${events.length - in2026} outside 2026, ${in2026} in 2026, ${errors.length} errors`)
if (errors.length) process.exitCode = 1
