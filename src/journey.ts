import '@fontsource-variable/familjen-grotesk'
import '@fontsource-variable/martian-mono'
import './styles/main.css'
import portfolio from '../data/portfolio.json'
import { setUpDataControls } from './data-controls'
import { byId, el } from './dom'
import { load, save } from './store'

const list = (items: string[]) => el('ul', { class: 'bullets' }, ...items.map((t) => el('li', {}, t)))

byId('journey-note').textContent = `${portfolio.note} Reviewed ${portfolio.reviewedAt}.`
byId('picks').replaceChildren(...portfolio.picks.map((p) => el('section', {},
  el('h2', {}, el('a', { href: p.url, rel: 'noreferrer' }, p.repo)),
  el('p', {}, `${p.kind}. ${p.why}`),
  el('h3', {}, 'What the repository shows'), list(p.evidence))))

const state = load()
const notes = byId<HTMLTextAreaElement>('notes')
notes.value = state.notes
notes.addEventListener('input', () => {
  state.notes = notes.value
  if (!save(state)) byId('data-status').textContent = 'This browser is blocking saved data. Export a copy before you leave.'
})
setUpDataControls(() => state)
