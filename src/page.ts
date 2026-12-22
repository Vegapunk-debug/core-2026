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
