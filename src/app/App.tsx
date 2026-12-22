import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { mountHeader, type Header } from '../header.ts'
import { VIEWS } from '../views.ts'
import type { Tier } from '../world/grid.ts'
import { canDraw3D, startingTier } from '../world/quality.ts'
import type { World } from '../world/world.ts'
import { loadModel } from './model.ts'
import { Year } from './year.tsx'
import { Atlas } from './atlas.tsx'
import { Horizon } from './horizon.tsx'
import { Story } from './story.tsx'

const Stage = lazy(() => import('../world/stage.tsx'))
const query = new URLSearchParams(location.search)
const HERE = ['story', '2026', 'atlas', 'horizon']
const viewNow = () => { const id = location.hash.slice(1); return HERE.includes(id) ? id : 'story' }

function pickTier(): Tier {
  const asked = query.get('tiles')
  if (asked === 'low' || asked === 'medium' || asked === 'high') return asked
  const { deviceMemory = 8 } = navigator as Navigator & { deviceMemory?: number }
  return startingTier({ width: innerWidth, touch: matchMedia('(pointer: coarse)').matches, memory: deviceMemory, cores: navigator.hardwareConcurrency || 4 })
}

export function App() {
  const [view, setView] = useState(viewNow)
  const [world, setWorld] = useState<World | null>(null)
  const [ready, setReady] = useState(false)
  const [tier] = useState(pickTier)
  const flat = useState(() => query.has('flat') || !canDraw3D())[0]
  const [preview, setPreview] = useState<string | null>(null)
  const now = useRef({ view, world })
  now.current = { view, world }
  const [header] = useState<Header>(() => mountHeader(viewNow(), (id) => {
    const { view, world } = now.current, shape = VIEWS.find((v) => v.id === (id ?? view))?.shape
    if (shape) world?.show(shape, 1); else world?.release(1)
    setPreview(world && id !== view ? id : null)
  }))

  useEffect(() => {
    const change = () => {
      // The skip link points at the page itself, which is not another view.
      if (location.hash === '#app') return
      setView(viewNow())
      scrollTo(0, 0)
    }
    addEventListener('hashchange', change)
    return () => removeEventListener('hashchange', change)
  }, [])

  useEffect(() => {
    let live = true
    void (async () => {
      await loadModel()
      if (flat) return
      await document.fonts.load("700 64px 'Anybody Variable'", '0123456789')
      const { createWorld } = await import('./setup.ts')
      const { SCENES } = await import('./scenes.tsx')
      if (!live) return
      const w = createWorld(tier)
      w.setStory(SCENES.map((s) => s.id))
      w.still = matchMedia('(prefers-reduced-motion: reduce)').matches
      w.onDay = (day) => document.documentElement.classList.toggle('daylight', day > 0.5)
      if (query.has('debug')) Object.assign(window, { world: w })
      setWorld(w)
    })()
    return () => { live = false }
  }, [flat, tier])

  useEffect(() => {
    if (!world) return
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') world.setPointer((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2) }
    addEventListener('pointermove', move)
    return () => removeEventListener('pointermove', move)
  }, [world])

  useEffect(() => {
    header.setCurrent(view)
    const shape = VIEWS.find((v) => v.id === view)?.shape
    if (shape) world?.show(shape); else world?.release()
  }, [view, world, header])

  useEffect(() => {
    if (!world || view === 'story' || preview) return
    const look = () => { world.covered = scrollY > innerHeight * 0.6 }
    look()
    addEventListener('scroll', look, { passive: true })
    return () => { removeEventListener('scroll', look); world.covered = false }
  }, [world, view, preview])
  useEffect(() => { world?.setFramed(view !== 'story' && !preview) }, [world, view, preview])
  useEffect(() => { document.documentElement.classList.toggle('peeking', !!preview) }, [preview])

  return (
    <>
      <div className={ready ? 'stage ready' : 'stage'} aria-hidden="true">
        {world ? <Suspense><Stage world={world} tier={tier} onReady={() => setReady(true)} /></Suspense> : null}
      </div>
      {preview ? <div className="peek" aria-hidden="true"><span className="title">{VIEWS.find((v) => v.id === preview)!.about}</span></div> : null}
      <Story world={world} header={header} active={view === 'story'} />
      {view === 'horizon' ? <Horizon world={world} /> : null}
      {view === 'atlas' ? <Atlas world={world} /> : null}
      {view === '2026' ? <Year world={world} /> : null}
    </>
  )
}
