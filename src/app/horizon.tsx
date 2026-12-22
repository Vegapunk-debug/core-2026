import { useEffect, useState } from 'react'
import { LIMITS, neutral, pathShares, tightest } from '../brain/scenario.ts'
import data from '../../data/horizon.json'
import type { World } from '../world/world.ts'
import { Panel, Source } from './panel.tsx'
import { poke, play, usePlay } from './store.ts'
import { PATHS } from '../world/shapes/futures.ts'

const TEXT = [
  { name: 'Slow', day: 'Assistants improve a little. People still check most things, and many companies wait.', text: 'Limits such as power, cost or trust hold progress back. The tools of 2026 spread, more than they change.' },
  { name: 'Expected', day: 'More errands and office tasks are handed over, with a person approving the important steps.', text: 'Progress continues at roughly the measured pace. Agents take longer tasks, and rules arrive on the dates already set.' },
  { name: 'Fast', day: 'Large parts of screen work change within a year, faster than schools and employers can adjust.', text: 'Several limits ease at once. Systems help build better systems, and mistakes also become larger.' },
]
const date = (iso: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso))

export function Horizon({ world }: { world: World | null }) {
  const { path } = usePlay(), [settings, setSettings] = useState(neutral)
  const shares = pathShares(settings), hold = tightest(settings)
  const pick = (id: string) => { play.path = Math.max(0, PATHS.indexOf(id as (typeof PATHS)[number])); poke() }
  const change = (id: string, v: number) => {
    const next = { ...settings, [id]: v }, p = pathShares(next)
    setSettings(next)
    play.path = p.indexOf(Math.max(...p))
    poke()
  }
  useEffect(() => { world?.focusOn(null) }, [world])
  return (
    <Panel title="2027 is not decided" lead="Everything here is a forecast unless it says scheduled. Change the limits and see which path becomes more likely." world={world} prefix="path-" onPick={pick}>
      <div className="paths" role="group" aria-label="Paths">
        {TEXT.map((t, i) => (
          <button type="button" key={t.name} aria-pressed={i === path} style={{ flexGrow: 0.35 + shares[i] * 2, '--g': shares[i] } as React.CSSProperties} onClick={() => pick(PATHS[i])}>
            <span>{t.name}</span><span className="figure">{Math.round(shares[i] * 100)}%</span>
          </button>
        ))}
      </div>
      <div className="split">
        <form className="limits" onSubmit={(e) => e.preventDefault()}>
          {LIMITS.map((l) => (
            <label key={l.id}><strong>{l.name}</strong>
              <input type="range" min="0" max="100" value={settings[l.id]} aria-valuetext={`${settings[l.id]} of 100, from ${l.low} to ${l.high}`} onChange={(e) => change(l.id, Number(e.target.value))} />
              <span className="ends"><span>{l.low}</span><span>{l.high}</span></span>
            </label>
          ))}
          <div className="act"><button type="button" onClick={() => { setSettings(neutral()); play.path = 1; poke() }}>Reset</button></div>
        </form>
        <article aria-live="polite">
          <h2>{TEXT[path].name} path</h2>
          <p>{TEXT[path].text}</p>
          <p><strong>An ordinary day.</strong> {TEXT[path].day}</p>
          <p>With these settings, the strongest limit is <strong>{hold.name.toLowerCase()}</strong>.</p>
          <p className="note">The percentages come from a simple weighted sum. The weights are our own judgement, so use them to think, not to bet.</p>
        </article>
      </div>
      <section>
        <h2>Scheduled</h2>
        <ul className="dates">{data.scheduled.map((s) => <li key={s.title}><span className="figure">{date(s.date)}</span><div><strong>{s.title}</strong><p>{s.why}</p><p className="note">Source: {s.sources.map((u, i) => <span key={u}>{i ? ', ' : ''}<Source url={u} /></span>)}</p></div></li>)}</ul>
      </section>
      <section>
        <h2>Our forecasts</h2>
        <ul className="forecasts">{data.forecasts.map((f) => (
          <li key={f.id}>
            <h3>{f.claim}</h3>
            <div className="range"><span className="figure">{f.low}% to {f.high}% likely</span><span className="bar" aria-hidden="true"><span style={{ marginLeft: `${f.low}%`, width: `${f.high - f.low}%` }} /></span></div>
            <p>{f.reasoning}</p>
            <details><summary>What it assumes and what it would change</summary>
              <dl className="facts">
                <dt>Assumes</dt><dd>{f.assumes}</dd><dt>Wrong if</dt><dd>{f.wrongIf}</dd>
                <dt>Students</dt><dd>{f.effects.students}</dd><dt>Jobs</dt><dd>{f.effects.jobs}</dd><dt>Startups</dt><dd>{f.effects.startups}</dd><dt>Daily life</dt><dd>{f.effects.daily}</dd>
                <dt>Source</dt><dd>{f.sources.map((u, i) => <span key={u}>{i ? ', ' : ''}<Source url={u} /></span>)}, dated {date(f.sourceDate)}</dd>
              </dl>
            </details>
          </li>
        ))}</ul>
      </section>
      <section>
        <h2>Nobody knows</h2>
        <ul className="forecasts">{data.unknown.map((u) => <li key={u.question}><h3>{u.question}</h3>{u.sides.map((s) => <p key={s}>{s}</p>)}</li>)}</ul>
      </section>
    </Panel>
  )
}
