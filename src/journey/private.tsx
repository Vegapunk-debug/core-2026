import type { Change, Personal } from '../store.ts'

export function Private({ me, change }: { me: Personal; change: (next: Change) => void }) {
  return (
    <section aria-labelledby="private-h">
      <h2 id="private-h">What the public cannot see</h2>
      <p>Add internship roles, companies, dates and results here. They are saved in this browser only and never appear on the public site.</p>
      <label className="stack wide"><strong>My private notes</strong><textarea rows={8} value={me.notes} onChange={(e) => change({ notes: e.target.value })} /></label>
    </section>
  )
}
