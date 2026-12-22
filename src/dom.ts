type Child = Node | string

/** Builds an element from text and nodes only, so data can never inject markup. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value)
  node.append(...children)
  return node
}

export function byId<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id)
  if (!node) throw new Error(`Missing element #${id}`)
  return node as T
}

export function sourceLink(url: string): HTMLAnchorElement {
  return el('a', { href: url, rel: 'noreferrer' }, new URL(url).hostname.replace(/^www\./, ''))
}
