import { useRef, type ReactNode } from 'react'
import type { World } from '../world/world.ts'
import { Still } from './still.tsx'

/** Text for a view, on a solid sheet below the scene. The page scrolls normally, and tiles can be clicked. */
export function Panel({ title, lead, world, prefix, onPick, children }: { title: string; lead: string; world: World | null; prefix: string; onPick: (id: string) => void; children: ReactNode }) {
  const down = useRef([0, 0])
  return (
    <div className="panel">
      <div className="window" aria-hidden="true"
        onPointerDown={(e) => { down.current = [e.clientX, e.clientY] }}
        onClick={(e) => {
          if (Math.hypot(e.clientX - down.current[0], e.clientY - down.current[1]) > 8) return
          const hit = world?.groupAt((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, prefix)
          if (hit) onPick(hit.slice(prefix.length))
        }}>{world ? null : <Still name={{ 'event-': 'year', 'type-': 'atlas' }[prefix] ?? 'futures'} />}</div>
      <div className="sheet-3d">
        <h1>{title}</h1>
        <p className="lead">{lead}</p>
        {children}
      </div>
    </div>
  )
}

export const Source = ({ url, kind }: { url: string; kind?: string }) => <a href={url} rel="noreferrer">{new URL(url).hostname.replace(/^www\./, '')}{kind === 'secondary' ? ' (news)' : ''}</a>
