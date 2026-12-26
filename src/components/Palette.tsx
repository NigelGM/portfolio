import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { github, linkedin, projects, rallyUrl, resume, sections, work, education } from '../data'

type Command = { label: string; hint: string; run: () => void }
const go = (id: string) => () => { document.getElementById(id)?.scrollIntoView() }
const visit = (url: string) => () => { window.open(url, '_blank', 'noopener') }

/** A command line for the whole site. Opens with Ctrl K or the round button. */
export default function Palette({ open, setOpen, toggleTheme, openAssistant }: { open: boolean; setOpen: (v: boolean) => void; toggleTheme: () => void; openAssistant?: (m: 'match' | 'ask') => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [at, setAt] = useState(0)

  const commands: Command[] = [
    ...(openAssistant ? [
      { label: 'Match Nigel to a Role', hint: 'AI', run: () => openAssistant('match') },
      { label: 'Ask the AI Assistant', hint: 'AI', run: () => openAssistant('ask') },
    ] : []),
    ...sections.map((s) => ({ label: s.label, hint: 'Section', run: go(s.id) })),
    ...Object.values(projects).map((p) => ({ label: p.name, hint: 'Project', run: go(p.id) })),
    ...work.map((w) => ({ label: w.title, hint: 'Work', run: go(w.id) })),
    ...education.map((e) => ({ label: e.title, hint: 'Education', run: go(e.id) })),
    { label: 'Visit Rally', hint: 'Link', run: visit(rallyUrl) },
    { label: 'Résumé (PDF)', hint: 'Link', run: visit(resume) },
    { label: 'GitHub', hint: 'Link', run: visit(github) },
    { label: 'LinkedIn', hint: 'Link', run: visit(linkedin) },
    { label: 'Switch Light or Dark', hint: 'Action', run: toggleTheme },
  ]
  const q = query.trim().toLowerCase()
  const found = commands.filter((c) => `${c.label} ${c.hint}`.toLowerCase().includes(q))

  useEffect(() => {
    const d = dialog.current!
    if (open && !d.open) { setQuery(''); setAt(0); d.showModal() }
    if (!open && d.open) d.close()
  }, [open])
  useEffect(() => { dialog.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', behavior: 'instant' }) }, [at])

  const choose = (c?: Command) => { if (!c) return; dialog.current!.close(); c.run() }
  const keys = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setAt((i) => (found.length ? (i + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % found.length : 0))
    } else if (e.key === 'Enter') { e.preventDefault(); choose(found[at]) }
  }

  return (
    <dialog ref={dialog} className="palette" aria-label="Go to anything" onClose={() => setOpen(false)} onClick={(e) => { if (e.target === dialog.current) dialog.current.close() }}>
      <div onKeyDown={keys}>
        <label htmlFor="palette-input">&gt;<span className="vh">Go to</span></label>
        <input id="palette-input" autoFocus value={query} onChange={(e) => { setQuery(e.target.value); setAt(0) }} placeholder="Go to a section, project or link" autoComplete="off" spellCheck={false}
          role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant={found[at] ? `cmd-${at}` : undefined} />
        <button type="button" onClick={() => dialog.current!.close()}>Close</button>
      </div>
      <ul id="palette-list" role="listbox" aria-label="Results">
        {found.map((c, i) => (
          <li key={c.label + c.hint} id={`cmd-${i}`} role="option" aria-selected={i === at} onPointerMove={() => setAt(i)} onClick={() => choose(c)}><span>{c.label}</span><span className="dim">{c.hint}</span></li>
        ))}
        {!found.length && <li className="none">Nothing matches “{query}”.</li>}
      </ul>
    </dialog>
  )
}
