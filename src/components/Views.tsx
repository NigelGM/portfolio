import { useId, useState, type KeyboardEvent, type ReactNode } from 'react'

export type View = { label: string; note?: string; content: ReactNode }

/** Tabs above a project's picture: a sketch to play with, and the real app where there is one to show. */
export default function Views({ views }: { views: View[] }) {
  const [at, setAt] = useState(0)
  const [opened, setOpened] = useState([0])
  const open = (i: number) => { setAt(i); setOpened((o) => (o.includes(i) ? o : [...o, i])) }
  const id = useId()
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const next = (at + (e.key === 'ArrowRight' ? 1 : -1) + views.length) % views.length
    open(next)
    e.currentTarget.querySelectorAll('button')[next].focus()
  }
  return (
    <div className="views">
      <div className="view-bar">
        {views.length > 1 ? (
          <div role="tablist" onKeyDown={keys}>
            {views.map((v, i) => <button key={v.label} type="button" role="tab" id={`${id}-t${i}`} aria-controls={`${id}-p${i}`} aria-selected={i === at} tabIndex={i === at ? 0 : -1} onClick={() => open(i)}>{v.label}</button>)}
          </div>
        ) : <b>{views[0].label}</b>}
        {views[at].note && <span>{views[at].note}</span>}
      </div>
      {/* Each view loads when first opened, then stays, so a half-played demo is still there on return */}
      {views.map((v, i) => <div key={v.label} id={`${id}-p${i}`} role={views.length > 1 ? 'tabpanel' : undefined} aria-labelledby={views.length > 1 ? `${id}-t${i}` : undefined} hidden={i !== at}>{opened.includes(i) && v.content}</div>)}
    </div>
  )
}
