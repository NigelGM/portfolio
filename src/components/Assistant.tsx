import { useEffect, useRef, useState, type FormEvent } from 'react'
import { places } from '../data'

type Mode = 'match' | 'ask'
type MatchResult = {
  is_role: boolean
  role: string
  verdict: string
  summary: string
  fits: { need: string; evidence: string; place: string }[]
  gaps: { need: string; note: string }[]
  draft: string
}
type Turn = { q: string; answer: string; places: string[]; draft: string }
export type Draft = { topic: string; message: string }

const questions = ['Has he worked with AI?', 'What security experience does he have?', 'What has he built that people use?']
const nameOf = (id: string) => places.find((p) => p.id === id)?.name ?? id

const problem = (status: number) =>
  status === 429 ? 'That’s a lot of questions in a short time. Please try again in about 10 minutes.'
  : status === 422 ? 'I can’t help with that one. Try asking about Nigel’s work or pasting a job description.'
  : 'I couldn’t answer just now. Please try again, or use the contact form.'

/** An AI assistant that works only from the facts on this site. See api/assistant.ts. */
export default function Assistant({ open, setOpen, onDraft }: { open: Mode | null; setOpen: (m: Mode | null) => void; onDraft: (d: Draft) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const output = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<Mode>('match')
  const [role, setRole] = useState('')
  const [question, setQuestion] = useState('')
  const [match, setMatch] = useState<MatchResult | null>(null)
  const [turns, setTurns] = useState<Turn[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const d = dialog.current!
    if (open && !d.open) {
      setMode(open)
      setError('')
      d.showModal()
      // Start in the text box, or at the heading on phones so the keyboard doesn't cover the choices
      const start = matchMedia('(hover: hover)').matches ? 'textarea, input' : 'h2'
      requestAnimationFrame(() => d.querySelector<HTMLElement>(start)?.focus())
    }
    if (!open && d.open) d.close()
  }, [open])
  useEffect(() => { output.current?.scrollIntoView({ block: 'nearest' }) }, [match, turns, error])

  const send = async (body: object) => {
    setBusy(true)
    setError('')
    try {
      const reply = await fetch('/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(58000) })
      if (reply.ok) return await reply.json()
      setError(problem(reply.status))
    } catch {
      setError(problem(0))
    } finally {
      setBusy(false)
    }
  }
  const checkRole = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    setMatch(null)
    const result = await send({ mode: 'match', text: role })
    if (result) setMatch(result)
  }
  const ask = async (q: string) => {
    if (busy || q.trim().length < 3) return
    const result = await send({ mode: 'ask', text: q, earlier: turns.slice(-3).map((t) => ({ q: t.q, a: t.answer })) })
    if (result) { setTurns((t) => [...t, { q, ...result }]); setQuestion('') }
  }

  const leave = () => dialog.current!.close()
  const link = (id: string) => <a key={id} href={`#${id}`} onClick={leave}>{nameOf(id)}</a>
  const write = (topic: string, message: string) => { leave(); onDraft({ topic, message }) }

  return (
    <dialog ref={dialog} className="assistant" aria-label="AI assistant" onClose={() => setOpen(null)} onClick={(e) => { if (e.target === dialog.current) leave() }}>
      <div className="assistant-head">
        <div role="tablist" aria-label="What to do">
          <button type="button" role="tab" aria-selected={mode === 'match'} onClick={() => { setMode('match'); setError('') }}>Match a Role</button>
          <button type="button" role="tab" aria-selected={mode === 'ask'} onClick={() => { setMode('ask'); setError('') }}>Ask a Question</button>
        </div>
        <button type="button" aria-label="Close" onClick={leave}>Close</button>
      </div>

      <div className="assistant-body">
        {mode === 'match' ? (
          <>
            <h2 tabIndex={-1}>Does Nigel Fit Your Role?</h2>
            <p className="dim">Paste a job description. You’ll see what fits, with links to the evidence, and what doesn’t.</p>
            <form onSubmit={checkRole}>
              <label className="vh" htmlFor="role-text">Job description</label>
              <textarea id="role-text" rows={match ? 3 : 7} value={role} onChange={(e) => setRole(e.target.value)} minLength={40} maxLength={8000} placeholder="Paste the job description here" required />
              <button className="btn" type="submit" disabled={busy}>{busy ? 'Checking' : match ? 'Check Again' : 'Check the Fit'}</button>
            </form>
            {match && (
              <div className="match">
                {match.is_role && <p className="verdict"><b>{match.verdict}</b><span>{match.role}</span></p>}
                <p className="summary">{match.summary}</p>
                {match.is_role && match.fits.length > 0 && <><h3>Where He Fits</h3><ul className="fits">{match.fits.map((f) => <li key={f.need}><b>{f.need}</b><span>{f.evidence} {link(f.place)}</span></li>)}</ul></>}
                {match.is_role && match.gaps.length > 0 && <><h3>Gaps to Know About</h3><ul className="gaps">{match.gaps.map((g) => <li key={g.need}><b>{g.need}</b><span>{g.note}</span></li>)}</ul></>}
                {match.is_role && <p><button className="btn" type="button" onClick={() => write('Job Opportunity', match.draft)}>Draft a Message to Nigel</button></p>}
              </div>
            )}
          </>
        ) : (
          <>
            <h2 tabIndex={-1}>Ask About Nigel</h2>
            <p className="dim">Answers come only from what’s on this site.</p>
            {turns.map((t, i) => (
              <div className="turn" key={i}>
                <p className="q">{t.q}</p>
                <p>{t.answer}</p>
                <p className="turn-links">{t.places.map(link)}<button type="button" onClick={() => write('Enquiries', t.draft)}>Draft a Message to Nigel</button></p>
              </div>
            ))}
            {!turns.length && <div className="starters">{questions.map((q) => <button key={q} type="button" disabled={busy} onClick={() => { setQuestion(q); void ask(q) }}>{q}</button>)}</div>}
            <form className="ask" onSubmit={(e) => { e.preventDefault(); void ask(question) }}>
              <label className="vh" htmlFor="ask-text">Your question</label>
              <input id="ask-text" value={question} onChange={(e) => setQuestion(e.target.value)} minLength={3} maxLength={500} placeholder={turns.length ? 'Ask a follow-up' : 'Or type your own question'} autoComplete="off" required />
              <button className="btn" type="submit" disabled={busy}>{busy ? 'Thinking' : 'Ask'}</button>
            </form>
          </>
        )}
        <div ref={output} role="status">
          {busy && <p className="working">{mode === 'match' ? 'Reading the role and checking it against Nigel’s work. This can take up to 30 seconds.' : 'Looking through Nigel’s work.'}</p>}
          {error && <p className="status failed">{error}</p>}
        </div>
      </div>
      <p className="assistant-note">AI can make mistakes, so check the links. Your text is sent to Anthropic’s Claude and may be kept for about 30 days. Please don’t paste confidential details.</p>
    </dialog>
  )
}
