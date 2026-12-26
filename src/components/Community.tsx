import { useState } from 'react'
import { community, type Kind } from '../data'

const kinds: Kind[] = ['Leadership', 'Volunteering', 'Communities']
const FIRST_YEAR = 2022
const months = (s: string) => { const [y, m] = s.split('-').map(Number); return (y - FIRST_YEAR) * 12 + m - 1 }
const name = (s: string) => new Date(Number(s.slice(0, 4)), Number(s.slice(5)) - 1).toLocaleDateString('en-SG', { month: 'short', year: 'numeric' })

/** Each role as a bar on a shared time line, so overlaps and long commitments are easy to see. */
export default function Community() {
  const [kind, setKind] = useState<Kind | null>(null)
  const today = new Date()
  const end = (today.getFullYear() - FIRST_YEAR) * 12 + today.getMonth() + 1
  const at = (m: number) => `${(m / end) * 100}%`
  const years = Array.from({ length: Math.ceil(end / 12) }, (_, i) => FIRST_YEAR + i)

  return (
    <div className="roles">
      <div className="role-filter" role="group" aria-label="Show">
        {kinds.map((k) => (
          <button key={k} type="button" className={k.toLowerCase()} aria-pressed={kind === k} onClick={() => setKind(kind === k ? null : k)}><i aria-hidden="true" />{k}</button>
        ))}
      </div>
      <div className="years" aria-hidden="true"><div>{years.map((y) => <span key={y} style={{ left: at((y - FIRST_YEAR) * 12) }}>{y}</span>)}</div></div>
      <ul>
        {community.map((r) => (
          <li key={r.role + r.org} className={`${r.kind.toLowerCase()}${kind && kind !== r.kind ? ' faded' : ''}`}>
            <div>
              <b>{r.role}</b>
              <span>{r.org}. {name(r.spans[0][0])} to {r.spans.at(-1)![1] ? name(r.spans.at(-1)![1]!) : 'Present'}{r.extra ? `. ${r.extra}` : ''}</span>
            </div>
            <div className="track" aria-hidden="true">
              {years.map((y) => <s key={y} style={{ left: at((y - FIRST_YEAR) * 12) }} />)}
              {r.spans.map(([a, b]) => <i key={a} style={{ left: at(months(a)), width: at((b ? months(b) + 1 : end) - months(a)) }} />)}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
