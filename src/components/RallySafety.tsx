import { useState } from 'react'

const stages = [
  { when: 'Just Sent', look: 'seen', status: 'The group can see it, so everyone can plan.' },
  { when: 'After 24 Hours', look: 'hidden', status: 'Hidden from the chat. Kept only for safety reviews.' },
  { when: 'After About 30 Days', look: 'gone', status: 'Deleted.' },
]

/** Rally's two safety ideas. The second one can be stepped through in time. */
export default function RallySafety() {
  const [at, setAt] = useState(0)
  const stage = stages[at]
  return (
    <div className="screen safety">
      <div>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l8 3v6c0 5-3.400 8.400-8 10-4.600-1.600-8-5-8-10v-6z" /><path d="M8.500 12l2.500 2.500 4.500-5" /></svg>
        <h4>Vibe-Shielding</h4>
        <p>Safety is Rally’s foundation, not a feature.</p>
        <ul className="points">
          <li>Report or block anyone from a quest page.</li>
          <li>They aren’t told who reported them.</li>
          <li>Rally collects only what it needs to keep people safe and accountable.</li>
        </ul>
      </div>
      <div>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.500" /><path d="M12 6.500V12l3.500 2" /></svg>
        <h4>The 24-Hour Vault</h4>
        <p>Your digital footprint is temporary. Your real-world memories are permanent.</p>
        <div className="stages" role="group" aria-label="Time since the message was sent">
          {stages.map((s, i) => <button key={s.when} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{s.when}</button>)}
        </div>
        <div className={`bubble ${stage.look}`}>
          <b>Mei</b>
          {stage.look === 'gone' ? <span>Nothing left to see</span> : <span aria-hidden={stage.look === 'hidden'}>I’ll be by the big tree at 5.30!</span>}
        </div>
        <p role="status">{stage.status}</p>
      </div>
    </div>
  )
}
