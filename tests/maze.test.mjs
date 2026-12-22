import assert from 'node:assert/strict'
import { test } from 'node:test'
import { makeMaze, solve } from '../src/brain/maze.ts'
import { seeded } from '../src/brain/random.ts'

test('the agent finds the way out of every maze, one square at a time', () => {
  for (let seed = 1; seed <= 25; seed++) {
    const maze = makeMaze(17, seeded(seed)), moves = solve(maze)
    assert.equal(moves.at(-1).kind, 'done')
    assert.equal(moves.at(-1).at, maze.exit)
    for (let i = 1; i < moves.length; i++) {
      assert.ok(maze.open[moves[i].at])
      assert.ok([0, 1, 17].includes(Math.abs(moves[i].at - moves[i - 1].at)))
    }
  }
})
