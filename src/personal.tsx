import { useRef, useState } from 'react'
import { erase, load, parsePersonal, save, type Personal } from './store.ts'

/** Personal data for React pages. Every change is saved in this browser and nowhere else. */
export function usePersonal(): { me: Personal; change: (next: Partial<Personal>) => void; blocked: boolean } {
  const [me, setMe] = useState(load), [blocked, setBlocked] = useState(false)
  const change = (next: Partial<Personal>) => {
    // Another tab may have saved since this page opened, so start from what is stored now.
    const merged = { ...load(), ...next }
    setMe(merged)
    setBlocked(!save(merged))
  }
  return { me, change, blocked }
}

export function YourData({ me, blocked }: { me: Personal; blocked: boolean }) {
  const [note, setNote] = useState(''), [armed, setArmed] = useState(false), file = useRef<HTMLInputElement>(null)
  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(me, null, 2)], { type: 'application/json' }))
    Object.assign(document.createElement('a'), { href: url, download: 'core-2026-export.json' }).click()
    URL.revokeObjectURL(url)
    setNote('Exported to your downloads folder.')
  }
  const bring = async () => {
    const data = parsePersonal((await file.current?.files?.[0]?.text()) ?? '')
    if (!data) setNote('That file is not a CORE 2026 export. Nothing was changed.')
    else if (save(data)) location.reload()
    else setNote('This browser is blocking saved data, so the import was not kept.')
  }
  return (
    <section aria-labelledby="data-h">
      <h2 id="data-h">Your data</h2>
      <p>Everything you enter stays in this browser. Nothing is sent anywhere. Export a copy before you clear your browser.</p>
      <div className="row">
        <button type="button" onClick={download}>Export my data</button>
        <label className="file">Import a copy <input ref={file} type="file" accept="application/json" onChange={bring} /></label>
        <button type="button" onBlur={() => setArmed(false)} onClick={() => { if (!armed) { setArmed(true); setNote('This removes your profile, results, ideas, cards and notes. Press again to delete them.') } else { erase(); location.reload() } }}>{armed ? 'Delete everything for good' : 'Delete my data'}</button>
      </div>
      <p role="status">{blocked ? 'This browser is blocking saved data. Export a copy before you leave.' : note}</p>
    </section>
  )
}
