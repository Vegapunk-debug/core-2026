import { readdir, readFile } from 'node:fs/promises'

const BANNED = [
  [/box-shadow|text-shadow|drop-shadow/, 'shadow'],
  [/shadowMap|castShadow|receiveShadow/, 'WebGL shadow'],
  [/(linear|radial|conic)-gradient/, 'gradient'],
  [/backdrop-filter/, 'glass effect'],
  [/\p{Extended_Pictographic}/u, 'emoji'],
]
const root = new URL('../src/', import.meta.url)
const names = (await readdir(root, { recursive: true })).filter((n) => /\.(ts|css|html)$/.test(n))
const problems = []
for (const name of names) {
  const text = await readFile(new URL(name, root), 'utf8')
  for (const [pattern, label] of BANNED) if (pattern.test(text)) problems.push(`src/${name}: ${label}`)
}
problems.forEach((p) => console.error(p))
console.log(`${names.length} source files checked, ${problems.length} design problems`)
if (problems.length) process.exitCode = 1
