import { inkOf, prepare } from '../brain/drawing.ts'
import { queue, score, switchOff } from '../brain/damage.ts'
import { bytes, openModel, read, type ModelFile, type Reading } from '../brain/net.ts'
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

/** The network as it is now, with anything the visitor switched off left out. */
const mind = () => play.damage.mind ?? play.net!

let example: Reading | null = null
export const currentReading = (): Reading => play.reading ?? (example ??= read(mind(), sampleDigit(7)))

/** What the undamaged network says about the same drawing. */
export const healthyReading = (): Reading => read(play.net!, currentReading().input)

/** Switches off a share of the network, from 0 to 100, and reads the same drawing again. */
export function damage(change: Partial<Pick<typeof play.damage, 'share' | 'order' | 'seed'>>): void {
  if (!play.net || !play.packed) return
  const now = { ...play.damage, ...change }
  if (!now.place || now.order !== play.damage.order || now.seed !== play.damage.seed) now.place = queue(play.net, now.order, now.seed)
  now.mind = now.share ? switchOff(play.net, now.place, Math.round((now.place.length * now.share) / 100)) : null
  now.right = score(now.mind ?? play.net, play.packed)
  play.damage = now
  example = null
  if (play.reading) play.reading = read(now.mind ?? play.net, play.reading.input)
  poke()
}

export function readDrawing(): void {
  if (!play.net || inkOf(play.ink) < 6) return
  play.reading = read(mind(), prepare(play.ink))
  poke()
}

export function drawSample(digit: number): void {
  if (!play.net) return
  play.ink = sampleDigit(digit)
  play.reading = read(mind(), play.ink)
  poke()
}

export function clearDrawing(): void { play.ink = new Float32Array(784); play.reading = null; poke() }
