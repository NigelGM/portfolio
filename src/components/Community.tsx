import { useState } from 'react'
import { community, type Kind } from '../data'

const kinds: Kind[] = ['Leadership', 'Volunteering', 'Communities']
const top = community.filter((r) => r.top)
const year = (s: string) => Number(s.slice(0, 4))
const month = (s: string) => Number(s.slice(5)) - 1
// Written out, because browsers disagree on short names such as Sep and Sept.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const name = (s: string) => `${MONTHS[month(s)]} ${year(s)}`

/** Each role as a bar on a shared time line, so overlaps and long commitments are easy to see. */
export default function Community() {
  const [view, setView] = useState<'Top' | 'All' | Kind>('Top')
  const shown = view === 'Top' ? top : view === 'All' ? community : community.filter((r) => r.kind === view)

  // The time line starts in the year of the earliest role on show, and ends this month.
  const first = Math.min(...shown.map((r) => year(r.spans[0][0])))
  const months = (s: string) => (year(s) - first) * 12 + month(s)
  const today = new Date()
  const end = (today.getFullYear() - first) * 12 + today.getMonth() + 1
  const at = (m: number) => `${(m / end) * 100}%`
  const years = Array.from({ length: Math.ceil(end / 12) }, (_, i) => first + i)

  return (
    <div className="roles">
      <div className="role-filter" role="group" aria-label="Show">
        {kinds.map((k) => (
          <button key={k} type="button" className={k.toLowerCase()} aria-pressed={view === k} onClick={() => setView(view === k ? 'Top' : k)}><i aria-hidden="true" />{k}</button>
        ))}
      </div>
      <div className="years" aria-hidden="true"><div>{years.map((y) => <span key={y} style={{ left: at((y - first) * 12) }}>{y}</span>)}</div></div>
      <ul id="role-list">
        {shown.map((r) => (
          <li key={r.role + r.org} className={r.kind.toLowerCase()}>
            <div>
              <b>{r.role}</b>
              <span>{r.org}. {name(r.spans[0][0])} to {r.spans.at(-1)![1] ? name(r.spans.at(-1)![1]!) : 'Present'}{r.extra ? `. ${r.extra}` : ''}</span>
            </div>
            <div className="track" aria-hidden="true">
              {years.map((y) => <s key={y} style={{ left: at((y - first) * 12) }} />)}
              {r.spans.map(([a, b]) => <i key={a} style={{ left: at(months(a)), width: at((b ? months(b) + 1 : end) - months(a)) }} />)}
            </div>
          </li>
        ))}
      </ul>
      <button className="btn plain more" type="button" aria-controls="role-list" aria-expanded={view === 'All'} onClick={() => setView(view === 'All' ? 'Top' : 'All')}>
        {view === 'All' ? `Show Top ${top.length}` : `Show All ${community.length} Roles`}
      </button>
    </div>
  )
}
