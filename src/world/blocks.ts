import type { Shape } from './draft.ts'
import { makeGrid } from './grid.ts'
import { evidence, founder, journey, lab, study } from './shapes/previews.ts'

/** A box standing on the floor: centre, height of its top, footprint and colour. */
export interface Block { x: number; z: number; low: number; high: number; wide: number; deep: number; colour: [number, number, number] }

const grid = makeGrid('low'), flat = new Float32Array(grid.count)
const SHAPES: Record<string, (events: number) => Shape> = {
  lab: () => lab(grid, flat), study: () => study(grid, flat), founder: () => founder(grid, flat), journey: () => journey(grid, flat), evidence: (n) => evidence(grid, flat, n),
}
const screen = (v: number) => Math.round(255 * v ** (1 / 2.2))

/** These climb away from the viewer, so every step can be seen. */
const CLIMBS = new Set(['study', 'journey'])

/** The raised part of a view's shape, for pages that draw it without a graphics card. Null when the view has no shape here. */
export function blocksFor(view: string, events: number): Block[] | null {
  const shape = SHAPES[view]?.(events)
  if (!shape) return null
  return Object.values(shape.groups).flat().map((i) => {
    const [x, y, z, size] = shape.place.subarray(i * 4, i * 4 + 4), [r, g, b, thick] = shape.paint.subarray(i * 4, i * 4 + 4)
    const stands = shape.turn[i * 2] > 0.5
    const [bx, bz] = CLIMBS.has(view) ? [z, -x] : [x, z]
    return { x: bx, z: bz, low: stands ? y - size / 2 : Math.max(0, y - thick), high: stands ? y + size / 2 : y, wide: size, deep: stands ? thick : size, colour: [screen(r), screen(g), screen(b)] as Block['colour'] }
  }).sort((a, b) => a.x + a.z - b.x - b.z || a.high - b.high)
}
