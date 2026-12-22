import { useEffect, useRef, type PointerEvent } from 'react'
import { SIDE, press, stroke } from '../brain/drawing.ts'
import { drawSample, readDrawing } from './model.ts'
import { play, poke, usePlay } from './store.ts'

type ToCell = (x: number, y: number) => [number, number] | null

/** Shared drawing behaviour. The caller decides how a point on the screen becomes a cell. */
function usePen(toCell: ToCell) {
  const last = useRef<[number, number] | null>(null), timer = useRef(0)
  return {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      const at = toCell(e.clientX, e.clientY)
      if (!at) return
      clearTimeout(timer.current)
      e.currentTarget.setPointerCapture(e.pointerId)
      if (play.reading) { play.ink = new Float32Array(784); play.reading = null }
      press(play.ink, ...at)
      last.current = at
      poke()
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      const at = last.current && toCell(e.clientX, e.clientY)
      if (!at) return
      stroke(play.ink, ...last.current!, ...at)
      last.current = at
      poke()
    },
    onPointerUp() { last.current = null; timer.current = window.setTimeout(readDrawing, 700) },
    onPointerCancel() { last.current = null },
  }
}

/** Number keys draw an example, so the opening works without a pointer. */
export function useNumberKeys(active: () => boolean): void {
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (/^\d$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey && active()) drawSample(Number(e.key)) }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [active])
}

/** An invisible square over the pale tiles. Everything outside it still scrolls the page. */
export function TilePad({ toCell }: { toCell: ToCell }) {
  return <div className="tile-pad" aria-hidden="true" {...usePen(toCell)} />
}

/** The same pad without 3D, for browsers and people that need it. */
export function FlatPad() {
  const canvas = useRef<HTMLCanvasElement>(null)
  usePlay()
  useEffect(() => {
    const c = canvas.current!.getContext('2d')!
    c.fillStyle = '#0E0D0B'
    c.fillRect(0, 0, 560, 560)
    play.ink.forEach((v, k) => { c.fillStyle = v > 0.05 ? `rgb(255 75 31 / ${0.35 + v * 0.65})` : '#F2EEE6'; c.fillRect((k % SIDE) * 20 + 1, Math.floor(k / SIDE) * 20 + 1, 18, 18) })
  })
  const pen = usePen((x, y) => {
    const box = canvas.current!.getBoundingClientRect()
    return [((x - box.left) / box.width) * SIDE, ((y - box.top) / box.height) * SIDE]
  })
  return <canvas ref={canvas} className="flat-pad" width="560" height="560" role="img" aria-label="Drawing pad. Press a number key to use an example instead." {...pen} />
}
