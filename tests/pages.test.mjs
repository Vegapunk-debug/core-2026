import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { test } from 'node:test'

const root = new URL('../', import.meta.url)
const pages = await Promise.all((await readdir(root)).filter((f) => f.endsWith('.html')).map(async (f) => [f, await readFile(new URL(f, root), 'utf8')]))

test('every page has its own title, description and icon', () => {
  const titles = pages.map(([, html]) => html.match(/<title>(.+?)<\/title>/)?.[1])
  assert.equal(new Set(titles).size, pages.length)
  for (const [name, html] of pages) {
    assert.match(html, /<meta name="description" content=".{40,}"/, name)
    assert.match(html, /rel="icon" href="\.\/icon\.svg"/, name)
  }
})
test('every page is part of the build', async () => {
  const config = await readFile(new URL('vite.config.ts', root), 'utf8')
  for (const [name] of pages) assert.ok(config.includes(`'${name}'`), name)
})
