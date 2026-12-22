import { useSyncExternalStore } from 'react'
import { noise } from '../brain/diffusion.ts'
import type { Order } from '../brain/damage.ts'
import { makeMaze, solve, type Maze, type Move } from '../brain/maze.ts'
import type { Net, Reading } from '../brain/net.ts'
import { seeded } from '../brain/random.ts'

const maze = makeMaze(17, seeded(2026))

/** What the visitor has done so far. The 3D world and the page both read from here. */
export const play = {
  net: null as Net | null,
  /** Which numbers in the network the visitor has switched off, and what it can still do. */
  damage: { share: 0, order: 'random' as Order, seed: 1, place: null as Uint32Array | null, mind: null as Net | null, right: 100 },
  packed: null as Uint8Array | null,
  ink: new Float32Array(784) as Float32Array,
  reading: null as Reading | null,
  answers: [] as boolean[],
  trail: [[-0.86, 0.78]] as [number, number][],
  word: 7,
  /** Plain noise until the visitor asks for a number. */
  image: noise(seeded(28)) as Float32Array,
  making: null as number | null,
  maze: maze as Maze,
  moves: solve(maze) as Move[],
  step: 0,
  month: 11,
  event: null as string | null,
  type: null as string | null,
  path: 1,
}

let version = 0
const listeners = new Set<() => void>()

/** Tells the page and the 3D world that something changed. */
export function poke(): void { version++; listeners.forEach((l) => l()) }
export function listen(l: () => void): () => void { listeners.add(l); return () => { listeners.delete(l) } }
export function usePlay() { useSyncExternalStore(listen, () => version); return play }
