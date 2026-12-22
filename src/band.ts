import { EVENTS } from './events'
import { blocksFor, type Block } from './world/blocks.ts'

const FLOOR: Block['colour'] = [27, 24, 20], STEP = 3.2
const shade = (c: number[], k: number) => `rgb(${c.map((v) => Math.round(v * k)).join(' ')})`
const ease = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3

/** Draws a view's blocks behind the page title. They rise once, and lift gently near the pointer. */
export function mountBand(host: HTMLElement, view: string): { show(id: string | null): void } {
  const canvas = document.createElement('canvas'), c = canvas.getContext('2d')
  canvas.setAttribute('aria-hidden', 'true')
  host.prepend(canvas)
  const still = matchMedia('(prefers-reduced-motion: reduce)')

  let blocks = blocksFor(view, EVENTS.length) ?? [], shown = view, began = performance.now(), frame = 0, seen = true, goal = { unit: 10, x: 0, y: 0 }
  let mouse = { x: -999, z: -999 }, target = mouse, unit = 10, midX = 0, midY = 0

  const face = (points: [number, number, number][], fill: string) => {
    c!.beginPath()
    for (const [x, y, z] of points) c!.lineTo(midX + (x - z) * unit * 0.87, midY + (x + z) * unit * 0.42 - y * unit)
    c!.fillStyle = fill
    c!.fill()
  }
  const block = (b: Block, rise: number) => {
    const near = Math.exp(-((b.x - mouse.x) ** 2 + (b.z - mouse.z) ** 2) / 60), lift = near * 2.6
    const top = b.high * rise + lift, low = b.low * rise, w = b.wide / 2, d = b.deep / 2, { x, z } = b
    // Dark tiles would vanish against the night floor, so they are lifted to a warm grey.
    const tone = Math.max(...b.colour) < 40 && b.high > 0 ? [92, 83, 70] : b.colour
    if (top - low > 0.05) {
      face([[x - w, top, z + d], [x + w, top, z + d], [x + w, low, z + d], [x - w, low, z + d]], shade(tone, 0.62))
      face([[x + w, top, z + d], [x + w, top, z - d], [x + w, low, z - d], [x + w, low, z + d]], shade(tone, 0.4))
    }
    face([[x - w, top, z - d], [x + w, top, z - d], [x + w, top, z + d], [x - w, top, z + d]], shade(tone, 1 + near * (b.high ? 0.12 : 1.6)))
  }
  /** Fills the band with floor and cuts the gaps between tiles as lines, so the floor reaches every edge at any size. */
  const floor = () => {
    const { width: w, height: h } = canvas, slope = 0.42 / 0.87, gap = STEP * unit * 0.84, shift = STEP * unit * 0.42
    c!.fillStyle = shade(FLOOR, 1)
    c!.fillRect(0, 0, w, h)
    c!.beginPath()
    for (const lean of [slope, -slope]) {
      // Each line crosses the left edge at a height that repeats every gap.
      const at = midY - lean * midX + shift, first = Math.floor((Math.min(0, -lean * w) - at) / gap)
      for (let y = at + first * gap; y < Math.max(h, h - lean * w); y += gap) { c!.moveTo(0, y); c!.lineTo(w, y + lean * w) }
    }
    c!.strokeStyle = '#0E0D0B'
    c!.lineWidth = unit * 0.3
    c!.stroke()
    const cx = Math.round(mouse.x / STEP), cz = Math.round(mouse.z / STEP)
    if (Math.abs(cx) < 200) for (let x = cx - 4; x <= cx + 4; x++) for (let z = cz - 4; z <= cz + 4; z++) block({ x: x * STEP, z: z * STEP, low: 0, high: 0, wide: STEP - 0.35, deep: STEP - 0.35, colour: FLOOR }, 1)
  }
  const draw = (now: number) => {
    frame = 0
    if (!c || !seen) return
    unit += (goal.unit - unit) * 0.14
    midX += (goal.x - midX) * 0.14
    midY += (goal.y - midY) * 0.14
    mouse = { x: mouse.x + (target.x - mouse.x) * 0.16, z: mouse.z + (target.z - mouse.z) * 0.16 }
    floor()
    const time = still.matches ? 99 : (now - began) / 1000
    for (const b of blocks) block(b, ease((time - Math.hypot(b.x, b.z) * 0.018) / 0.9))
    if (time < 2.2 || Math.hypot(target.x - mouse.x, target.z - mouse.z) > 0.05) wake()
  }
  const wake = () => { frame ||= requestAnimationFrame(draw) }

  /** Finds the size and place where the whole shape fits beside the title, or below it on a phone. */
  const aim = () => {
    let left = Infinity, right = -Infinity, up = Infinity, down = -Infinity
    for (const b of blocks) {
      const x = (b.x - b.z) * 0.87, y = (b.x + b.z) * 0.42, r = (b.wide + b.deep) / 2
      left = Math.min(left, x - r); right = Math.max(right, x + r); up = Math.min(up, y - b.high - r / 2); down = Math.max(down, y - b.low + r / 2)
    }
    const { width: w, height: h } = canvas, wide = host.clientWidth > 860
    const [x0, x1, y0, y1] = wide ? [w * 0.5, w * 0.97, h * 0.15, h * 0.95] : [w * 0.05, w * 0.95, h * 0.56, h * 0.97]
    const size = Math.min((x1 - x0) / (right - left), (y1 - y0) / (down - up))
    goal = { unit: size, x: (x0 + x1) / 2 - ((left + right) / 2) * size, y: (y0 + y1) / 2 - ((up + down) / 2) * size }
  }
  const fit = () => {
    const ratio = Math.min(devicePixelRatio, 2), box = host.getBoundingClientRect()
    canvas.width = Math.round(box.width * ratio)
    canvas.height = Math.round(box.height * ratio)
    aim()
    unit = goal.unit
    midX = goal.x
    midY = goal.y
    wake()
  }
  new ResizeObserver(fit).observe(host)
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake() }).observe(host)
  host.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || still.matches) return
    const box = canvas.getBoundingClientRect(), k = canvas.width / box.width
    const across = ((e.clientX - box.left) * k - midX) / (unit * 0.87), down = ((e.clientY - box.top) * k - midY) / (unit * 0.42)
    target = { x: (down + across) / 2, z: (down - across) / 2 }
    if (mouse.x < -900) mouse = target
    wake()
  })
  host.addEventListener('pointerleave', () => { target = { x: mouse.x + 60, z: mouse.z - 60 }; wake() })

  return {
    show(id) {
      const next = id ?? view, found = next === shown ? null : blocksFor(next, EVENTS.length)
      if (!found) return
      blocks = found
      shown = next
      began = performance.now()
      aim()
      wake()
    },
  }
}
