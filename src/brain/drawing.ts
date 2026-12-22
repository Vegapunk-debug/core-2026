export const SIDE = 28

/** Presses a soft round brush into the grid. Coordinates are in cells. */
export function press(grid: Float32Array, x: number, y: number, radius = 1.25): void {
  const reach = Math.ceil(radius + 1)
  for (let row = Math.floor(y) - reach; row <= Math.floor(y) + reach; row++) {
    for (let col = Math.floor(x) - reach; col <= Math.floor(x) + reach; col++) {
      if (row < 0 || col < 0 || row >= SIDE || col >= SIDE) continue
      const far = Math.hypot(col + 0.5 - x, row + 0.5 - y)
      const ink = Math.min(1, Math.max(0, radius + 0.5 - far))
      grid[row * SIDE + col] = Math.max(grid[row * SIDE + col], ink)
    }
  }
}

/** Presses along a line, so fast strokes have no gaps. */
export function stroke(grid: Float32Array, x0: number, y0: number, x1: number, y1: number): void {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2))
  for (let i = 1; i <= steps; i++) press(grid, x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps)
}

export const inkOf = (grid: Float32Array) => grid.reduce((a, b) => a + b, 0)

function sample(grid: Float32Array, x: number, y: number): number {
  const col = Math.floor(x), row = Math.floor(y), fx = x - col, fy = y - row
  const at = (r: number, c: number) => (r < 0 || c < 0 || r >= SIDE || c >= SIDE ? 0 : grid[r * SIDE + c])
  return at(row, col) * (1 - fx) * (1 - fy) + at(row, col + 1) * fx * (1 - fy) + at(row + 1, col) * (1 - fx) * fy + at(row + 1, col + 1) * fx * fy
}

/** Scales a drawing to 20 cells and centres it by weight, the way the training digits were prepared. */
export function prepare(grid: Float32Array): Float32Array {
  const out = new Float32Array(SIDE * SIDE)
  let left = SIDE, right = -1, top = SIDE, bottom = -1, mass = 0, mx = 0, my = 0
  for (let i = 0; i < grid.length; i++) {
    if (grid[i] < 0.1) continue
    const col = i % SIDE, row = Math.floor(i / SIDE)
    left = Math.min(left, col); right = Math.max(right, col); top = Math.min(top, row); bottom = Math.max(bottom, row)
    mass += grid[i]; mx += col * grid[i]; my += row * grid[i]
  }
  if (!mass) return out
  const scale = Math.max(right - left + 1, bottom - top + 1) / 20
  for (let i = 0; i < out.length; i++) {
    const col = i % SIDE, row = Math.floor(i / SIDE)
    out[i] = sample(grid, mx / mass + (col - 13.5) * scale, my / mass + (row - 13.5) * scale)
  }
  return out
}
