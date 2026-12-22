import './styles/evidence.css'
import { openPage } from './page'
import { byId, el, sourceLink } from './dom'
import { EVENTS, formatDate } from './events'

openPage('evidence')

const q = byId<HTMLInputElement>('q')
const period = byId<HTMLSelectElement>('period')
const confidence = byId<HTMLSelectElement>('confidence')
const category = byId<HTMLSelectElement>('category')
category.append(...[...new Set(EVENTS.map((e) => e.category))].sort().map((c) => el('option', { value: c }, c[0].toUpperCase() + c.slice(1))))

/** One column a year, then one a month for 2026. Every tile is one event. */
const columns = [...new Set(EVENTS.map((e) => (e.date.startsWith('2026') ? e.date.slice(0, 7) : e.date.slice(0, 4))))]
const nameOf = (key: string) => (key.length === 4 ? key : new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(new Date(`${key}-01`)))
let column = ''
const buttons = columns.map((key) => {
  const events = EVENTS.filter((e) => (key.length === 4 ? e.date.slice(0, 4) === key : e.date.startsWith(key)))
  const b = el('button', { type: 'button', 'aria-pressed': 'false', 'aria-label': `${key.length === 4 ? key : `${nameOf(key)} 2026`}, ${events.length} ${events.length === 1 ? 'event' : 'events'}` },
    el('span', { class: 'tiles' }, ...events.map((e) => el('i', e.vendorClaim ? { class: 'claim' } : {}))), el('span', {}, nameOf(key)))
  b.addEventListener('click', () => { column = column === key ? '' : key; draw() })
  return b
})
byId('strip').append(...buttons)
byId('strip').scrollLeft = 1e4

function draw() {
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(columns[i] === column)))
  const words = q.value.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = EVENTS.filter((e) => {
    const in2026 = e.date.startsWith('2026')
    if (column && !e.date.startsWith(column)) return false
    if (period.value === '2026' && !in2026) return false
    if (period.value === 'before' && in2026) return false
    if (category.value && e.category !== category.value) return false
    if (confidence.value && e.confidence !== confidence.value) return false
    const text = [e.title, e.summary, e.impact, e.category, ...e.entities, formatDate(e)].join(' ').toLowerCase()
    return words.every((w) => text.includes(w))
  })
  byId('count').textContent = shown.length ? `Showing ${shown.length} of ${EVENTS.length} events` : 'No events match. Try fewer words or reset the filters.'
  byId('rows').replaceChildren(...shown.map((e) => el('tr', {},
    el('td', { class: 'measure' }, formatDate(e)),
    el('td', {}, el('strong', { class: 'event-title' }, e.title), el('p', {}, e.summary), ...(e.vendorClaim ? [el('p', { class: 'note' }, 'Includes company claims')] : [])),
    el('td', { 'data-label': 'Confidence' }, e.confidence),
    el('td', { 'data-label': 'Sources' }, ...e.sources.map((s) => el('div', {}, sourceLink(s.url), ` (${s.kind})`))),
    el('td', { class: 'measure', 'data-label': 'Checked' }, e.verifiedAt))))
}

for (const control of [q, period, category, confidence]) control.addEventListener('input', draw)
const form = document.querySelector('form')!
form.addEventListener('submit', (e) => e.preventDefault())
// The fields are cleared after this event, so draw once they are.
form.addEventListener('reset', () => { column = ''; setTimeout(draw) })
draw()
