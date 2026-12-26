import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Shoot } from '../data'
import Rich from './Rich'

/** A stem that grows upwards, oldest at the root and newest at the tip. Text is always visible; only the stem animates. */
export default function Stem({ shoots, root, next }: { shoots: Shoot[]; root: string; next?: ReactNode }) {
  const ref = useRef<HTMLOListElement>(null)
  const [grown, setGrown] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setGrown(true); io.disconnect() } }, { rootMargin: '0px 0px -30% 0px' })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  return (
    <ol className={`stem${grown ? ' grown' : ''}`} ref={ref}>
      {next && <li className="shoot future"><span className="branch" aria-hidden="true" /><div className="card">{next}</div></li>}
      {shoots.map((s, i) => (
        <li key={s.id} id={s.id} className={`shoot${s.now ? ' now' : ''}`} style={{ '--i': shoots.length - 1 - i } as React.CSSProperties}>
          <span className="branch" aria-hidden="true" />
          <p className="when">{s.dates}</p>
          <div className="card">
            <h3>{s.title}</h3>
            <p className="role">{s.sub}</p>
            {s.leaves && <ul className="leaves">{s.leaves.map((l) => <li key={l.name}><b>{l.name}</b>{l.why && <span>{l.why}</span>}</li>)}</ul>}
            {s.points && <ul className="points">{s.points.map((p) => <li key={p}><Rich>{p}</Rich></li>)}</ul>}
            {s.note && <p className="note-line">{s.note}</p>}
          </div>
        </li>
      ))}
      <li className="root"><span>{root}</span></li>
    </ol>
  )
}
