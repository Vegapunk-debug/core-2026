export interface Maze { size: number; open: boolean[]; start: number; exit: number }
export interface Move { at: number; kind: 'forward' | 'back' | 'done' }

const around = (size: number, cell: number, reach: number) => {
  const x = cell % size, y = Math.floor(cell / size)
  return [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy]) => [x + dx * reach, y + dy * reach])
    .filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < size && ny < size).map(([nx, ny]) => ny * size + nx)
}

/** Carves a maze with exactly one route between any two places. The size must be odd. */
export function makeMaze(size: number, random: () => number): Maze {
  const open = Array<boolean>(size * size).fill(false)
  const start = size + 1, stack = [start]
  open[start] = true
  while (stack.length) {
    const cell = stack[stack.length - 1]
    const inside = (n: number) => n % size > 0 && n % size < size - 1 && n > size && n < size * (size - 1)
    const next = around(size, cell, 2).filter((n) => inside(n) && !open[n])
    if (!next.length) { stack.pop(); continue }
    const chosen = next[Math.floor(random() * next.length)]
    open[chosen] = open[(chosen + cell) / 2] = true
    stack.push(chosen)
  }
  return { size, open, start, exit: size * (size - 1) - 2 }
}

/** The agent sees only the squares next to it. It looks, chooses, moves, checks, and remembers where it has been. */
export function solve(maze: Maze): Move[] {
  const seen = new Set([maze.start]), route = [maze.start], moves: Move[] = [{ at: maze.start, kind: 'forward' }]
  const far = (n: number) => Math.abs((n % maze.size) - (maze.exit % maze.size)) + Math.abs(Math.floor(n / maze.size) - Math.floor(maze.exit / maze.size))
  while (route.length) {
    const here = route[route.length - 1]
    if (here === maze.exit) { moves.push({ at: here, kind: 'done' }); break }
    const [next] = around(maze.size, here, 1).filter((n) => maze.open[n] && !seen.has(n)).sort((a, b) => far(a) - far(b))
    if (next === undefined) {
      route.pop()
      if (route.length) moves.push({ at: route[route.length - 1], kind: 'back' })
    } else {
      seen.add(next); route.push(next); moves.push({ at: next, kind: 'forward' })
    }
  }
  return moves
}
