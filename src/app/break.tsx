import { useEffect, useRef } from 'react'
import { currentReading, damage, healthyReading } from './model.ts'
import { percent } from './percent.ts'
import { usePlay } from './store.ts'

/** Lets the visitor switch off parts of the real network and watch it fail. */
export function Break() {
  const play = usePlay(), frame = useRef(0), slider = useRef<HTMLInputElement>(null), { share, order, seed, right } = play.damage
  // The slider keeps its own position while it is dragged, and follows the buttons otherwise.
  useEffect(() => { if (slider.current && !frame.current) slider.current.value = String(share) }, [share])
  if (!play.net) return null
  const now = currentReading(), sure = percent(now.chances[now.digit])
  // Dragging can report many values a frame, and only the last one matters.
  const set = (value: number) => { cancelAnimationFrame(frame.current); frame.current = requestAnimationFrame(() => { frame.current = 0; damage({ share: value }) }) }
  return (
    <div className="break">
      <label>
        <span>Switched off <strong className="figure">{share}%</strong></span>
        <input type="range" min="0" max="100" step="1" ref={slider} defaultValue={share} onInput={(e) => set(Number(e.currentTarget.value))}
          aria-valuetext={`${share}% switched off. It reads ${now.digit}, ${sure} sure, and gets ${right} of 100 examples right.`} />
      </label>
      <p className="verdicts"><span>Reads <strong className="figure">{now.digit}</strong> {sure} sure</span><span>Gets <strong className="figure">{right}</strong> of 100 examples right</span></p>
      <div className="act" role="group" aria-label="What to switch off first">
        <button type="button" aria-pressed={order === 'random'} onClick={() => damage({ order: 'random', seed: order === 'random' ? seed + 1 : seed, share: share || 60 })}>At random</button>
        <button type="button" aria-pressed={order === 'smallest'} onClick={() => damage({ order: 'smallest', share: share || 60 })}>Smallest first</button>
        <button type="button" disabled={!share} onClick={() => damage({ share: 0 })}>Repair it</button>
      </div>
    </div>
  )
}

export function BreakText() {
  const { net, reading, damage: { share, order, right } } = usePlay()
  if (!net || !share) return <>{reading ? 'This is your drawing' : 'You have not drawn yet, so this is an example 7'}, moving through 52,650 numbers. Switch some off and watch the floor fall away.</>
  if (order === 'smallest') return <>{right > 90 ? 'It barely notices. Most of these numbers were doing very little, and removing them is a real way to make AI smaller. It is called pruning.' : 'Now the large numbers are going too, and those hold what it learned.'}</>
  const { digit: now, chances } = currentReading(), before = healthyReading().digit
  return <>{now === before ? `It still says ${now}. No single number holds the answer, so it fades instead of stopping.` : `It said ${before}. Now it says ${now}${chances[now] > 0.6 ? `, and it is ${percent(chances[now])} sure. Being sure is not the same as being right.` : `, but it is only ${percent(chances[now])} sure.`}`} {right < 60 ? 'Now try the smallest first.' : ''}</>
}
