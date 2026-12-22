// Opens every address the site links to and lists the ones that fail. Run by hand: npm run links
import { readFile, readdir } from 'node:fs/promises'

const root = new URL('../data/', import.meta.url), urls = new Map()
for (const file of await readdir(root, { recursive: true })) {
  if (!file.endsWith('.json') || file.startsWith('model')) continue
  for (const [url] of (await readFile(new URL(file, root), 'utf8')).matchAll(/https:\/\/[^"\s]+/g)) if (!urls.has(url)) urls.set(url, file)
}

const failed = [], refused = [], list = [...urls]
async function visit() {
  for (let next = list.pop(); next; next = list.pop()) {
    const [url, file] = next
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } })
      await r.body?.cancel()
      if ([401, 403, 429].includes(r.status)) refused.push(`${r.status} ${url}`)
      else if (!r.ok) failed.push(`${r.status} ${url} (${file})`)
    } catch (e) { failed.push(`${e.name} ${url} (${file})`) }
  }
}
await Promise.all(Array.from({ length: 12 }, visit))
console.log(`${urls.size} links checked, ${refused.length} refused automated visits, ${failed.length} failed`)
if (refused.length) console.log(`Refused, open by hand:\n${refused.join('\n')}`)
if (failed.length) { console.log(`Failed:\n${failed.join('\n')}`); process.exitCode = 1 }
