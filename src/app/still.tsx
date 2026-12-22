const files = import.meta.glob<string>('../stills/*.jpg', { eager: true, import: 'default', query: '?url' })

/** A picture of a 3D scene, for devices that cannot draw it. */
export function Still({ name }: { name: string }) {
  const src = files[`../stills/${name}.jpg`]
  return src ? <img className="still" src={src} alt="" loading="lazy" decoding="async" /> : null
}
