import { useEffect, useRef, useState, type FormEvent } from 'react'
import { github, linkedin, lookingFor, resume } from '../data'
import type { Draft } from './Assistant'

const topics = ['Job Opportunity', 'Project', 'Enquiries']

type State = 'ready' | 'sending' | 'sent' | 'failed'

/**
 * Messages go to api/contact.ts, which holds the email key and my address on the server.
 * Neither reaches the browser. If delivery fails, the message stays in the box and LinkedIn is offered instead.
 */
export default function Contact({ draft }: { draft: Draft | null }) {
  const [topic, setTopic] = useState(topics[0])
  const [name, setName] = useState('')
  const [from, setFrom] = useState('')
  const [message, setMessage] = useState('')
  const [trap, setTrap] = useState('')
  const [state, setState] = useState<State>('ready')
  const [note, setNote] = useState('')
  const [drafted, setDrafted] = useState(false)
  const box = useRef<HTMLTextAreaElement>(null)

  // A message drafted by the AI assistant. Anything already typed is kept above it.
  useEffect(() => {
    if (!draft) return
    setTopic(draft.topic)
    setMessage((m) => (m.trim() ? `${m.trim()}\n\n${draft.message}` : draft.message))
    setDrafted(true)
    setState('ready')
    document.getElementById('contact')?.scrollIntoView()
    box.current?.focus({ preventScroll: true })
  }, [draft])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (state === 'sending') return
    setState('sending')
    let busy = false
    try {
      const reply = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, name: name.trim(), email: from.trim(), message: message.trim(), reference: trap }),
        signal: AbortSignal.timeout(15000),
      })
      busy = reply.status === 429
      if (!reply.ok) throw new Error('not delivered')
      setState('sent')
      setNote(`Thanks, ${name.trim()}. Your message is on its way, and I’ll get back to you soon.`)
      setMessage('')
      setDrafted(false)
    } catch {
      setState('failed')
      setNote(busy
        ? 'You’ve sent a few messages already. Your message is still here, so please try again in about 10 minutes.'
        : 'That didn’t go through. Your message is still here, so please try again or message me on LinkedIn.')
    }
  }

  return (
    <div className="contact">
      <form onSubmit={submit}>
        <fieldset>
          <legend>What is it about?</legend>
          {topics.map((t) => (
            <label key={t}><input type="radio" name="topic" value={t} checked={topic === t} onChange={() => setTopic(t)} /><span>{t}</span></label>
          ))}
        </fieldset>
        <div className="pair">
          <label className="row" htmlFor="contact-name">Your Name<input id="contact-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={100} required /></label>
          <label className="row" htmlFor="contact-email">Your Email<input id="contact-email" type="email" value={from} onChange={(e) => setFrom(e.target.value)} autoComplete="email" maxLength={200} required /></label>
        </div>
        <label className="row" htmlFor="contact-message">Message<textarea ref={box} id="contact-message" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={5000} required /></label>
        {drafted && <p className="drafted">The AI assistant drafted this. Please check and edit it before you send it.</p>}
        {/* Hidden from people. Only bots fill it in. The name is one that form fillers don't look for. */}
        <input className="trap" type="text" name="reference" value={trap} onChange={(e) => setTrap(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" />
        {state === 'failed' && <p className="status failed" role="alert">{note}</p>}
        <div className="send">
          <button className="btn" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : state === 'failed' ? 'Try Again' : 'Send Message'}</button>
          {state === 'failed' && <a className="btn plain" href={linkedin}>Message Me on LinkedIn</a>}
        </div>
        <p className={`status${state === 'sent' ? ' sent' : ''}`} role="status">
          {state === 'sent' ? note : state === 'failed' ? '' : 'This sends me a message directly. Please don’t include confidential information.'}
        </p>
      </form>
      <dl className="direct">
        <div><dt>LinkedIn</dt><dd><a href={linkedin}>linkedin.com/in/nigelmorais</a></dd></div>
        <div><dt>GitHub</dt><dd><a href={github}>github.com/NigelGM</a></dd></div>
        <div><dt>Résumé</dt><dd><a href={resume} download>Download PDF</a></dd></div>
        <div><dt>Location</dt><dd>Singapore</dd></div>
        <div><dt>Open To</dt><dd>{lookingFor}</dd></div>
      </dl>
    </div>
  )
}
