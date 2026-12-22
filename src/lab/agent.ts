export interface Step { kind: 'think' | 'use' | 'see' | 'done' | 'stop'; text: string }
export type Prices = Record<string, number>

const single = (name: string) => name.trim().toLowerCase().replace(/s$/, '')
const money = (v: number) => Math.round(v * 100) / 100

export function readPrices(text: string): Prices {
  const rows = text.split('\n').map((l) => l.match(/^\s*(.+?)\s*[:=]\s*(\d+(?:\.\d+)?)\s*$/)).filter((m) => m !== null)
  return Object.fromEntries(rows.map((m) => [single(m[1]), Number(m[2])]))
}

/**
 * A shopping agent with two tools, a price list and a calculator. It works one step at a time,
 * looks at each result, and stops when it is finished, stuck or out of steps.
 */
export function runAgent(request: string, prices: Prices, budget: number, limit: number): Step[] {
  const steps: Step[] = [], say = (kind: Step['kind'], text: string) => { steps.push({ kind, text }); return steps }
  const wanted = [...request.toLowerCase().matchAll(/(\d+)\s+([\p{L} ]+?)(?=,|\s+and\s|\.|$)/gu)].map((m) => ({ n: Number(m[1]), item: single(m[2]) }))
  if (!wanted.length) return say('stop', 'I could not find any items with a number, such as "3 pens". Please rewrite the request.')
  const tooMany = `I reached the limit of ${limit} tool uses before finishing.`
  let used = 0, total = 0
  say('think', `I need prices for ${wanted.map((w) => w.item).join(' and ')}, then a total.`)
  for (const { n, item } of wanted) {
    if (++used > limit) return say('stop', tooMany)
    say('use', `Look up the price of ${item}`)
    const price = prices[item]
    if (price === undefined) {
      say('see', `${item} is not on the list.`)
      return say('stop', `I will not guess a price. Add ${item} to the list or remove it from the request.`)
    }
    say('see', `${item} costs ${price}.`)
    total = money(total + n * price)
  }
  if (++used > limit) return say('stop', tooMany)
  say('use', `Calculate ${wanted.map((w) => `${w.n} x ${prices[w.item]}`).join(' + ')}`)
  say('see', `The total is ${total}.`)
  return total > budget
    ? say('stop', `That is ${money(total - budget)} over the budget of ${budget}, so I need your decision before going on.`)
    : say('done', `The order costs ${total} and fits the budget of ${budget}.`)
}
