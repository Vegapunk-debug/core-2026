import type { Net, Reading } from '../../brain/net.ts'
import { CLAY, Draft, INK, PAPER, SIGNAL, mixed } from '../draft.ts'
import type { Grid } from '../grid.ts'

type Point = [number, number, number]
const LAYERS = [
  { count: 64, wide: 8, pitch: 3, at: [-2, 21, -4] as Point },
  { count: 32, wide: 4, pitch: 3, at: [18, 21, -8] as Point },
]
const spot = (layer: number, k: number): Point => {
  const { count, wide, pitch, at } = LAYERS[layer], tall = count / wide
  return [at[0] + ((k % wide) - (wide - 1) / 2) * pitch, at[1] - (Math.floor(k / wide) - (tall - 1) / 2) * pitch, at[2]]
}
const cell = (k: number): Point => [-30 + ((k % 28) - 13.5) * 0.92, 21 - (Math.floor(k / 28) - 13.5) * 0.92, 0]
const outSpot = (k: number): Point => [32, 32.5 - k * 2.55, -10]

export interface Link { layer: number; from: number; to: number; size: number }

/** The connections that carried the most signal for this drawing: input times weight. */
export function strongestLinks(net: Net, reading: Reading, keep = 9): Link[] {
  const inputs = [reading.input, reading.hidden1, reading.hidden2], outputs = [reading.hidden1, reading.hidden2, null]
  return inputs.flatMap((values, layer) => {
    const cols = net.shapes[layer][1], found: Link[] = []
    for (let from = 0; from < values.length; from++) for (let to = 0; to < cols; to++) {
      if (layer === 2 ? to !== reading.digit : !outputs[layer]![to]) continue
      const size = values[from] * net.weights[layer][from * cols + to]
      if (size > 0) found.push({ layer, from, to, size })
    }
    return found.sort((a, b) => b.size - a.size).slice(0, keep)
  })
}

/** The drawing on the left, two layers of neurons, and ten answers on the right. */
export function network(grid: Grid, strength: Float32Array, net: Net, reading: Reading): Draft {
  const d = new Draft(grid, strength, 'lit')
  grid.pad.forEach((i, k) => {
    d.used.add(i)
    const [x, y, z] = cell(k), ink = reading.input[k]
    d.put(i, x, y, z + ink * 1.2, 0.88, 1, ink > 0.05 ? mixed(CLAY, SIGNAL, Math.min(1, ink * 1.5)) : mixed(INK, CLAY, 0.35), 1)
  })
  d.patch()
  ;[reading.hidden1, reading.hidden2].forEach((values, layer) => {
    const top = Math.max(...values, 1e-6)
    values.forEach((v, k) => {
      const [x, y, z] = spot(layer, k), on = v / top
      d.add(`layer-${layer}`, x, y, z + on * 3, 2.7, 1 + on * 3, on > 0 ? mixed(CLAY, PAPER, on) : mixed(INK, CLAY, 0.25), 1)
    })
  })
  reading.chances.forEach((chance, k) => {
    const [x, y, z] = outSpot(k), win = k === reading.digit, i = d.take(k)
    d.put(i, x, y, z, 2.3, 1.4, win ? SIGNAL : PAPER, 1, 1)
    ;(d.groups.answers ??= []).push(i)
    for (let s = 0; s < Math.round(chance * 12); s++) d.add('bars', x + 2.4 + s * 1.1, y, z, 1.12, 1, win ? SIGNAL : CLAY, 1)
  })
  for (const { layer, from, to } of strongestLinks(net, reading)) {
    const a = layer === 0 ? cell(from) : spot(layer - 1, from), b: Point = layer === 2 ? [outSpot(to)[0] - 1.3, outSpot(to)[1], outSpot(to)[2]] : spot(layer, to)
    const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.2)
    for (let s = 1; s < steps; s++) {
      const t = s / steps, bend = Math.sin(Math.PI * t) * 3.5
      d.add('links', a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * (t * t * (3 - 2 * t)), a[2] + (b[2] - a[2]) * t + bend, 0.3, 0.3, layer === 2 ? SIGNAL : PAPER, 1)
    }
  }
  return d
}
