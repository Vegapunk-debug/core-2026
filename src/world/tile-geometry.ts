import { BufferAttribute, InstancedBufferGeometry } from 'three'

const BEVEL = 0.07

/** A box with a cut edge around its top. Only 20 triangles, so tens of thousands stay fast. */
export function tileGeometry(count: number): InstancedBufferGeometry {
  const at: number[] = [], normals: number[] = [], index: number[] = []
  const h = 0.5, t = h - BEVEL, n = Math.SQRT1_2
  const quad = (corners: number[][], normal: number[]) => {
    const from = at.length / 3
    for (const c of corners) { at.push(...c); normals.push(...normal) }
    index.push(from, from + 1, from + 2, from, from + 2, from + 3)
  }
  quad([[-t, 0, t], [t, 0, t], [t, 0, -t], [-t, 0, -t]], [0, 1, 0])
  quad([[-h, -1, -h], [h, -1, -h], [h, -1, h], [-h, -1, h]], [0, -1, 0])
  for (const [x, z] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const side = (reach: number, half: number, y: number, s: number) => [x * reach + z * half * s, y, z * reach - x * half * s]
    quad([side(h, h, -BEVEL, -1), side(h, h, -BEVEL, 1), side(t, t, 0, 1), side(t, t, 0, -1)], [x * n, n, z * n])
    quad([side(h, h, -1, -1), side(h, h, -1, 1), side(h, h, -BEVEL, 1), side(h, h, -BEVEL, -1)], [x, 0, z])
  }
  const g = new InstancedBufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3))
  g.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3))
  g.setIndex(index)
  g.instanceCount = count
  return g
}
