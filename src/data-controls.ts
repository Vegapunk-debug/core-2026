import { byId, el } from './dom'
import { erase, parsePersonal, save, type Personal } from './store'

export function setUpDataControls(current: () => Personal) {
  const status = byId('data-status')
  byId('export').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(current(), null, 2)], { type: 'application/json' }))
    el('a', { href: url, download: 'core-2026-export.json' }).click()
    URL.revokeObjectURL(url)
    status.textContent = 'Exported to your downloads folder.'
  })
  byId<HTMLInputElement>('import').addEventListener('change', async (e) => {
    const input = e.target as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return
    const data = parsePersonal(await file.text())
    input.value = ''
    if (!data) { status.textContent = 'That file is not a CORE 2026 export. Nothing was changed.'; return }
    if (save(data)) location.reload()
    else status.textContent = 'This browser is blocking saved data, so the import was not kept.'
  })
  const button = byId<HTMLButtonElement>('erase')
  let armed = false
  button.addEventListener('click', () => {
    if (!armed) {
      armed = true
      button.textContent = 'Delete everything for good'
      status.textContent = 'This removes your profile, results, progress and notes. Press again to delete them.'
      return
    }
    erase()
    location.reload()
  })
  button.addEventListener('blur', () => { armed = false; button.textContent = 'Delete my data' })
}
