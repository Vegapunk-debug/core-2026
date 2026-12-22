import { openPage } from './page'
import portfolio from '../data/portfolio.json'
import { setUpDataControls } from './data-controls'
import { byId, el } from './dom'
import { load, update } from './store'

openPage('journey')

const list = (items: string[]) => el('ul', { class: 'bullets' }, ...items.map((t) => el('li', {}, t)))

byId('journey-note').textContent = `${portfolio.note} Reviewed ${portfolio.reviewedAt}.`
byId('picks').replaceChildren(...portfolio.picks.map((p) => el('section', {},
  el('h2', {}, el('a', { href: p.url, rel: 'noreferrer' }, p.repo)),
  el('p', {}, `${p.kind}. ${p.why}`),
  el('h3', {}, 'What the repository shows'), list(p.evidence))))

const notes = byId<HTMLTextAreaElement>('notes')
notes.value = load().notes
notes.addEventListener('input', () => {
  if (!update({ notes: notes.value }).saved) byId('data-status').textContent = 'This browser is blocking saved data. Export a copy before you leave.'
})
setUpDataControls(load)
