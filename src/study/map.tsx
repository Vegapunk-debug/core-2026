import { useEffect, useRef, useState } from 'react'
import type { Personal } from '../store.ts'
import { SKILLS, progressOf } from './skills.ts'

const SLABS = 8, GAP = 7, BASE = 2.1
type Point = [x: number, y: number, z: number]

/** Twelve towers on a floor you can turn. Orange slabs show progress, and lines lead from what each skill needs. */
export function SkillMap({ me, chosen, choose }: { me: Personal; chosen: string; choose: (id: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), names = useRef<(HTMLButtonElement | null)[]>([]), wake = useRef(() => {})
  const [turn, setTurn] = useState(() => (innerWidth < 861 ? -1.25 : -0.62)), drag = useRef<{ x: number; from: number } | null>(null)
  const latest = useRef({ me, chosen, turn })
  latest.current = { me, chosen, turn }

  useEffect(() => {
    const el = canvas.current!, c = el.getContext('2d')!, still = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0, yaw = latest.current.turn
    const draw = () => {
      frame = 0
      const now = latest.current, w = el.width, h = el.height, ratio = w / el.clientWidth
      yaw = still.matches ? now.turn : yaw + (now.turn - yaw) * 0.14
      const cos = Math.cos(yaw), sin = Math.sin(yaw), narrow = el.clientWidth < 861, unit = narrow ? Math.min(w / 33, h / 40) : Math.min(w / 54, h / 38)
      const spin = (x: number, z: number): [number, number] => [x * cos - z * sin, x * sin + z * cos]
      const at = ([x, y, z]: Point): [number, number] => { const [a, b] = spin(x, z); return [w / 2 + a * unit, h * 0.6 + b * unit * 0.5 - y * unit * 0.87] }
      const shape = (points: Point[], fill: string) => { c.beginPath(); for (const p of points) c.lineTo(...at(p)); c.fillStyle = fill; c.fill() }
      const place = (s: (typeof SKILLS)[number]): [number, number] => [(s.at[0] - 2.6) * GAP, s.at[1] * GAP]
      c.clearRect(0, 0, w, h)

      const picked = SKILLS.find((s) => s.id === now.chosen)!
      for (const s of SKILLS) for (const id of s.needs) {
        const [x0, z0] = place(SKILLS.find((k) => k.id === id)!), [x1, z1] = place(s), lit = s === picked
        c.beginPath(); c.moveTo(...at([x0, 0, z0])); c.lineTo(...at([x1, 0, z1]))
        c.strokeStyle = lit ? '#FF4B1F' : '#5C5346'; c.lineWidth = unit * (lit ? 0.42 : 0.22); c.stroke()
      }

      const order = SKILLS.map((s, i) => ({ s, i, depth: spin(...place(s))[1] })).sort((a, b) => a.depth - b.depth)
      for (const { s, i } of order) {
        const [cx, cz] = place(s), done = Math.round(progressOf(s, now.me) * SLABS), size = s === picked ? BASE + 0.35 : BASE
        for (let k = 0; k < SLABS; k++) {
          const y0 = k * 0.95, y1 = y0 + 0.78, tone = k < done ? [255, 75, 31] : s === picked ? [242, 238, 230] : [150, 140, 122]
          const corner = (n: number): [number, number] => [cx + (n === 0 || n === 3 ? -size : size), cz + (n < 2 ? -size : size)]
          for (let n = 0; n < 4; n++) {
            const [ax, az] = corner(n), [bx, bz] = corner((n + 1) % 4), out = spin((ax + bx) / 2 - cx, (az + bz) / 2 - cz)
            if (out[1] <= 0.001) continue
            const light = 0.42 + 0.3 * Math.max(0, -out[0] / size)
            shape([[ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]], `rgb(${tone.map((v) => Math.round(v * light)).join(' ')})`)
          }
          shape([0, 1, 2, 3].map((n) => { const [x, z] = corner(n); return [x, y1, z] as Point }), `rgb(${tone.join(' ')})`)
        }
        const [px, py] = at([cx, SLABS * 0.95 + 0.6, cz])
        names.current[i]!.style.transform = `translate(${px / ratio}px, ${py / ratio}px) translate(-50%, -100%)`
      }
      if (Math.abs(now.turn - yaw) > 0.002) wake.current()
    }
    wake.current = () => { frame ||= requestAnimationFrame(draw) }
    const fit = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio, 2)
      el.width = el.clientWidth * ratio; el.height = el.clientHeight * ratio
      wake.current()
    })
    fit.observe(el)
    return () => { fit.disconnect(); cancelAnimationFrame(frame) }
  }, [])
  useEffect(() => wake.current(), [me, chosen, turn])

  return (
    <div className="map" onPointerDown={(e) => { drag.current = { x: e.clientX, from: turn } }} onPointerMove={(e) => { if (drag.current) setTurn(drag.current.from + (drag.current.x - e.clientX) * 0.006) }} onPointerUp={() => { drag.current = null }} onPointerLeave={() => { drag.current = null }}>
      <canvas ref={canvas} aria-hidden="true" />
      {SKILLS.map((s, i) => <button type="button" key={s.id} ref={(b) => { names.current[i] = b }} aria-pressed={s.id === chosen} aria-label={`${s.name}, ${Math.round(progressOf(s, me) * 100)}% done`} onClick={() => choose(s.id)}>{s.name}</button>)}
      <p className="turns"><button type="button" onClick={() => setTurn(turn - 0.6)}>Turn left</button><button type="button" onClick={() => setTurn(turn + 0.6)}>Turn right</button></p>
    </div>
  )
}
