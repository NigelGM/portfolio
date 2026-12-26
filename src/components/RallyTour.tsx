import { useEffect, useRef, useState, type CSSProperties } from 'react'

type Frame = {
  src: string
  ms: number // how long it stays on screen
  enter?: 'slide' | 'fade' // slide for a new screen, fade for a change on the same one
  pan?: number // scroll a tall screen this far down, from 0 to 1
  tap?: [number, number] // where a finger taps before moving on, in % of the screen
}
type Step = { title: string; text: string; alt: string; still: number; frames: Frame[] }

// Real Rally screens, taken from a private copy of the app filled with sample people and quests.
const steps: Step[] = [
  {
    title: 'Find a Quest', text: 'Suggestions picked from the interests you choose.', still: 1,
    alt: 'Rally’s browse screen, listing small group plans such as a hawker supper crawl and a sunset picnic',
    frames: [
      { src: 'welcome', ms: 2000, enter: 'slide', tap: [50, 80] },
      { src: 'discover', ms: 4400, enter: 'slide', pan: 0.7, tap: [35, 50] },
    ],
  },
  {
    title: 'See Everything First', text: 'Place, time, cost and who’s going, before you commit.', still: 0,
    alt: 'A sunset picnic at East Coast Park, with its time, cost and the three people already going',
    frames: [{ src: 'detail', ms: 4400, enter: 'slide', pan: 1, tap: [50, 95] }],
  },
  {
    title: 'Join with Care', text: 'A short safety reminder, then your spot is saved.', still: 0,
    alt: 'A reminder to meet in public and tell someone you trust, with a button to save your spot',
    frames: [
      { src: 'ask', ms: 2800, enter: 'fade', tap: [50, 61] },
      { src: 'joined', ms: 2600, enter: 'fade' },
    ],
  },
  {
    title: 'Meet the Group', text: 'Chat to plan. Messages disappear after 24 hours.', still: 2,
    alt: 'The group chat, where three people say hello and share what food they will bring',
    frames: [
      { src: 'chat-1', ms: 1800, enter: 'slide' },
      { src: 'chat-2', ms: 1400, enter: 'fade' },
      { src: 'chat-3', ms: 2600, enter: 'fade' },
    ],
  },
  {
    title: 'Host in One Line', text: 'Type your plan, and Quick Fill completes the form.', still: 4,
    alt: 'One typed sentence about a picnic, turned into a filled-in form with the title, place, date and time',
    frames: [
      { src: 'host-1', ms: 1000, enter: 'slide' },
      { src: 'host-2', ms: 550 },
      { src: 'host-3', ms: 550 },
      { src: 'host-4', ms: 1500, tap: [81, 35.7] },
      { src: 'host-5', ms: 1900, enter: 'fade' },
      { src: 'host-6', ms: 2600, enter: 'fade' },
    ],
  },
  {
    title: 'Stay Safe', text: 'Vibe-Shielding and The 24-Hour Vault, explained in the app.', still: 0,
    alt: 'Rally’s safety page, explaining Vibe-Shielding and The 24-Hour Vault',
    frames: [{ src: 'safety', ms: 5000, enter: 'slide' }],
  },
]
const all = steps.flatMap((s, step) => s.frames.map((f, frame) => ({ ...f, step, frame })))
const firstOf = (step: number) => all.findIndex((f) => f.step === step)

export default function RallyTour() {
  const [calm] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [at, setAt] = useState(calm ? firstOf(0) + steps[0].still : 0)
  const [before, setBefore] = useState(-1) // the last frame stays underneath while the next one arrives
  const [playing, setPlaying] = useState(!calm)
  const [seen, setSeen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const now = all[at]

  // Play only while the phone is on screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 })
    if (root.current) io.observe(root.current)
    return () => io.disconnect()
  }, [])

  const show = (i: number) => { setBefore(at); setAt(i) }
  const running = playing && seen
  useEffect(() => {
    if (!running) return
    const t = setTimeout(() => show((at + 1) % all.length), all[at].ms)
    return () => clearTimeout(t)
  })

  const total = (s: Step) => s.frames.reduce((n, f) => n + f.ms, 0)
  return (
    <div className={`tour${running ? '' : ' held'}`} ref={root}>
      <div className="device">
        {all.map((f, i) => (
          <div key={f.src} className={`frame-shot ${i === at ? `on ${f.enter ?? ''}` : i === before ? 'under' : ''}${f.pan ? ' pan' : ''}`} style={{ '--ms': `${f.ms}ms`, '--to': f.pan ?? 0 } as CSSProperties} aria-hidden={i !== at}>
            <img src={`./rally/${f.src}.webp`} width="585" height={f.pan ? undefined : 1266} loading="lazy" alt={i === at ? steps[f.step].alt : ''} />
            {f.tap && i === at && <i className="tap" style={{ left: `${f.tap[0]}%`, top: `${f.tap[1]}%` }} />}
          </div>
        ))}
      </div>
      <div className="tour-side">
        <ol>
          {steps.map((s, i) => (
            <li key={s.title}>
              <button type="button" aria-current={i === now.step ? 'step' : undefined} onClick={() => show(firstOf(i) + (calm ? s.still : 0))}>
                <b>{s.title}</b>
                <span>{s.text}</span>
                {i === now.step && !calm && <i key={at} style={{ '--ms': `${total(s)}ms`, '--done': `${-s.frames.slice(0, now.frame).reduce((n, f) => n + f.ms, 0)}ms` } as CSSProperties} />}
              </button>
            </li>
          ))}
        </ol>
        <button className="play" type="button" onClick={() => setPlaying(!playing)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={playing ? 'M7 5h4v14H7zM13 5h4v14h-4z' : 'M7 4.500v15l12-7.500z'} /></svg>
          {playing ? 'Pause' : 'Play the Tour'}
        </button>
      </div>
    </div>
  )
}
