import { normal } from './random.ts'

export const STEPS = 48
const PIXELS = 784

/** Share of picture left at each step, from pure noise at 0 to a clear picture at STEPS. */
export const clarity = (step: number) => Math.sin((Math.PI / 2) * Math.min(1, 0.02 + (0.98 * step) / STEPS)) ** 2

export const noise = (random: () => number) => Float32Array.from({ length: PIXELS }, () => normal(random))

/**
 * One step from noise towards a picture. The best guess of the clean picture is an average of the examples,
 * weighted by how well each one explains what is visible now. Trained models estimate this with a network.
 */
export function denoise(image: Float32Array, examples: Float32Array[], step: number): Float32Array {
  const now = clarity(step), next = clarity(step + 1)
  const fits = examples.map((e) => {
    let far = 0
    for (let i = 0; i < PIXELS; i++) far += (image[i] - Math.sqrt(now) * e[i]) ** 2
    return -far / (2 * (1 - now) + 1e-6)
  })
  const best = Math.max(...fits)
  const weights = fits.map((f) => Math.exp(f - best))
  const total = weights.reduce((a, b) => a + b, 0)
  const out = new Float32Array(PIXELS)
  for (let i = 0; i < PIXELS; i++) {
    let guess = 0
    for (let k = 0; k < examples.length; k++) guess += (weights[k] / total) * examples[k][i]
    const left = (image[i] - Math.sqrt(now) * guess) / Math.sqrt(1 - now + 1e-6)
    out[i] = Math.sqrt(next) * guess + Math.sqrt(1 - next) * left
  }
  return out
}

/** Splits the packed example file into ten pictures of one digit, with values from -1 to 1. */
export function examplesOf(packed: Uint8Array, digit: number): Float32Array[] {
  return Array.from({ length: 10 }, (_, k) => {
    const from = (digit * 10 + k) * PIXELS
    return Float32Array.from(packed.subarray(from, from + PIXELS), (v) => v / 127.5 - 1)
  })
}
