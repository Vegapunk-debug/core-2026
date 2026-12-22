import { homeX, homeZ, type Grid } from './grid.ts'

export type Colour = readonly [number, number, number]
export interface Shape {
  /** x, y, z of the top face, then width, for every tile. */
  place: Float32Array
  /** Red, green, blue, then thickness. */
  paint: Float32Array
  /** Tilt (1 faces the viewer), and 1 if the tile's digit is printed on it. */
  turn: Float32Array
  /** Named sets of tiles that can light up. */
  groups: Record<string, number[]>
  /** Tiles lifted out of the floor to build the shape. */
  used: Iterable<number>
}

export const hex = (code: string): Colour => [1, 3, 5].map((i) => (parseInt(code.slice(i, i + 2), 16) / 255) ** 2.2) as unknown as Colour
export const mixed = (a: Colour, b: Colour, t: number): Colour => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

export const INK = hex('#0E0D0B'), PAPER = hex('#F2EEE6'), SIGNAL = hex('#FF4B1F'), CLAY = hex('#B8B4AB'), SLATE = hex('#3A3733')
/** Two tones for the tiles, then the colour the floor fades into before it ends. `lit` is for scenes about the floor itself. */
const FLOORS = { night: [hex('#262522'), hex('#302E2B'), INK], lit: [hex('#45423D'), hex('#5A564F'), INK], day: [hex('#F0ECE4'), hex('#E8E3D9'), PAPER] } as const
export type Light = keyof typeof FLOORS

/** Starts as a calm floor of tiles. Shapes lift tiles out of it, so nothing is ever added or removed. */
export class Draft implements Shape {
  place: Float32Array
  paint: Float32Array
  turn: Float32Array
  groups: Record<string, number[]> = {}
  used: Set<number> = new Set()
  private taken: Set<number> = new Set()
  private last: number
  private light: Light
  grid: Grid
  strength: Float32Array

  constructor(grid: Grid, strength: Float32Array, light: Light) {
    this.grid = grid
    this.strength = strength
    this.last = grid.free.length - 1
    this.place = new Float32Array(grid.count * 4)
    this.paint = new Float32Array(grid.count * 4)
    this.turn = new Float32Array(grid.count * 2)
    this.light = light
    for (let i = 0; i < grid.count; i++) {
      this.put(i, homeX(grid, i), 0, homeZ(grid, i), 0.98, 1.4, this.floorAt(i))
    }
  }

  /** Colour of the floor at a tile's own place. It fades out before the edge, so no edge is seen. */
  private floorAt(i: number): Colour {
    const { grid, strength } = this, [low, high, end] = FLOORS[this.light]
    const edge = Math.hypot(homeX(grid, i) / grid.cols, homeZ(grid, i) / grid.rows) * 2
    return mixed(mixed(low, high, strength[i]), end, Math.min(1, Math.max(0, (edge - 0.55) / 0.4)))
  }

  put(i: number, x: number, y: number, z: number, size: number, thick: number, colour: Colour, tilt = 0, print = 0): void {
    this.place.set([x, y, z, size], i * 4)
    this.paint.set([...colour, thick], i * 4)
    this.turn.set([tilt, print], i * 2)
  }

  tint(i: number, colour: Colour): void { this.paint.set(colour, i * 4) }

  /** Takes a tile from the far edge, where the haze hides the gap. A digit can be asked for by name. */
  take(digit?: number): number {
    let at = this.last
    while (at >= 0) {
      const i = this.grid.free[at]
      if (!this.taken.has(i) && (digit === undefined || digitOf(this.strength[i]) === digit)) {
        this.used.add(i)
        this.taken.add(i)
        if (digit === undefined) this.last = at - 1
        return i
      }
      at--
    }
    throw new Error('No tiles left')
  }

  /** Fills the hole left when the drawing tiles stand up. The new tiles are ordinary floor. */
  patch(): void {
    for (const hole of this.grid.pad) {
      const i = this.take()
      this.put(i, homeX(this.grid, hole), 0, homeZ(this.grid, hole), 0.98, 1.4, this.floorAt(hole))
      this.used.delete(i)
    }
  }

  add(group: string, ...at: [x: number, y: number, z: number, size: number, thick: number, colour: Colour, tilt?: number, print?: number]): number {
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
