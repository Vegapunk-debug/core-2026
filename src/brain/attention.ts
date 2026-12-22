import { softmax } from './net.ts'

export const WORDS = ['The', 'cup', 'fell', 'off', 'the', 'shelf', 'because', 'it', 'tipped']

/**
 * Small vectors written by hand for this example. A trained model learns thousands of numbers for each word.
 * The four places stand for: a thing, an action, a place, a small joining word.
 */
const OFFERS = [[0, 0, 0, 1], [2.4, 0.5, 0, 0], [0.2, 2.1, 0, 0], [0, 0.3, 0.8, 0.6], [0, 0, 0, 1], [1.2, 0, 2, 0], [0, 0.4, 0, 1.1], [0.9, 0, 0, 0.3], [0.2, 2.2, 0, 0]]
const LOOKS_FOR = [[1.2, 0, 0.3, 0], [0.4, 1.3, 0, 0], [1.3, 0.2, 0.5, 0], [0.3, 0.5, 1.4, 0], [0.8, 0, 1.2, 0], [0.4, 0.4, 0.6, 0], [0, 1.3, 0, 0.2], [1.7, 0.2, -0.6, -0.4], [1.4, 0.2, -0.3, 0]]

/** How much one word looks at every other word. The shares add up to one. */
export function attentionFrom(index: number): Float32Array {
  const query = LOOKS_FOR[index]
  return softmax(OFFERS.map((key) => key.reduce((sum, v, i) => sum + v * query[i], 0)))
}

export const attentionTable = () => WORDS.map((_, i) => attentionFrom(i))
