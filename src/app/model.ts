import { inkOf, prepare } from '../brain/drawing.ts'
import { bytes, openModel, read, type ModelFile } from '../brain/net.ts'
import { play, poke } from './store.ts'

/** Loads the network and its example digits. They are small, and stay out of the first download. */
export async function loadModel(): Promise<void> {
  const [digits, examples] = await Promise.all([import('../../data/model/digits.json'), import('../../data/model/prototypes.json')])
  play.net = openModel(digits.default as unknown as ModelFile)
  play.packed = bytes(examples.default.data)
  poke()
}

/** One averaged handwritten example, used when nobody has drawn anything yet. */
export function sampleDigit(digit: number): Float32Array {
  const from = digit * 7840
  return Float32Array.from(play.packed!.subarray(from, from + 784), (v) => v / 255)
}

export const currentReading = () => play.reading ?? read(play.net!, sampleDigit(7))

export function readDrawing(): void {
  if (!play.net || inkOf(play.ink) < 6) return
  play.reading = read(play.net, prepare(play.ink))
  poke()
}

export function drawSample(digit: number): void {
  if (!play.net) return
  play.ink = sampleDigit(digit)
  play.reading = read(play.net, play.ink)
  poke()
}

export function clearDrawing(): void { play.ink = new Float32Array(784); play.reading = null; poke() }
