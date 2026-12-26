import { useEffect, useRef, useState } from 'react'

// 75 checks across eight areas. The ones listed under "fix" are a made-up sample result.
const areas = [
  { name: 'Storage', checks: 10, fix: [3, 7] },
  { name: 'Encryption', checks: 9, fix: [] },
  { name: 'Sign-in', checks: 9, fix: [5] },
  { name: 'Network', checks: 10, fix: [2] },
  { name: 'Platform', checks: 9, fix: [] },
  { name: 'Code', checks: 10, fix: [8] },
  { name: 'Tampering', checks: 9, fix: [] },
  { name: 'Privacy', checks: 9, fix: [] },
]
const cells = areas.flatMap((a, area) => Array.from({ length: a.checks }, (_, i) => ({ area, fix: (a.fix as number[]).includes(i) })))
const starts = areas.map((_, i) => areas.slice(0, i).reduce((n, a) => n + a.checks, 0))
const TOTAL = cells.length

export default function SecurifyDemo() {
  const [done, setDone] = useState(0)
  const [running, setRunning] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearInterval(timer.current), [])

  const scan = () => {
    clearInterval(timer.current)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setDone(TOTAL)
    setDone(0)
    setRunning(true)
    let n = 0
    timer.current = window.setInterval(() => {
      n += 1
      setDone(n)
      if (n >= TOTAL) { clearInterval(timer.current); setRunning(false) }
    }, 55)
  }
  const found = cells.slice(0, done).filter((c) => c.fix).length
  const finished = done === TOTAL

  return (
    <div className="screen scan">
      <div className="handset" aria-hidden="true">
        {cells.map((c, i) => <i key={i} className={i < done ? (c.fix ? 'bad' : 'good') : i === done && running ? 'at' : ''} />)}
      </div>
      <div className="report">
        <ul>
          {areas.map((a, i) => {
            const n = Math.max(0, Math.min(a.checks, done - starts[i]))
            const bad = cells.slice(starts[i], starts[i] + n).filter((c) => c.fix).length
            return (
              <li key={a.name}>
                <span>{a.name}</span>
                <span className="bar"><i style={{ width: `${(n / a.checks) * 100}%` }} /></span>
                <span className={bad ? 'bad' : 'dim'}>{bad ? `${bad} to fix` : n === a.checks ? 'Clear' : ''}</span>
              </li>
            )
          })}
        </ul>
        <div className="scan-foot">
          <p><b>{done}</b> of {TOTAL} checks</p>
          <button className="btn" type="button" onClick={scan} disabled={running}>{running ? 'Scanning' : finished ? 'Scan again' : 'Scan a sample app'}</button>
        </div>
        <p className="vh" role="status">{finished ? `Scan finished. ${found} things to fix.` : ''}</p>
      </div>
    </div>
  )
}
