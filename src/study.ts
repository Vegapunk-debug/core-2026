import { arrive, openPage } from './page'
import curriculum from '../data/study/curriculum.json'
import questions from '../data/study/questions.json'
import roadmap from '../data/study/roadmap.json'
import { setUpDataControls } from './data-controls'
import { AREAS, levelFor, studyOrder, weekPlan, type AreaId, type Level, type WeekType } from './diagnostic'
import { byId, el, sourceLink } from './dom'
import { dayOf } from './study/repeat'
import { mountLearn } from './study/learn'
import { load, update, type Personal } from './store'

openPage('study')

const TIME_LIMIT = 20 * 60
const state = load()
const keep = (fields: Partial<Personal>) => {
  const { data, saved } = update(fields)
  Object.assign(state, data)
  if (!saved) byId('data-status').textContent = 'This browser is blocking saved data. Export a copy before you leave.'
}

const now = new Date()
const defaults: Record<string, string> = { year: '3', hours: '12', start: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}` }
const field = (name: string) => state.profile[name] || defaults[name] || ''

const profile = byId<HTMLFormElement>('profile')
for (const input of profile.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[name]')) input.value = field(input.name)
profile.addEventListener('submit', (e) => e.preventDefault())
profile.addEventListener('input', (e) => {
  const input = e.target as HTMLInputElement
  keep({ profile: { ...load().profile, [input.name]: input.value } })
  drawWeek()
  if (input.name === 'start') drawRoadmap()
})

function levels(): Record<AreaId, Level> | null {
  if (!state.answers) return null
  return Object.fromEntries(AREAS.map(({ id }) => {
    const asked = questions.map((q, i) => ({ q, i })).filter(({ q }) => q.area === id)
    return [id, levelFor(asked.filter(({ q, i }) => state.answers![i] === q.answer).length, asked.length)]
  })) as Record<AreaId, Level>
}

const box = byId('diagnostic')

function drawIntro() {
  const start = el('button', { type: 'button' }, 'Start the 20-minute check')
  start.addEventListener('click', runDiagnostic)
  box.replaceChildren(el('div', { class: 'question' },
    el('p', {}, `${questions.length} questions across ${AREAS.length} areas. If you are not sure, say so: a lucky guess would hide a gap you want to find.`), el('div', { class: 'row' }, start)))
}

function runDiagnostic() {
  const answers: (number | null)[] = questions.map(() => null)
  const began = Date.now()
  let at = 0
  const clock = el('p', { class: 'measure' })
  const tick = () => {
    const left = Math.max(0, TIME_LIMIT - Math.floor((Date.now() - began) / 1000))
    clock.textContent = `Question ${Math.min(at + 1, questions.length)} of ${questions.length}. ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} left`
    if (left === 0) finish()
  }
  const timer = setInterval(tick, 1000)
  const finish = () => {
    clearInterval(timer)
    keep({ answers })
    drawResults()
    drawRoadmap()
    box.querySelector<HTMLElement>('h3')?.focus()
  }
  const ask = () => {
    if (at === questions.length) return finish()
    const q = questions[at]
    const answer = (value: number | null) => { answers[at] = value; at++; ask() }
    const buttons = q.options.map((text, i) => {
      const b = el('button', { type: 'button' }, text)
      b.addEventListener('click', () => answer(i))
      return b
    })
    const unsure = el('button', { type: 'button' }, 'I’m not sure')
    unsure.addEventListener('click', () => answer(null))
    const heading = el('p', { class: 'ask', tabindex: '-1' }, q.ask)
    box.replaceChildren(el('div', { class: 'question' }, clock, heading, el('div', { class: 'options' }, ...buttons, unsure)))
    tick()
    heading.focus()
  }
  ask()
}

const LEVEL_TEXT: Record<Level, string> = { known: 'Known, skip it', refresh: 'Quick refresh', gap: 'Gap to close' }

function drawResults() {
  const result = levels()
  if (!result) return drawIntro()
  const order = studyOrder(result)
  const name = (id: AreaId) => AREAS.find((a) => a.id === id)!
  const again = el('button', { type: 'button' }, 'Take it again')
  again.addEventListener('click', runDiagnostic)
  const missed = questions.map((q, i) => ({ q, i })).filter(({ q, i }) => state.answers![i] !== q.answer)
  box.replaceChildren(el('div', { class: 'question' },
    el('h3', { tabindex: '-1' }, order.length ? `Start with ${name(order[0]).name}` : 'No gaps found'),
    el('p', {}, order.length ? 'Study these in order. Anything you already know has been left out.' : 'Go straight to the projects. Three questions an area is a quick check, so take it again if something feels shaky.'),
    ...(order.length ? [el('ol', { class: 'steps' }, ...order.map((id) => el('li', {}, el('strong', {}, `${name(id).name}. `), name(id).start)))] : []),
    el('ul', { class: 'levels' }, ...AREAS.map((a) => el('li', {}, el('span', {}, a.name), el('span', { class: `level ${result[a.id]}` }, LEVEL_TEXT[result[a.id]])))),
    ...(missed.length ? [el('details', {}, el('summary', {}, `See the answers to ${missed.length} you missed`),
      el('ul', { class: 'bullets' }, ...missed.map(({ q }) => el('li', {}, el('strong', {}, q.ask), ` ${q.options[q.answer]}. ${q.why}`))))] : []),
    el('div', { class: 'row' }, again)))
}

const weekNames: Record<WeekType, string> = { normal: 'Normal week', exam: 'Exam week', internship: 'Internship week' }

function drawWeek() {
  byId('week-type').replaceChildren(...(Object.keys(weekNames) as WeekType[]).map((type) => {
    const b = el('button', { type: 'button', 'aria-pressed': String(state.week === type), 'data-type': type }, weekNames[type])
    b.addEventListener('click', () => {
      keep({ week: type })
      drawWeek()
      byId('week-type').querySelector<HTMLElement>(`[data-type="${type}"]`)?.focus()
    })
    return b
  }))
  const hours = Math.min(60, Math.max(1, Number(field('hours')) || 12))
  const plan = weekPlan(hours, state.week)
  const unit = (n: number) => `${n} ${n === 1 ? 'hour' : 'hours'}`
  const today = dayOf(new Date()), due = Object.values(load().cards).filter((c) => c.due <= today).length
  byId('week').replaceChildren(el('div', { class: 'week' },
    el('p', {}, `${unit(plan.total)} of your usual ${hours}.${state.week === 'exam' ? ' Coursework comes first.' : ''}`),
    el('p', {}, due ? `${due} ${due === 1 ? 'card is' : 'cards are'} waiting to be reviewed. ` : 'No cards are waiting. ', el('a', { href: '#cards-h' }, due ? 'Review now' : 'Learn new ones')),
    el('dl', {}, ...plan.blocks.flatMap((b) => [el('dt', {}, b.name), el('dd', {}, el('span', { class: 'measure' }, unit(b.hours)), ` ${b.detail}`)]))))
}

function drawProgress() {
  const outcomes = roadmap.filter((_, i) => state.done.includes(`${i}-outcome`)).length
  const projects = roadmap.filter((_, i) => state.done.includes(`${i}-project`)).length
  byId('progress').textContent = `${outcomes} of 18 outcomes reached and ${projects} of 18 projects shipped.`
}

function drawRoadmap() {
  const known = levels()
  const [year, month] = (/^\d{4}-\d{2}$/.test(field('start')) ? field('start') : defaults.start).split('-').map(Number)
  const tick = (id: string, text: string) => {
    const input = el('input', { type: 'checkbox' })
    input.checked = state.done.includes(id)
    input.addEventListener('change', () => {
      const others = load().done.filter((d) => d !== id)
      keep({ done: input.checked ? [...others, id] : others })
      drawProgress()
    })
    return el('dd', {}, el('label', {}, input, el('span', {}, text)))
  }
  byId('roadmap').replaceChildren(...roadmap.map((m, i) => {
    const when = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(year, month - 1 + i, 1))
    const skip = known && m.skills.every((s) => known[s as AreaId] === 'known')
    return el('li', {}, el('details', i === 0 ? { open: '' } : {},
      el('summary', {}, el('span', { class: 'measure' }, when), el('span', {}, m.focus)),
      ...(skip ? [el('p', { class: 'note' }, 'You already know the basics for this month, so go straight to the project.')] : []),
      el('dl', {},
        el('dt', {}, 'Outcome'), tick(`${i}-outcome`, m.outcome),
        el('dt', {}, 'Project to ship'), tick(`${i}-project`, m.project),
        el('dt', {}, 'Review'), tick(`${i}-review`, m.review),
        el('dt', {}, 'Job-ready'), el('dd', {}, m.job),
        el('dt', {}, 'AI engineer'), el('dd', {}, m.ai),
        el('dt', {}, 'Founder'), el('dd', {}, m.founder))))
  }))
  drawProgress()
}

byId('curriculum').replaceChildren(
  el('p', {}, curriculum.note),
  el('div', { class: 'pair' }, ...curriculum.phases.map((p) => el('div', {}, el('h3', {}, p.name), el('ul', { class: 'bullets' }, ...p.subjects.map((s) => el('li', {}, s)))))),
  el('p', { class: 'note' }, 'Source: ', sourceLink(curriculum.source), `, checked ${curriculum.verifiedAt}.`))

setUpDataControls(load)
drawResults()
drawWeek()
drawRoadmap()
mountLearn(byId('learn'))
arrive()
