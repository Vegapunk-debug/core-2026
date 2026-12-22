/** The error surface in the learning scene: two valleys, one deeper than the other. x and z run from -1 to 1. */
export function errorAt(x: number, z: number): number {
  const deep = Math.exp(-((x - 0.42) ** 2 + (z - 0.25) ** 2) / 0.12)
  const shallow = Math.exp(-((x + 0.45) ** 2 + (z + 0.3) ** 2) / 0.09)
  return 1 + 0.35 * (x * x + z * z) - 0.95 * deep - 0.5 * shallow
}

/** Measures the slope by looking a tiny distance to each side. */
export function slopeAt(x: number, z: number): [number, number] {
  const d = 1e-4
  return [(errorAt(x + d, z) - errorAt(x - d, z)) / (2 * d), (errorAt(x, z + d) - errorAt(x, z - d)) / (2 * d)]
}

export function stepDown(x: number, z: number, rate = 0.02): [number, number] {
  const [sx, sz] = slopeAt(x, z)
  const keep = (v: number) => Math.min(1, Math.max(-1, v))
  return [keep(x - rate * sx), keep(z - rate * sz)]
}
