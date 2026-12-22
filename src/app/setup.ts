import { allNumbers } from '../brain/net.ts'
import { EVENTS } from '../events.ts'
import axes from '../../data/atlas.json'
import type { Tier } from '../world/grid.ts'
import { agents } from '../world/shapes/agents.ts'
import { atlas } from '../world/shapes/atlas.ts'
import { attention } from '../world/shapes/attention.ts'
import { futures, PATHS } from '../world/shapes/futures.ts'
import { generation } from '../world/shapes/generation.ts'
import { learning, tilesNear } from '../world/shapes/learning.ts'
import { network } from '../world/shapes/network.ts'
import { opening } from '../world/shapes/opening.ts'
import { evidence, founder, journey, lab, study } from '../world/shapes/previews.ts'
import { rules } from '../world/shapes/rules.ts'
import { year } from '../world/shapes/year.ts'
import { World, type Live } from '../world/world.ts'
import { currentReading } from './model.ts'
import { listen, play } from './store.ts'

const events2026 = EVENTS.filter((e) => e.date.startsWith('2026'))

const light = ({ heat, press, shape }: Live, group: string, h: number, p = 0) => {
  for (const i of shape.groups[group] ?? []) { heat[i] = Math.max(heat[i], h); press[i] = p }
}

/** Builds the world and connects each shape to what the visitor has done. */
export function createWorld(tier: Tier): World {
  const world = new World(allNumbers(play.net!), tier)
  let reading = currentReading()
  const defineNetwork = () => world.define('network', (g, s) => network(g, s, play.damage.mind ?? play.net!, reading))
  world.define('opening', opening)
  world.define('rules', rules)
  world.define('learning', learning)
  defineNetwork()
  world.define('attention', attention)
  world.define('generation', generation)
  world.define('agents', (g, s) => agents(g, s, play.maze))
  world.define('year', (g, s) => year(g, s, events2026))
  world.define('futures', futures)
  world.define('atlas', (g, s) => atlas(g, s, axes))
  for (const [name, make] of Object.entries({ lab, study, founder, journey })) world.define(name, make)
  world.define('evidence', (g, s) => evidence(g, s, EVENTS.length))

  world.onLive('opening', ({ heat, press, grid }) => play.ink.forEach((v, k) => { heat[grid.pad[k]] = v; press[grid.pad[k]] = v * 0.6 }))
  world.onLive('rules', (live) => {
    let k = 0
    light(live, 'node-0-0', 1)
    play.answers.forEach((yes, level) => {
      k = k * 2 + (yes ? 0 : 1)
      light(live, `link-${level + 1}-${k}`, 1)
      light(live, `node-${level + 1}-${k}`, 1)
    })
  })
  world.onLive('learning', ({ heat, grid }) => play.trail.forEach(([x, z], n) => {
    const last = n === play.trail.length - 1
    for (const i of tilesNear(grid, x, z, last ? 3.2 : 1.3)) heat[i] = Math.max(heat[i], last ? 1 : 0.6)
  }))
  // Each floor tile stands for one number, so switching the number off drops its tile out of the floor.
  world.onLive('network', ({ press, shape, grid }) => {
    const { place, share } = play.damage
    if (!place || !share) return
    const off = (place.length * share) / 100, used = new Set(shape.used)
    for (let i = 0; i < grid.count; i++) if (place[Math.floor((i * place.length) / grid.count)] < off && !used.has(i)) press[i] = 4
  })
  world.onLive('attention', (live) => light(live, `row-${play.word}`, 0.92))
  world.onLive('generation', ({ heat, press, shape }) => play.image.forEach((v, k) => {
    const i = shape.groups.wall[k], on = Math.min(1, Math.max(0, (v + 1) / 2))
    heat[i] = on
    press[i] = -on * 1.8
  }))
  world.onLive('agents', (live) => {
    for (const m of play.moves.slice(0, play.step)) light(live, `cell-${m.at}`, 0.45)
    if (play.step) light(live, `cell-${play.moves[play.step - 1].at}`, 1, -1.4)
  })
  world.onLive('year', (live) => {
    for (const e of events2026) if (Number(e.date.slice(5, 7)) === play.month + 1) light(live, `event-${e.id}`, 0.5)
    if (play.event) light(live, `event-${play.event}`, 1, -3)
  })
  world.onLive('futures', (live) => light(live, `path-${PATHS[play.path]}`, 0.9, -0.8))
  world.onLive('atlas', (live) => {
    const all = axes.flatMap((a) => a.entries), chosen = all.find((e) => e.id === play.type)
    if (!chosen) return
    for (const e of all) if (chosen.related.includes(e.id) || e.related.includes(chosen.id)) light(live, `type-${e.id}`, 0.4)
    light(live, `type-${chosen.id}`, 1, -1.6)
  })

  listen(() => {
    const now = currentReading()
    if (now !== reading) {
      const drawn = now.input !== reading.input
      reading = now
      defineNetwork()
      if (drawn && play.reading) world.ripple(now.hidden1)
    }
    world.refresh()
  })
  return world
}
