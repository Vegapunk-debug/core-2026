import './fonts'
import './styles/band.css'
import { mountBand } from './band'
import { byId } from './dom'
import { mountHeader } from './header'

/** Shared opening of every content page: the header, and the title standing in front of that page's shape. */
export function openPage(view: string): void {
  const band = mountBand(byId('band'), view)
  mountHeader(view, (id) => band.show(id))
}

/** Content drawn by script arrives after the browser has looked for the address's section, so look again. */
export function arrive(): void {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    if (id && id !== 'main') document.getElementById(id)?.scrollIntoView()
  }))
}
