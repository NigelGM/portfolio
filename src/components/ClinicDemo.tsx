import { useState, type FormEvent } from 'react'

type Patient = { no: number; name: string; symptom: string }

// The real app uses AI for this. The sketch gets by with keywords.
const fields: [RegExp, string][] = [
  [/chest|heart|palpitation/, 'Cardiology'],
  [/skin|rash|itch|acne/, 'Dermatology'],
  [/tooth|teeth|gum/, 'Dental'],
  [/eye|vision|sight/, 'Eye'],
  [/ear|throat|nose|sinus/, 'Ear, Nose and Throat'],
  [/ankle|knee|back|wrist|bone|shoulder|sprain/, 'Orthopaedics'],
  [/stomach|nausea|vomit|tummy/, 'Digestive'],
  [/headache|migraine|dizz|numb/, 'Neurology'],
  [/cough|breath|asthma|wheez/, 'Respiratory'],
]
const fieldFor = (symptom: string) => fields.find(([re]) => re.test(symptom.toLowerCase()))?.[1] ?? 'General Medicine'

const start: Patient[] = [
  { no: 1, name: 'Tan', symptom: 'chest pain' },
  { no: 2, name: 'Nadia', symptom: 'itchy rash' },
  { no: 3, name: 'Raj', symptom: 'sprained ankle' },
]
const extras = ['Lim, sore throat', 'Aisha, migraine', 'Ben, dry cough']

export default function ClinicDemo() {
  const [state, setState] = useState({ list: start, next: 4, reply: 'Try: add Lim, sore throat' })
  const [history, setHistory] = useState<Patient[][]>([])
  const [value, setValue] = useState('')

  const say = (reply: string) => setState((s) => ({ ...s, reply }))
  const change = (list: Patient[], reply: string, next = state.next) => {
    setHistory((h) => [...h, state.list].slice(-20))
    setState({ list, next, reply })
  }
  const run = (raw: string) => {
    const [, verb = '', rest = ''] = raw.trim().match(/^(\S+)\s*(.*)$/) ?? []
    if (verb === 'add') {
      const [name, ...symptom] = rest.split(',').map((s) => s.trim())
      const what = symptom.join(', ')
      if (!name || !what) return say('Write it as: add Lim, sore throat')
      if (state.list.length >= 6) return say('The list is full. Mark someone done first.')
      return change([...state.list, { no: state.next, name: name.slice(0, 18), symptom: what.slice(0, 30) }], `Added ${name.slice(0, 18)} to ${fieldFor(what)}`, state.next + 1)
    }
    if (verb === 'done') {
      const p = state.list.find((x) => x.no === Number(rest))
      return p ? change(state.list.filter((x) => x !== p), `${p.name} is done`) : say('Which number? For example: done 1')
    }
    if (verb === 'undo') {
      const last = history.at(-1)
      if (!last) return say('Nothing to undo')
      setHistory((h) => h.slice(0, -1))
      return setState((s) => ({ ...s, list: last, reply: 'Undone' }))
    }
    say(verb === 'help' ? 'add name, symptom / done number / undo' : `Unknown command “${verb}”. Try help`)
  }
  const submit = (e: FormEvent) => { e.preventDefault(); if (value.trim()) run(value); setValue('') }
  const extra = extras.find((x) => !state.list.some((p) => x.startsWith(p.name))) ?? extras[0]

  return (
    <div className="screen clinic">
      <table>
        <thead><tr><th>No.</th><th>Patient</th><th>Field</th><th><span className="vh">Action</span></th></tr></thead>
        <tbody>
          {state.list.map((p) => (
            <tr key={p.no}>
              <td>{p.no}</td>
              <td><b>{p.name}</b> {p.symptom[0].toUpperCase() + p.symptom.slice(1)}</td>
              <td><span className="field">{fieldFor(p.symptom)}</span></td>
              <td><button type="button" onClick={() => run(`done ${p.no}`)} aria-label={`Mark ${p.name} done`}>Done</button></td>
            </tr>
          ))}
          {!state.list.length && <tr><td colSpan={4}>Nobody is waiting.</td></tr>}
        </tbody>
      </table>
      <div className="console">
        <p role="status">{state.reply}</p>
        <form onSubmit={submit}>
          <label htmlFor="clinic-command">&gt;<span className="vh">Clinic command</span></label>
          <input id="clinic-command" value={value} onChange={(e) => setValue(e.target.value)} placeholder="done 2" autoComplete="off" autoCapitalize="none" spellCheck={false} />
          <button type="submit">Run</button>
        </form>
        <div className="quick">
          <button type="button" onClick={() => run(`add ${extra}`)}>add {extra}</button>
          <button type="button" onClick={() => run('undo')}>undo</button>
        </div>
      </div>
    </div>
  )
}
