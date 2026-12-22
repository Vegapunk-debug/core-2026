export type AreaId = 'python' | 'maths' | 'ml' | 'dl' | 'llm' | 'dsa' | 'sql' | 'deploy'
export interface Area { id: AreaId; name: string; needs: AreaId[]; start: string }
export type Level = 'known' | 'refresh' | 'gap'

export const AREAS: Area[] = [
  { id: 'python', name: 'Python', needs: [], start: 'Write a small script that reads a CSV file, cleans it and tests its own output.' },
  { id: 'maths', name: 'Maths', needs: [], start: 'Work through vectors, derivatives and probability with small numbers by hand.' },
  { id: 'dsa', name: 'Data structures and algorithms', needs: ['python'], start: 'Practise arrays, hash maps and two pointers before trees and graphs.' },
  { id: 'sql', name: 'SQL', needs: [], start: 'Practise joins, grouping and window functions on one real dataset.' },
  { id: 'ml', name: 'Machine learning', needs: ['python', 'maths'], start: 'Train a baseline, split the data properly and explain every error it makes.' },
  { id: 'dl', name: 'Deep learning', needs: ['ml'], start: 'Write a two-layer network and its training loop without a framework.' },
  { id: 'llm', name: 'Large language models', needs: ['dl'], start: 'Build attention for one short sentence, then a small retrieval app with an evaluation set.' },
  { id: 'deploy', name: 'Deployment', needs: ['python'], start: 'Put one model behind an API, in a container, with tests that run on every push.' },
]

export function levelFor(right: number, asked: number): Level {
  if (right === asked) return 'known'
  return right * 2 >= asked ? 'refresh' : 'gap'
}

/** Gaps in the order to study them. A known or nearly known prerequisite is never added. */
export function studyOrder(levels: Record<AreaId, Level>): AreaId[] {
  const order: AreaId[] = []
  const visit = (id: AreaId) => {
    if (levels[id] !== 'gap' || order.includes(id)) return
    AREAS.find((a) => a.id === id)!.needs.forEach(visit)
    order.push(id)
  }
  AREAS.forEach((a) => visit(a.id))
  return order
}

export type WeekType = 'normal' | 'exam' | 'internship'
export interface Block { name: string; hours: number; detail: string }

const WEEKS: Record<WeekType, { share: number; blocks: [string, number, string][] }> = {
  normal: { share: 1, blocks: [
    ['Monthly project', 0.4, 'Build one visible piece and commit it.'],
    ['Job-ready practice', 0.3, 'DSA, SQL and one interview question answered aloud.'],
    ['Founder work', 0.15, 'Talk to one possible user, or write up what the last one said.'],
    ['Review', 0.15, 'Go over what you got wrong this week and read part of one paper.'],
  ] },
  exam: { share: 0.3, blocks: [
    ['Review', 0.6, 'Short recall practice, linked to your exam subjects where you can.'],
    ['Job-ready practice', 0.4, 'Two or three easy problems, only to keep the habit.'],
  ] },
  internship: { share: 0.5, blocks: [
    ['Work evidence', 0.3, 'Write down what you did and what changed. Keep confidential details out.'],
    ['Monthly project', 0.4, 'Do the smallest next step and leave larger features for a normal week.'],
    ['Job-ready practice', 0.3, 'One DSA and one SQL session.'],
  ] },
}

/** Splits the week in half-hour steps. Blocks always add up to the total. */
export function weekPlan(hours: number, type: WeekType): { total: number; blocks: Block[] } {
  const { share, blocks } = WEEKS[type]
  const total = Math.max(1, Math.round(hours * share * 2) / 2)
  let left = total
  const planned = blocks.map(([name, part, detail], i) => {
    const amount = i === blocks.length - 1 ? left : Math.min(left, Math.round(total * part * 2) / 2)
    left -= amount
    return { name, hours: amount, detail }
  })
  return { total, blocks: planned.filter((b) => b.hours > 0) }
}
