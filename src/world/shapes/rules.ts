import { CLAY, Draft } from '../draft.ts'
import type { Grid } from '../grid.ts'

const spotX = (level: number, k: number) => ((k + 0.5) / 2 ** level - 0.5) * 74
const spotZ = (level: number) => -24 + level * 13

/** Three questions and eight endings, joined by paths that are fixed in advance. */
export function rules(grid: Grid, strength: Float32Array): Draft {
  const d = new Draft(grid, strength, 'night')
  for (let level = 0; level <= 3; level++) {
    for (let k = 0; k < 2 ** level; k++) {
      const x = spotX(level, k), z = spotZ(level), half = level === 3 ? 1.5 : 2
      for (let a = -half; a <= half; a++) for (let b = -half; b <= half; b++) d.add(`node-${level}-${k}`, x + a, 2.6, z + b, 0.95, 3.4, CLAY)
      if (level === 0) continue
      const fromX = spotX(level - 1, k >> 1), fromZ = spotZ(level - 1), turnZ = fromZ + 5, name = `link-${level}-${k}`
      for (let w = fromZ + 3; w < turnZ; w++) if (k % 2 === 0) d.add(name, fromX, 1.7, w, 0.95, 2.4, CLAY)
      const steps = Math.round(Math.abs(x - fromX))
      for (let s = 0; s <= steps; s++) d.add(name, fromX + ((x - fromX) * s) / steps, 1.7, turnZ, 0.95, 2.4, CLAY)
      for (let w = turnZ + 1; w < z - half; w++) d.add(name, x, 1.7, w, 0.95, 2.4, CLAY)
    }
  }
  return d
}
