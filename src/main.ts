import '@fontsource-variable/familjen-grotesk'
import '@fontsource-variable/martian-mono'
import './styles/main.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { createCoreScene, type CoreScene } from './core-scene'
import { byId, el, sourceLink } from './dom'
import { EVENTS, formatDate } from './events'
import { CHAPTERS } from './story'
import { CORE_HEIGHT, STRATA, decimalYear, heightAt, stratumBase, yearAt } from './timescale'
import type { CoreEvent } from './types'

gsap.registerPlugin(ScrollTrigger)

const canvas = byId<HTMLCanvasElement>('core')
const story = byId('story')
const detail = byId('detail')
const label = byId('label')
const depth = byId<HTMLOutputElement>('depth')
const explore = byId<HTMLButtonElement>('explore')
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

let core: CoreScene | null = null
try {
  core = createCoreScene(canvas, EVENTS)
} catch {
  // The story and every event are ordinary HTML, so the page still works without WebGL.
  document.body.classList.add('no-webgl')
  explore.hidden = true
}

interface Stop { node: HTMLElement; y: number; distance: number }
const stops: Stop[] = []

const intro = el('section', { class: 'chapter intro' },
  el('h1', {}, 'Drill through the history of AI'),
  el('p', {}, 'This column is time. The bottom is the 1940s, the thick pale band is 2026, and the empty frame on top is 2027, which nobody has drilled yet. Scroll to start at the bottom and rise to today.'))
story.append(intro)
stops.push({ node: intro, y: CORE_HEIGHT / 2 + 1, distance: 52 })

let opener: HTMLElement | null = null
// Moves the core out from behind the event panel. Set once the scene is running.
let reframe = () => {}

function closeDetail() {
  detail.hidden = true
  core?.select(null)
  opener?.focus({ preventScroll: true })
  opener = null
  reframe()
}

function openDetail(event: CoreEvent, from: HTMLElement | null) {
  opener = from
  core?.select(event.id)
  const close = el('button', { type: 'button', class: 'close' }, 'Close')
  close.addEventListener('click', closeDetail)
  detail.replaceChildren(
    close,
    el('p', { class: 'measure' }, formatDate(event)),
    el('h2', { id: 'detail-title' }, event.title),
    el('p', {}, event.summary),
    el('h3', {}, 'Why it matters'),
    el('p', {}, event.impact),
    el('h3', {}, 'Where this comes from'),
    el('ul', {}, ...event.sources.map((s) => el('li', {}, sourceLink(s.url)))),
    el('p', { class: 'note' }, `${event.vendorClaim ? 'This includes a company’s claims about its own product. ' : ''}Confidence: ${event.confidence}. Checked ${event.verifiedAt}.`),
  )
  detail.hidden = false
  detail.focus({ preventScroll: true })
  reframe()
}

for (const chapter of CHAPTERS) {
  const s = STRATA.find((x) => x.id === chapter.stratum)!
  const last = s.id === 'year-2026'
  const events = EVENTS.filter((e) => { const y = decimalYear(e.date); return y >= s.from && y < s.to })
  const list = el('ul', { class: 'events' })
  for (const event of events) {
    const button = el('button', { type: 'button' }, el('span', { class: 'measure' }, formatDate(event)), el('span', {}, event.title))
    button.addEventListener('click', () => openDetail(event, button))
    list.append(el('li', {}, button))
  }
  const period = last ? 'January to December 2026' : `${s.name}, about ${s.from} to ${Math.round(s.to)}`
  const section = el('section', { class: 'chapter', id: s.id },
    el('h2', {}, chapter.heading), el('p', { class: 'measure' }, period), el('p', {}, chapter.body),
    events.length > 6 ? el('details', {}, el('summary', {}, `See all ${events.length} events`), list) : list)
  story.append(section)
  stops.push({ node: section, y: stratumBase(s.id) + s.height / 2, distance: last ? 19 : 12.5 })
}

const outro = el('section', { class: 'chapter' },
  el('h2', {}, 'Above this line, nothing is certain'),
  el('p', {}, '2027 has not happened, so it stays an empty frame. Anything said about it here will be marked as a forecast, never as a fact.'))
story.append(outro)
stops.push({ node: outro, y: CORE_HEIGHT + 1, distance: 15 })

if (core) {
  const { view } = core
  const smooth = { duration: calm ? 0 : 0.7, ease: 'power3.out' }
  const wide = () => innerWidth > 860
  let free = false
  const shift = () => {
    if (!wide()) return 0
    if (free) return detail.hidden ? 0 : -0.14
    return detail.hidden ? 0.2 : 0.06
  }

  const follow = () => {
    if (free) return
    const middle = innerHeight / 2
    const centres = stops.map((s) => { const b = s.node.getBoundingClientRect(); return b.top + b.height / 2 })
    let i = centres.findIndex((c) => c > middle)
    if (i === -1) i = stops.length
    const a = stops[Math.max(0, i - 1)], b = stops[Math.min(stops.length - 1, i)]
    const ca = centres[Math.max(0, i - 1)], cb = centres[Math.min(stops.length - 1, i)]
    const t = ca === cb ? 0 : gsap.parseEase('sine.inOut')((middle - ca) / (cb - ca))
    const distance = gsap.utils.interpolate(a.distance, b.distance, t) * (wide() ? 1 : 1.5)
    gsap.to(view, { ...smooth, overwrite: 'auto', y: gsap.utils.interpolate(a.y, b.y, t), distance, turn: calm ? 0 : -0.35 + (i - 1 + t) * 0.09, shift: shift() })
  }
  reframe = () => { if (free) gsap.to(view, { ...smooth, overwrite: 'auto', shift: shift() }); else follow() }
  ScrollTrigger.create({ trigger: story, start: 'top top', end: 'bottom bottom', onUpdate: follow, onRefresh: follow })

  const move = (dy: number) => gsap.to(view, { ...smooth, overwrite: 'auto', y: gsap.utils.clamp(0, CORE_HEIGHT + 2, view.y + dy) })
  const setFree = (on: boolean) => {
    free = on
    document.body.classList.toggle('free', on)
    explore.setAttribute('aria-pressed', String(on))
    explore.textContent = on ? 'Back to the story' : 'Explore freely'
    byId('hint').hidden = !on
    if (on) gsap.to(view, { ...smooth, overwrite: true, shift: shift(), distance: 15 })
    else follow()
  }
  explore.addEventListener('click', () => setFree(!free))
  addEventListener('wheel', (e) => { if (free && !detail.contains(e.target as Node)) move(-e.deltaY * 0.006) }, { passive: true })
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!detail.hidden) closeDetail(); else if (free) setFree(false) }
    if (!free || !detail.hidden) return
    if (e.key === 'ArrowUp') { e.preventDefault(); move(0.6) }
    if (e.key === 'ArrowDown') { e.preventDefault(); move(-0.6) }
    if (e.key === 'ArrowLeft') view.turn -= 0.12
    if (e.key === 'ArrowRight') view.turn += 0.12
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!free || e.buttons !== 1) return
    view.turn += e.movementX * 0.006
    if (e.pointerType === 'touch') view.y = gsap.utils.clamp(0, CORE_HEIGHT + 2, view.y + e.movementY * 0.012)
  })

  const byEventId = new Map(EVENTS.map((e) => [e.id, e]))
  core.onPick((id) => {
    const event = byEventId.get(id)!
    openDetail(event, explore)
    if (free) gsap.to(view, { ...smooth, overwrite: 'auto', y: heightAt(decimalYear(event.date)) })
  })
  core.onHover((id, x, y) => {
    label.hidden = !id
    canvas.style.cursor = id ? 'pointer' : ''
    if (!id) return
    label.textContent = byEventId.get(id)!.title
    label.style.transform = `translate(${Math.min(x + 14, innerWidth - 260)}px, ${y + 14}px)`
  })

  gsap.ticker.add(() => {
    core.render()
    const year = yearAt(view.y)
    depth.textContent = view.y > CORE_HEIGHT ? '2027, undrilled'
      : year >= 2026 ? new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(2026, Math.min(11, Math.floor((year - 2026) * 12)), 15))
      : String(Math.floor(year))
  })
  document.fonts.ready.then(() => ScrollTrigger.refresh())
} else {
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !detail.hidden) closeDetail() })
}
