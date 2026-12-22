export const FACTS = [
  { id: 'income', text: 'I or my family need steady income within a year' },
  { id: 'offer', text: 'I can get a paid offer now' },
  { id: 'users', text: 'At least three people have paid for something I made' },
  { id: 'savings', text: 'I can cover six months of living costs' },
  { id: 'research', text: 'I enjoy open questions more than finished products' },
  { id: 'proof', text: 'I have no finished project that a stranger uses' },
  { id: 'degree', text: 'The work I want asks for a higher degree' },
] as const
export type FactId = (typeof FACTS)[number]['id']
export interface Road { id: string; name: string; score: number; gain: string; cost: string; change: string; because: string[] }

const PULL: Record<string, Partial<Record<FactId, number>>> = {
  internship: { proof: 3, offer: 1, savings: -1, users: -1 },
  job: { income: 3, offer: 2, users: -1, research: -1 },
  startup: { users: 4, savings: 2, income: -3, proof: -2 },
  study: { research: 3, degree: 4, income: -2 },
}
const TEXT = {
  internship: ['Internship', 'Feedback from people who ship every week.', 'Low pay, and you work on their priorities.', 'Leave when you stop learning, or when a paid role is offered.'],
  job: ['Job', 'Income, a network, and practice at finishing things.', 'Less time for your own ideas.', 'Reconsider when strangers pay for your own project three months in a row.'],
  startup: ['Startup', 'Full ownership, and the fastest lessons about customers.', 'Unsteady income, and it may end with nothing to sell.', 'Stop or switch if ten honest conversations and 30 days bring no one who will pay.'],
  study: ['Higher study', 'Time and guidance for deep questions.', 'Fees and years without full income.', 'Apply only once you can name the group or question you would join for.'],
} as const

/** Ranks four roads by what is true today, and shows which facts moved each one. */
export function decide(facts: FactId[]): Road[] {
  return Object.entries(PULL).map(([id, pull]) => {
    const moved = facts.filter((f) => pull[f]), [name, gain, cost, change] = TEXT[id as keyof typeof TEXT]
    return { id, name, gain, cost, change, score: moved.reduce((s, f) => s + pull[f]!, 0), because: moved.map((f) => `${pull[f]! > 0 ? 'For' : 'Against'}: ${FACTS.find((x) => x.id === f)!.text.toLowerCase().replace(/^i /, 'I ')}`) }
  }).sort((a, b) => b.score - a.score)
}
