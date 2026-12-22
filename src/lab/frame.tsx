import { useId, type ReactNode } from 'react'

export interface LabInfo { id: string; name: string; question: string; plain: string; simplified: string; Work: () => ReactNode }

export function Field({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId()
  return <div className="stack"><label htmlFor={id}><strong>{label}</strong></label>{children(id)}</div>
}

export function Slide({ label, value, min, max, step = 1, show = String, onChange }: { label: string; value: number; min: number; max: number; step?: number; show?: (v: number) => string; onChange: (v: number) => void }) {
  return (
    <Field label={`${label}: ${show(value)}`}>
      {(id) => <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={show(value)} onChange={(e) => onChange(Number(e.target.value))} />}
    </Field>
  )
}

/** A labelled row whose bar shows a share from 0 to 1. */
export function Bar({ name, share, note, strong }: { name: string; share: number; note?: string; strong?: boolean }) {
  return (
    <li className={strong ? 'share strong' : 'share'}>
      <span>{name}</span>
      <span className="track" aria-hidden="true"><span style={{ width: `${Math.max(0, share) * 100}%` }} /></span>
      <span className="figure">{note ?? `${Math.round(share * 100)}%`}</span>
    </li>
  )
}
