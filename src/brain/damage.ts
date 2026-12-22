import { allNumbers, read, type Net } from './net.ts'
import { seeded } from './random.ts'

/** Which numbers are switched off first. */
export type Order = 'random' | 'smallest'

/** Every number's place in the queue for being switched off: 0 goes first. */
export function queue(net: Net, order: Order, seed = 1): Uint32Array {
  const numbers = allNumbers(net), list = Array.from(numbers.keys())
  if (order === 'smallest') list.sort((a, b) => Math.abs(numbers[a]) - Math.abs(numbers[b]))
  else {
    const random = seeded(seed)
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]] }
  }
  const place = new Uint32Array(list.length)
  list.forEach((index, at) => { place[index] = at })
  return place
}

/** A copy of the network in which the first `count` numbers in the queue are zero. The original is untouched. */
export function switchOff(net: Net, place: Uint32Array, count: number): Net {
  let at = 0
  const cut = (part: Float32Array) => part.map((v) => (place[at++] < count ? 0 : v))
  return { weights: net.weights.map(cut), biases: net.biases.map(cut), shapes: net.shapes }
}

/** How many of the 100 example digits, ten of each, the network still reads correctly. */
export function score(net: Net, packed: Uint8Array): number {
  let right = 0
  for (let k = 0; k < 100; k++) {
    const image = Float32Array.from(packed.subarray(k * 784, k * 784 + 784), (v) => v / 255)
    if (read(net, image).digit === Math.floor(k / 10)) right++
  }
  return right
}
