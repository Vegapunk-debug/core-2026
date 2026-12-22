import { useEffect, useRef, useState } from 'react'
import data from '../../data/journey/repos.json'
import { isometric } from '../iso.ts'
import { SKILLS } from '../study/skills.ts'

const { repos, checkedAt } = data, DAY = 864e5
const days = repos.map((r) => (Date.parse(r.pushed) - Date.parse(r.created)) / DAY)
/** Stones bend from side to side, so the path stays readable while it runs into the distance. */
const spot = (t: number): [number, number] => [Math.sin(t * 0.85) * 7, -t * 7]
const tall = (i: number) => 1.6 + Math.sqrt(days[i]) * 0.62
const show = (d: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d))

export function Path() {
  const canvas = useRef<HTMLCanvasElement>(null), list = useRef<HTMLOListElement>(null), [now, setNow] = useState(0)

  useEffect(() => {
    const el = canvas.current!, c = el.getContext('2d')!, still = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0, walked = 0
    const target = () => {
      const middle = innerHeight * (innerWidth < 861 ? 0.78 : 0.5), items = [...list.current!.children].map((li) => li.getBoundingClientRect())
      const i = items.findIndex((b) => b.bottom > middle)
      return i < 0 ? items.length - 1 : Math.max(0, i - 0.5 + (middle - items[i].top) / items[i].height)
    }
    const draw = () => {
      frame = 0
      const goal = Math.min(repos.length - 1, target()), w = el.width, h = el.height
      walked = still.matches ? Math.round(goal) : walked + (goal - walked) * 0.12
      const at = Math.round(walked), unit = Math.min(w / 30, h / 30), [x, z] = spot(walked)
      setNow(at)
      c.clearRect(0, 0, w, h)
      const yaw = -0.55 + Math.sin(walked * 0.5) * 0.22, start = isometric(c, { yaw, unit, x: 0, y: 0 }).at(x, 0, z)
      const view = isometric(c, { yaw, unit, x: w / 2 - start[0], y: h * 0.66 - start[1] })
      const steps = repos.length * 4
      const blocks = Array.from({ length: steps }, (_, k) => k / 4 - 0.25).filter((t) => t >= 0 && Math.abs(t - walked) < 7).map((t) => ({ t, at: spot(t) }))
      for (const b of blocks.sort((a, b) => view.depth(...a.at) - view.depth(...b.at))) {
        const repo = Number.isInteger(b.t) ? b.t : null, passed = b.t <= walked + 0.05
        if (repo === null) view.box(...b.at, 0, 0.4, 0.55, passed ? [242, 238, 230] : [70, 63, 54])
        else for (let y = 0; y < (passed && repo !== at ? 0.9 : tall(repo)); y += 0.95) view.box(...b.at, y, y + 0.78, 1.9, repo === at ? [255, 75, 31] : passed ? [242, 238, 230] : [92, 83, 70])
      }
      if (Math.abs(goal - walked) > 0.004) wake()
    }
    const wake = () => { frame ||= requestAnimationFrame(draw) }
    const fit = new ResizeObserver(() => { const r = Math.min(devicePixelRatio, 2); el.width = el.clientWidth * r; el.height = el.clientHeight * r; wake() })
    fit.observe(el)
    addEventListener('scroll', wake, { passive: true })
    return () => { fit.disconnect(); removeEventListener('scroll', wake); cancelAnimationFrame(frame) }
  }, [])

  return (
    <section className="walk" aria-labelledby="walk-h">
      <div className="walk-view"><canvas ref={canvas} aria-hidden="true" /></div>
      <div className="walk-text">
        <h2 id="walk-h">Fourteen public projects, in order</h2>
        <p>Each tower is one repository. Taller towers have more time between their first day and their last change. Checked on {show(checkedAt)}.</p>
        <ol ref={list}>
          {repos.map((r, i) => (
            <li key={r.name} className={i === now ? 'is-now' : ''}>
              <p>{show(r.created)}</p>
              <h3>{r.name.replaceAll('-', ' ')}</h3>
              <p>{r.about}</p>
              <p>{r.languages.join(', ')}. {days[i] ? `Last change after ${days[i]} ${days[i] === 1 ? 'day' : 'days'}.` : 'Last change on the same day.'}</p>
              <p><a href={r.url} rel="noreferrer" aria-label={`Open on GitHub: ${r.name}`}>Open on GitHub</a>, closest skill: {SKILLS.find((s) => s.id === r.skill)!.name}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
