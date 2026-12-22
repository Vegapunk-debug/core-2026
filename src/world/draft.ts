import { homeX, homeZ, type Grid } from './grid.ts'

export type Colour = readonly [number, number, number]
export interface Shape {
  /** x, y, z of the top face, then width, for every tile. */
  place: Float32Array
  /** Red, green, blue, then thickness. */
  paint: Float32Array
  /** Tilt (1 faces the viewer) and turn in radians. */
  turn: Float32Array
  /** Named sets of tiles that can light up. */
  groups: Record<string, number[]>
  /** Tiles lifted out of the floor to build the shape. */
  used: Iterable<number>
}

export const hex = (code: string): Colour => [1, 3, 5].map((i) => (parseInt(code.slice(i, i + 2), 16) / 255) ** 2.2) as unknown as Colour
export const mixed = (a: Colour, b: Colour, t: number): Colour => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

export const INK = hex('#0E0D0B'), PAPER = hex('#F2EEE6'), SIGNAL = hex('#FF4B1F'), CLAY = hex('#A79D8B')
const FLOORS = { night: [hex('#14110E'), hex('#5C5346')], day: [hex('#EEE9DF'), hex('#C9BFAD')] } as const
export type Light = keyof typeof FLOORS

/** Starts as a calm floor of tiles. Shapes lift tiles out of it, so nothing is ever added or removed. */
export class Draft implements Shape {
  place: Float32Array
  paint: Float32Array
  turn: Float32Array
  groups: Record<string, number[]> = {}
  used: Set<number> = new Set()
  private last: number
  grid: Grid
  strength: Float32Array

  constructor(grid: Grid, strength: Float32Array, light: Light) {
    this.grid = grid
    this.strength = strength
    this.last = grid.free.length - 1
    this.place = new Float32Array(grid.count * 4)
    this.paint = new Float32Array(grid.count * 4)
    this.turn = new Float32Array(grid.count * 2)
    const [low, high] = FLOORS[light]
    for (let i = 0; i < grid.count; i++) {
      this.put(i, homeX(grid, i), strength[i] * 0.55, homeZ(grid, i), 0.95, 1.4, mixed(low, high, strength[i] ** 1.4))
    }
  }

  put(i: number, x: number, y: number, z: number, size: number, thick: number, colour: Colour, tilt = 0, yaw = 0): void {
    this.place.set([x, y, z, size], i * 4)
    this.paint.set([...colour, thick], i * 4)
    this.turn.set([tilt, yaw], i * 2)
  }

  tint(i: number, colour: Colour): void { this.paint.set(colour, i * 4) }

  /** Takes a tile from the far edge, where the haze hides the gap. A digit can be asked for by name. */
  take(digit?: number): number {
    let at = this.last
    while (at >= 0) {
      const i = this.grid.free[at]
      if (!this.used.has(i) && (digit === undefined || digitOf(this.strength[i]) === digit)) {
        this.used.add(i)
        if (digit === undefined) this.last = at - 1
        return i
      }
      at--
    }
    throw new Error('No tiles left')
  }

  add(group: string, ...at: [x: number, y: number, z: number, size: number, thick: number, colour: Colour, tilt?: number, yaw?: number]): number {
    const i = this.take()
    this.put(i, ...at)
    ;(this.groups[group] ??= []).push(i)
    return i
  }
}

/** The digit printed on a tile: how large its number is, from 0 to 9. */
export const digitOf = (strength: number) => Math.min(9, Math.floor(strength * 10))

/** Size of each number compared with the others, from 0 to 1, spread evenly over the tiles in use. */
export function strengths(numbers: Float32Array, count: number): Float32Array {
  const sizes = numbers.map(Math.abs)
  const order = Array.from(sizes.keys()).sort((a, b) => sizes[a] - sizes[b])
  const rank = new Float32Array(sizes.length)
  order.forEach((index, r) => { rank[index] = r / sizes.length })
  return Float32Array.from({ length: count }, (_, i) => rank[Math.floor((i * sizes.length) / count)])
}
