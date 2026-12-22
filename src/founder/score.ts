export interface Measure { id: string; name: string; ask: string; low: string; high: string; weight: number }

/** Each answer runs from 1 to 5, and 5 is always the better answer. */
export const MEASURES: Measure[] = [
  { id: 'pain', name: 'Pain', ask: 'How much does the problem hurt?', low: 'Mildly annoying', high: 'Costs money or sleep every week', weight: 3 },
  { id: 'urgency', name: 'Urgency', ask: 'Do they need it solved now?', low: 'Some day', high: 'This month', weight: 2 },
  { id: 'reach', name: 'Reachable users', ask: 'Can you talk to ten of them this week?', low: 'I know none', high: 'I know ten by name', weight: 3 },
  { id: 'pay', name: 'Willingness to pay', ask: 'Do they already pay to fix it?', low: 'They expect it free', high: 'They pay for something worse', weight: 3 },
  { id: 'fit', name: 'Skill fit', ask: 'Can you build the first version alone in 30 days?', low: 'I would need a team', high: 'I have built something close', weight: 2 },
  { id: 'defence', name: 'Defensibility', ask: 'Does it get harder to copy as it grows?', low: 'A weekend to copy', high: 'It gains data, trust or habits', weight: 1 },
  { id: 'cost', name: 'AI cost', ask: 'Is each use cheap compared with the price?', low: 'Costs more than it earns', high: 'Almost nothing', weight: 1 },
  { id: 'risk', name: 'Low risk', ask: 'What happens when the AI is wrong?', low: 'Someone is harmed', high: 'It is easy to notice and undo', weight: 2 },
]

export type Answers = Record<string, number>
export interface Verdict { score: number; lines: string[]; blocker: string | null; next: string }

const NEXT: Record<string, string> = {
  pain: 'Ask five people about the last time it happened and what it cost them.',
  urgency: 'Find the date that forces a decision, such as an exam, a deadline or a tax form.',
  reach: 'Choose a group you already belong to, then ask for ten short conversations.',
  pay: 'Offer to solve it by hand for a small price before you write code.',
  fit: 'Cut the idea down until one screen does one job.',
  defence: 'Decide what you will know after 100 users that a newcomer will not.',
  cost: 'Measure the cost of 100 real uses with the smallest model that works.',
  risk: 'Add a person who approves the result before it reaches anyone.',
}

/** A weighted average from 0 to 100, with the reason for every part and a warning when one weak answer decides it. */
export function scoreIdea(answers: Answers): Verdict {
  const total = MEASURES.reduce((s, m) => s + m.weight, 0), of = (m: Measure) => Math.min(5, Math.max(1, answers[m.id] ?? 3))
  const score = Math.round(MEASURES.reduce((s, m) => s + ((of(m) - 1) / 4) * m.weight, 0) / total * 100)
  const lines = MEASURES.map((m) => `${m.name}: ${of(m)} of 5, counted ${m.weight === 1 ? 'once' : m.weight === 2 ? 'twice' : 'three times'}. ${of(m) <= 2 ? m.low : of(m) >= 4 ? m.high : 'In between'}.`)
  const worst = [...MEASURES].sort((a, b) => (5 - of(b)) * b.weight - (5 - of(a)) * a.weight)[0]
  const stop = MEASURES.find((m) => of(m) === 1 && ['pain', 'pay', 'reach', 'risk'].includes(m.id))
  return { score, lines, blocker: stop ? `${stop.name} is at its lowest. A high total cannot make up for that.` : null, next: NEXT[(stop ?? worst).id] }
}
