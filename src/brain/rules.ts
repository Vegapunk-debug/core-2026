export const QUESTIONS = ['Does it have feathers?', 'Can it fly?', 'Does it swim?']

/** One ending for every combination of yes and no. An empty string is a case nobody wrote a rule for. */
const ENDINGS = ['Duck', 'Sparrow', 'Penguin', 'Ostrich', '', 'Bat', 'Salmon', 'Cat']

/** Position among the eight endings: yes is 0 and no is 1 at each question, from left to right. */
export const endingIndex = (answers: boolean[]) => answers.reduce((n, yes) => n * 2 + (yes ? 0 : 1), 0)

export function decide(answers: boolean[]): string {
  const ending = ENDINGS[endingIndex(answers)]
  return ending ? `The rules say: ${ending.toLowerCase()}.` : 'No rule covers this, so the program stops.'
}
