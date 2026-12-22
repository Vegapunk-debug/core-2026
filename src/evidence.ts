import '@fontsource-variable/familjen-grotesk'
import '@fontsource-variable/martian-mono'
import './styles/main.css'
import { byId, el, sourceLink } from './dom'
import { EVENTS, formatDate } from './events'

const q = byId<HTMLInputElement>('q')
const period = byId<HTMLSelectElement>('period')
const confidence = byId<HTMLSelectElement>('confidence')

function draw() {
  const words = q.value.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = EVENTS.filter((e) => {
    const in2026 = e.date.startsWith('2026')
    if (period.value === '2026' && !in2026) return false
    if (period.value === 'before' && in2026) return false
    if (confidence.value && e.confidence !== confidence.value) return false
    const text = [e.title, e.summary, e.impact, e.category, ...e.entities, formatDate(e)].join(' ').toLowerCase()
    return words.every((w) => text.includes(w))
  })
  byId('count').textContent = shown.length ? `Showing ${shown.length} of ${EVENTS.length} events` : 'No events match. Try fewer words or reset the filters.'
  byId('rows').replaceChildren(...shown.map((e) => el('tr', {},
    el('td', { class: 'measure' }, formatDate(e)),
    el('td', {}, el('strong', {}, e.title), el('p', {}, e.summary), ...(e.vendorClaim ? [el('p', { class: 'note' }, 'Includes company claims')] : [])),
    el('td', {}, e.confidence),
    el('td', {}, ...e.sources.map((s) => el('div', {}, sourceLink(s.url), ` (${s.kind})`))),
    el('td', { class: 'measure' }, e.verifiedAt))))
}

for (const control of [q, period, confidence]) control.addEventListener('input', draw)
document.querySelector('form')!.addEventListener('submit', (e) => e.preventDefault())
draw()
