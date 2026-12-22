import { useEffect, useRef, useState } from 'react'
import { isometric } from '../iso.ts'
import type { Personal } from '../store.ts'
import { SKILLS, progressOf } from './skills.ts'

const SLABS = 8, GAP = 7, BASE = 2.1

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
      const narrow = el.clientWidth < 861, unit = narrow ? Math.min(w / 33, h / 40) : Math.min(w / 54, h / 38)
      const view = isometric(c, { yaw, unit, x: w / 2, y: h * 0.6 })
      const place = (s: (typeof SKILLS)[number]): [number, number] => [(s.at[0] - 2.6) * GAP, s.at[1] * GAP]
      c.clearRect(0, 0, w, h)

      const picked = SKILLS.find((s) => s.id === now.chosen)!
      for (const s of SKILLS) for (const id of s.needs) {
        view.line(place(SKILLS.find((k) => k.id === id)!), place(s), s === picked ? '#FF4B1F' : '#5C5346', s === picked ? 0.42 : 0.22)
      }

      const order = SKILLS.map((s, i) => ({ s, i, depth: view.depth(...place(s)) })).sort((a, b) => a.depth - b.depth)
      for (const { s, i } of order) {
        const [cx, cz] = place(s), done = Math.round(progressOf(s, now.me) * SLABS), size = s === picked ? BASE + 0.35 : BASE
        for (let k = 0; k < SLABS; k++) {
          view.box(cx, cz, k * 0.95, k * 0.95 + 0.78, size, k < done ? [255, 75, 31] : s === picked ? [242, 238, 230] : [150, 140, 122])
        }
        const [px, py] = view.at(cx, SLABS * 0.95 + 0.6, cz)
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
