import gsap from 'gsap'
import Lenis from 'lenis'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Header } from '../header.ts'
import type { World } from '../world/world.ts'
import { FlatPad, TilePad, useNumberKeys } from './drawing-pad.tsx'
import { History } from './history.tsx'
import { SCENES } from './scenes.tsx'
import { Still } from './still.tsx'

const LENGTH = 1.7
/** The experiment that goes deeper into each scene. */
const LAB: Record<string, string> = { learning: 'training', attention: 'attention', agents: 'agent' }
const calm = matchMedia('(prefers-reduced-motion: reduce)')

/** Sets each headline as large as its longest line allows, at its widest letters. */
function fitTitles(root: HTMLElement): void {
  // Not innerWidth: a phone reports a larger one while a long line is being measured.
  const wide = matchMedia('(min-width: 861px)').matches
  for (const title of root.querySelectorAll<HTMLElement>('.title')) {
    title.style.fontSize = '100px'
    title.classList.add('measuring')
    const widest = Math.max(...[...title.children].map((l) => (l as HTMLElement).offsetWidth))
    title.classList.remove('measuring')
    const box = title.parentElement!, room = box.clientWidth - 2 * parseFloat(getComputedStyle(box).paddingLeft), tall = innerHeight * (wide ? 0.27 : 0.17)
    // Later scenes leave the upper half to their shape. The network gets more, because visitors watch it while they break it.
    const share = !wide || title.id === 't-opening' ? 1 : title.id === 't-network' ? 0.6 : 0.72
    title.style.fontSize = `${Math.min((room / widest) * 98, tall / title.children.length) * share}px`
  }
}

export function Story({ world, header, active }: { world: World | null; header: Header; active: boolean }) {
  const root = useRef<HTMLDivElement>(null), at = useRef(0), lenis = useRef<Lenis>(null)
  const [scene, setScene] = useState(0)
  const flat = !world

  useNumberKeys(useCallback(() => active && at.current < 0.5, [active]))

  useEffect(() => {
    const el = root.current!
    const fit = () => fitTitles(el)
    fit()
    // Measured again once the display font is here, because the fallback is much narrower.
    void document.fonts.load("820 100px 'Anybody Variable'").then(fit)
    addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, [])

  useEffect(() => {
    if (!active) return
    const scenes = [...root.current!.querySelectorAll<HTMLElement>('.scene')]
    const place = () => {
      const p = flat ? scrollY / innerHeight : scrollY / (innerHeight * LENGTH)
      at.current = p
      world?.setProgress(p)
      header.setProgress(Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)))
      setScene(Math.min(SCENES.length - 1, Math.max(0, Math.round(p))))
      if (flat) return
      scenes.forEach((s, i) => {
        const far = Math.abs(p - i), show = Math.min(1, Math.max(0, (0.42 - far) / 0.16))
        s.style.setProperty('--show', show.toFixed(3))
        s.style.visibility = show ? 'visible' : ''
        s.classList.toggle('on', far < 0.36)
        s.style.setProperty('--wide', (calm.matches ? 1 : Math.min(1, Math.max(0, (0.44 - far) / 0.26))).toFixed(3))
      })
    }
    place()
    addEventListener('scroll', place, { passive: true })
    let stop = () => {}
    if (!calm.matches && !flat) {
      const smooth = new Lenis({ lerp: 0.11 })
      lenis.current = smooth
      const tick = (t: number) => smooth.raf(t * 1000)
      gsap.ticker.add(tick)
      stop = () => { gsap.ticker.remove(tick); smooth.destroy(); lenis.current = null }
    }
    return () => { removeEventListener('scroll', place); stop() }
  }, [active, world, header, flat])

  const go = (i: number) => {
    const y = i * innerHeight * LENGTH
    if (flat) { root.current!.querySelectorAll('.scene')[i].scrollIntoView(); return }
    if (lenis.current) lenis.current.scrollTo(y, { duration: 1.6 }); else scrollTo(0, y)
  }

  return (
    <div className={flat ? 'story flat' : 'story'} ref={root} hidden={!active} style={flat ? undefined : { height: `${(SCENES.length - 1) * LENGTH * 100 + 100}svh` }}>
      {world && scene === 0 ? <TilePad toCell={(x, y) => world.padCell((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2)} /> : null}
      {SCENES.map(({ id, name, lines, text, Act }, i) => (
        <section className="scene" key={id} aria-labelledby={`t-${id}`} onFocus={() => { if (!flat && Math.abs(at.current - i) > 0.4) go(i) }}>
          {flat ? i === 0 ? <FlatPad /> : <Still name={id} /> : null}
          {i === 0
            ? <h1 className="title" id={`t-${id}`}>{lines.map((l) => <span key={l}>{l}</span>)}</h1>
            : <h2 className="title" id={`t-${id}`}>{lines.map((l) => <span key={l}>{l} </span>)}</h2>}
          <div className="below"><div><p>{text()}</p><p className="more"><History scene={id} name={name} />{LAB[id] ? <a href={`./lab.html#${LAB[id]}`}>Change it in the lab</a> : null}</p></div><Act go={(to) => go(SCENES.findIndex((s) => s.id === to))} /></div>
        </section>
      ))}
      {flat ? null : (
        <nav className="chapters" aria-label="Chapters">
          {SCENES.map((s, i) => <button type="button" key={s.id} aria-current={i === scene ? 'step' : undefined} onClick={() => go(i)}><span>{s.name}</span></button>)}
        </nav>
      )}
    </div>
  )
}
