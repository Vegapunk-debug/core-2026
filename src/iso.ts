type Point = [x: number, y: number, z: number]
export type Tone = [number, number, number]
export interface Lens { yaw: number; unit: number; x: number; y: number }

/** Draws solid boxes on a flat canvas, seen from above at any angle. */
export function isometric(c: CanvasRenderingContext2D, lens: Lens) {
  const cos = Math.cos(lens.yaw), sin = Math.sin(lens.yaw)
  const spin = (x: number, z: number): [number, number] => [x * cos - z * sin, x * sin + z * cos]
  const at = (x: number, y: number, z: number): [number, number] => { const [a, b] = spin(x, z); return [lens.x + a * lens.unit, lens.y + b * lens.unit * 0.5 - y * lens.unit * 0.87] }
  const fill = (points: Point[], tone: Tone, light: number) => {
    c.beginPath()
    for (const p of points) c.lineTo(...at(...p))
    c.fillStyle = `rgb(${tone.map((v) => Math.round(v * light)).join(' ')})`
    c.fill()
  }
  return {
    at,
    depth: (x: number, z: number) => spin(x, z)[1],
    line(from: [number, number], to: [number, number], colour: string, width: number) {
      c.beginPath(); c.moveTo(...at(from[0], 0, from[1])); c.lineTo(...at(to[0], 0, to[1]))
      c.strokeStyle = colour; c.lineWidth = width * lens.unit; c.stroke()
    },
    box(x: number, z: number, low: number, high: number, size: number, tone: Tone) {
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * size, z + b * size])
      corners.forEach(([ax, az], n) => {
        const [bx, bz] = corners[(n + 1) % 4], out = spin((ax + bx) / 2 - x, (az + bz) / 2 - z)
        if (out[1] > 0.001) fill([[ax, low, az], [bx, low, bz], [bx, high, bz], [ax, high, az]], tone, 0.42 + 0.3 * Math.max(0, -out[0] / size))
      })
      fill(corners.map(([a, b]) => [a, high, b] as Point), tone, 1)
    },
  }
}
