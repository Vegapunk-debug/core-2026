import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { seeded } from '../brain/random.ts'
import { Field, Slide, type LabInfo } from './frame.tsx'
import { PATTERNS, guess, loss, pattern, start, trainStep, type Pattern, type Point } from './training.ts'

const SIZE = 420, CELLS = 42
const NAMES: Record<Pattern, string> = { corners: 'Opposite corners', ring: 'A ring', halves: 'Two halves' }

function Work() {
  const canvas = useRef<HTMLCanvasElement>(null), seed = useRef(4)
  const [kind, setKind] = useState<Pattern>('corners'), [neurons, setNeurons] = useState(4), [rate, setRate] = useState(1)
  const points = useRef<Point[]>(pattern('corners', seeded(4))), net = useRef(start(4, seeded(4)))
  const [running, setRunning] = useState(false), [seen, setSeen] = useState({ steps: 0, error: loss(net.current, points.current) }), [brush, setBrush] = useState<0 | 1>(1)

  const paint = useCallback(() => {
    const c = canvas.current?.getContext('2d')
    if (!c) return
    const s = SIZE / CELLS
    for (let i = 0; i < CELLS; i++) for (let j = 0; j < CELLS; j++) {
      const v = guess(net.current, ((i + 0.5) / CELLS) * 2 - 1, 1 - ((j + 0.5) / CELLS) * 2)
      c.fillStyle = '#F2EEE6'; c.fillRect(i * s, j * s, s, s)
      c.fillStyle = v > 0.5 ? `rgb(255 75 31 / ${(v - 0.5) * 1.6})` : `rgb(14 13 11 / ${(0.5 - v) * 1.1})`
      c.fillRect(i * s, j * s, s - 1, s - 1)
    }
    for (const p of points.current) {
      c.beginPath(); c.arc(((p.x + 1) / 2) * SIZE, ((1 - p.y) / 2) * SIZE, 6, 0, 7)
      c.fillStyle = p.label ? '#FF4B1F' : '#0E0D0B'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#F2EEE6'; c.stroke()
    }
  }, [])

  const restart = (size = neurons) => { net.current = start(size, seeded(++seed.current)); setSeen({ steps: 0, error: loss(net.current, points.current) }) }
  const choose = (k: Pattern) => { setKind(k); points.current = pattern(k, seeded(++seed.current)); restart() }
  useEffect(paint, [paint, seen])
  useEffect(() => {
    if (!running) return
    let frame = 0
    const go = () => {
      for (let i = 0; i < 12; i++) trainStep(net.current, points.current, rate)
      setSeen((s) => ({ steps: s.steps + 12, error: loss(net.current, points.current) }))
      frame = requestAnimationFrame(go)
    }
    frame = requestAnimationFrame(go)
    return () => cancelAnimationFrame(frame)
  }, [running, rate])

  const add = (e: PointerEvent<HTMLCanvasElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    points.current = [...points.current, { x: ((e.clientX - box.left) / box.width) * 2 - 1, y: 1 - ((e.clientY - box.top) / box.height) * 2, label: brush }]
    setSeen((s) => ({ ...s, error: loss(net.current, points.current) }))
  }
  const right = points.current.filter((p) => guess(net.current, p.x, p.y) > 0.5 === !!p.label).length
  return (
    <div className="bench">
      <div>
        <Field label="Pattern to learn">{(id) => <select id={id} value={kind} onChange={(e) => choose(e.target.value as Pattern)}>{PATTERNS.map((p) => <option key={p} value={p}>{NAMES[p]}</option>)}</select>}</Field>
        <Slide label="Neurons" value={neurons} min={1} max={12} onChange={(v) => { setNeurons(v); restart(v) }} />
        <Slide label="Step size" value={rate} min={0.05} max={4} step={0.05} show={(v) => v.toFixed(2)} onChange={setRate} />
        <div className="row"><button type="button" onClick={() => setRunning(!running)}>{running ? 'Pause' : 'Train'}</button><button type="button" onClick={() => restart()}>Forget everything</button></div>
        <div className="row" role="group" aria-label="Colour of the points you add"><span>Click the picture to add</span><button type="button" aria-pressed={brush === 1} onClick={() => setBrush(1)}>Orange</button><button type="button" aria-pressed={brush === 0} onClick={() => setBrush(0)}>Black</button></div>
      </div>
      <div>
        <canvas ref={canvas} className="plot" width={SIZE} height={SIZE} role="img" aria-label="Points and the colour the network predicts for each place" onPointerDown={add} />
        <p className="answer">{right} of {points.current.length} correct</p>
        <p className="figure">Error {seen.error.toFixed(3)} after {seen.steps} steps.</p>
      </div>
    </div>
  )
}

export const trainingLab: LabInfo = { id: 'training', name: 'Training', question: 'What does learning look like?', plain: 'The network colours the whole square with its guesses. Each step changes its numbers a little to be less wrong. Try one neuron, then four.', simplified: 'This has at most 49 numbers and two inputs. Large models follow the same loop with billions of numbers.', Work }
