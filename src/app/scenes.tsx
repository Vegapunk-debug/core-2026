import { useEffect, useRef, type ReactNode } from 'react'
import { WORDS, attentionFrom } from '../brain/attention.ts'
import { stepDown, errorAt } from '../brain/descent.ts'
import { STEPS, denoise, examplesOf, noise } from '../brain/diffusion.ts'
import { QUESTIONS, decide } from '../brain/rules.ts'
import { EVENTS } from '../events.ts'
import { clearDrawing, currentReading } from './model.ts'
import { play, poke, usePlay } from './store.ts'

export interface SceneInfo { id: string; name: string; lines: string[]; text: () => ReactNode; Act: () => ReactNode }

const percent = (v: number) => (v > 0.99 ? 'over 99%' : v < 0.01 ? 'under 1%' : `${Math.round(v * 100)}%`)

/** Runs a step again and again until it returns false, or stops when the scene is replaced. */
function useRepeat() {
  const timer = useRef(0)
  useEffect(() => () => clearInterval(timer.current), [])
  return (step: () => boolean, ms: number) => {
    clearInterval(timer.current)
    timer.current = window.setInterval(() => { if (!step()) clearInterval(timer.current); poke() }, ms)
  }
}

function Draw() {
  const { reading } = usePlay()
  if (!reading) return <p className="hint">Prefer keys? Press any number from 0 to 9.</p>
  return <button type="button" onClick={clearDrawing}>Draw another</button>
}

function Rules() {
  const { answers } = usePlay()
  const answer = (yes: boolean) => { play.answers = [...play.answers, yes]; poke() }
  const done = answers.length === QUESTIONS.length
  return (
    <div className="act" aria-live="polite">
      <strong>{done ? decide(answers) : QUESTIONS[answers.length]}</strong>
      {done
        ? <button type="button" onClick={() => { play.answers = []; poke() }}>Try another animal</button>
        : <><button type="button" onClick={() => answer(true)}>Yes</button><button type="button" onClick={() => answer(false)}>No</button></>}
    </div>
  )
}

function Learn() {
  const { trail } = usePlay(), repeat = useRepeat(), last = trail[trail.length - 1]
  const walk = () => {
    let left = 70
    repeat(() => { play.trail = [...play.trail, stepDown(...play.trail[play.trail.length - 1])]; return --left > 0 }, 45)
  }
  const drop = () => { play.trail = [[Math.random() * 1.8 - 0.9, Math.random() * 1.8 - 0.9]]; walk() }
  return (
    <div className="act">
      <button type="button" onClick={trail.length > 1 ? drop : walk}>{trail.length > 1 ? 'Start somewhere else' : 'Start learning'}</button>
      <span>Error now: <strong className="figure">{errorAt(...last).toFixed(3)}</strong> after {trail.length - 1} steps</span>
    </div>
  )
}

function Layers() {
  usePlay()
  if (!play.net) return null
  const { chances } = currentReading(), order = Array.from(chances.keys()).sort((a, b) => chances[b] - chances[a])
  return <p className="act"><span>First choice <strong className="figure">{order[0]}</strong> at {percent(chances[order[0]])}. Second choice {order[1]} at {percent(chances[order[1]])}.</span></p>
}

function Attention() {
  const { word } = usePlay(), shares = attentionFrom(word), top = Math.max(...shares)
  return (
    <div className="words" role="group" aria-label="Choose a word">
      {WORDS.map((w, i) => (
        <button type="button" key={i} aria-pressed={i === word} style={{ fontVariationSettings: `'wdth' ${50 + 100 * (shares[i] / top)}, 'wght' ${420 + 460 * (shares[i] / top)}` }}
          aria-label={`${w}, receives ${percent(shares[i])}`} onClick={() => { play.word = i; poke() }}>{w}</button>
      ))}
    </div>
  )
}

function Generate() {
  const { making } = usePlay(), repeat = useRepeat()
  const make = (digit: number) => {
    if (!play.packed) return
    const examples = examplesOf(play.packed, digit)
    let step = 0
    play.making = digit
    play.image = noise(Math.random)
    poke()
    repeat(() => { play.image = denoise(play.image, examples, step); return ++step < STEPS }, 55)
  }
  return (
    <div className="act digits" role="group" aria-label="Choose a number to make">
      {Array.from({ length: 10 }, (_, d) => <button type="button" key={d} aria-pressed={making === d} onClick={() => make(d)}>{d}</button>)}
    </div>
  )
}

function Agent() {
  const { step, moves } = usePlay(), repeat = useRepeat()
  const run = () => { play.step = 0; repeat(() => ++play.step < play.moves.length, 70) }
  const now = moves[step - 1], back = moves.slice(0, step).filter((m) => m.kind === 'back').length
  return (
    <div className="act">
      <button type="button" onClick={run}>{step ? 'Run it again' : 'Let it run'}</button>
      <span aria-live="polite">{!step ? 'It can only see the squares next to it.' : now.kind === 'done' ? `Out in ${step - 1 - back} steps forward and ${back} back.` : now.kind === 'back' ? 'Dead end. Going back.' : 'Looking, then choosing.'}</span>
    </div>
  )
}

const count2026 = EVENTS.filter((e) => e.date.startsWith('2026')).length

function DrawText() {
  const { reading } = usePlay()
  if (!reading) return <>Use the pale tiles. A small AI on this page will try to read it.</>
  const sure = reading.chances[reading.digit]
  return <span aria-live="polite">{sure > 0.6 ? `It is ${percent(sure)} sure this is a ${reading.digit}.` : `It is not sure. Its best guess is ${reading.digit}, at ${percent(sure)}.`} You just used AI. Here is how we got here.</span>
}
function LayersText() {
  const { reading } = usePlay()
  return <>{reading ? 'This is your drawing' : 'You have not drawn yet, so this is an example 7'}, moving through 52,650 numbers. The brightest tiles carried it to the answer.</>
}

export const SCENES: SceneInfo[] = [
  { id: 'opening', name: 'Draw', lines: ['Draw a number.'], text: () => <DrawText />, Act: Draw },
  { id: 'rules', name: 'Rules', lines: ['First, people', 'wrote the rules.'], text: () => <>For decades, computers followed instructions written by hand. One case nobody planned for, and they were stuck.</>, Act: Rules },
  { id: 'learning', name: 'Learning', lines: ['Then machines learned', 'from their mistakes.'], text: () => <>The height of the ground is the size of the error. Each step moves to lower ground.</>, Act: Learn },
  { id: 'network', name: 'Deep learning', lines: ['Layers found patterns', 'nobody described.'], text: () => <LayersText />, Act: Layers },
  { id: 'attention', name: 'Attention', lines: ['Words learned to', 'look at each other.'], text: () => <>Choose a word. The wider another word gets, the more attention it receives. This small example uses numbers written by hand.</>, Act: Attention },
  { id: 'generation', name: 'Generation', lines: ['Then it began', 'to make things.'], text: () => <>It starts with noise and removes a little at a time. Choose a number and watch it appear.</>, Act: Generate },
  { id: 'agents', name: 'Agents', lines: ['Now it takes', 'steps by itself.'], text: () => <>Look, choose, move, check, repeat. That loop is what people call an agent.</>, Act: Agent },
  { id: 'year', name: '2026', lines: ['This is 2026.'], text: () => <>Each tower is something that happened, placed by date and kind. There are {count2026}, and every one has a source.</>, Act: () => <a className="button" href="#2026">Walk through the year</a> },
  { id: 'futures', name: '2027', lines: ['Nobody knows', 'what comes next.'], text: () => <>Three paths, slow, expected and fast. All of them are forecasts, not facts.</>, Act: () => <a className="button" href="#horizon">Compare the paths</a> },
]
