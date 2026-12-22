import './styles/header.css'
import { byId, el } from './dom'
import { VIEWS } from './views'

export interface Header { setCurrent(id: string): void; setProgress(share: number): void }

/**
 * One line of view names across the whole screen. Names widen as the pointer or focus comes near,
 * and the ones beside them make room. On small screens the same list opens over the full page.
 */
export function mountHeader(current: string, onPreview: (id: string | null) => void = () => {}): Header {
  const links = VIEWS.map((v) => {
    const a = el('a', { href: v.href, 'data-id': v.id }, el('span', { class: 'reel-name' }, v.name), el('span', { class: 'reel-about' }, v.about))
    a.style.setProperty('--n', String(v.name.length))
    return a
  })
  const nav = el('nav', { id: 'views', 'aria-label': 'Views' }, ...links)
  const toggle = el('button', { type: 'button', class: 'reel-toggle', 'aria-expanded': 'false', 'aria-controls': 'views' }, 'Menu')
  const bar = byId('header')
  bar.classList.add('reel')
  bar.replaceChildren(el('a', { class: 'reel-mark', href: './#story' }, 'Core 2026'), toggle, nav)

  const rest = () => links.forEach((a) => a.style.setProperty('--g', a.dataset.id === current ? '0.72' : '0'))
  const swell = (x: number) => links.forEach((a) => {
    const box = a.getBoundingClientRect(), far = (x - box.left - box.width / 2) / (innerWidth * 0.085)
    a.style.setProperty('--g', Math.exp(-far * far).toFixed(3))
  })
  let timer = 0, shown: string | null = null
  const preview = (id: string | null, wait: number) => {
    clearTimeout(timer)
    timer = window.setTimeout(() => { if (id !== shown) onPreview((shown = id)) }, wait)
  }
  nav.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !bar.classList.contains('open')) swell(e.clientX) })
  nav.addEventListener('pointerleave', () => { rest(); preview(null, 260) })
  for (const a of links) {
    a.addEventListener('pointerenter', () => preview(a.dataset.id!, 140))
    a.addEventListener('focus', () => {
      if (!a.matches(':focus-visible')) return
      links.forEach((b) => b.style.setProperty('--g', b === a ? '1' : '0'))
      preview(a.dataset.id!, 140)
    })
    a.addEventListener('blur', () => { rest(); preview(null, 260) })
  }

  const setOpen = (open: boolean) => {
    bar.classList.toggle('open', open)
    toggle.setAttribute('aria-expanded', String(open))
    toggle.textContent = open ? 'Close' : 'Menu'
    document.documentElement.classList.toggle('menu-open', open)
    document.querySelector('main')?.toggleAttribute('inert', open)
  }
  toggle.addEventListener('click', () => setOpen(!bar.classList.contains('open')))
  nav.addEventListener('click', () => setOpen(false))
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('open')) { setOpen(false); toggle.focus() } })

  const header: Header = {
    setCurrent(id) {
      current = id
      for (const a of links) if (a.dataset.id === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current')
      rest()
    },
    setProgress(share) { bar.style.setProperty('--read', share.toFixed(4)) },
  }
  header.setCurrent(current)
  return header
}
