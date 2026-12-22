import type { Tier } from './grid.ts'

export interface Device { width: number; touch: boolean; memory: number; cores: number }

/** Picks a starting point. The frame governor lowers it further if the device cannot keep up. */
export function startingTier({ width, touch, memory, cores }: Device): Tier {
  if (touch || width < 760) return 'low'
  return memory >= 8 && cores >= 8 ? 'high' : 'medium'
}

/** Watches frame times and answers with a lower pixel ratio when they stay slow. */
export class Governor {
  private times: number[] = []
  private wait = 0
  ratio: number
  constructor(ratio: number) { this.ratio = ratio }

  /** Returns a new ratio when it should change, otherwise null. */
  add(ms: number): number | null {
    if (ms > 250) return null
    this.times.push(ms)
    if (this.times.length > 50) this.times.shift()
    if (this.wait-- > 0 || this.times.length < 50) return null
    const middle = [...this.times].sort((a, b) => a - b)[25]
    if (middle < 23 || this.ratio <= 0.75) return null
    this.ratio = Math.max(0.75, this.ratio - 0.25)
    this.wait = 60
    this.times = []
    return this.ratio
  }
}

export const canDraw3D = (): boolean => {
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
}
