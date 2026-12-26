import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { groupSize, quests } from '../data'
import type { Phase } from './IslandScene'

const IslandScene = lazy(() => import('./IslandScene'))

const hasWebGL = () => {
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
}

/** If the 3D scene fails for any reason, the still picture stays and the quests keep working. */
class Safe extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? null : this.props.children }
}

export default function RallyDemo() {
  const [selected, setSelected] = useState(0)
  const [phase, setPhase] = useState<Phase>('browse')
  const [keep, setKeep] = useState<string[]>([])
  const [ready, setReady] = useState(false)
  const [webgl, setWebgl] = useState(hasWebGL)
  const [active, setActive] = useState(true)
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const stage = useRef<HTMLDivElement>(null)
  const tags = useRef<(HTMLButtonElement | null)[]>([])

  // Stop drawing when the island is off screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting))
    if (stage.current) io.observe(stage.current)
    return () => io.disconnect()
  }, [])

  const pick = (i: number) => { setSelected(i); setPhase('browse'); setKeep([]) }
  const join = () => setPhase(ready && webgl ? 'walking' : 'met')
  const quest = quests[selected]
  const joined = phase !== 'browse'
  const going = quest.people.length + (joined ? 1 : 0)

  return (
    <div className="demo-rally">
      <div className={`stage${ready ? ' ready' : ''}`} ref={stage}>
        <img src="island.webp" alt="A small island in a blue sea, with a picnic, a board game table and a hawker stall where little groups of people are meeting" width="1100" height="900" />
        {webgl && (
          <Safe onFail={() => { setWebgl(false); setReady(false) }}>
            <Suspense fallback={null}>
              <IslandScene {...{ selected, phase, keep, still, active, tags }} onSelect={pick} onArrive={() => setPhase('met')} onReady={() => setReady(true)} />
            </Suspense>
          </Safe>
        )}
        {quests.map((q, i) => (
          <button key={q.tag} ref={(el) => { tags.current[i] = el }} className="tag" type="button" aria-pressed={i === selected} onClick={() => pick(i)}>{q.tag}</button>
        ))}
      </div>

      <div className="quest">
        <div className="quest-main" aria-live="polite">
          {phase === 'met' ? (
            <>
              <h3>You’re all here. Who would you happily see again?</h3>
              <div className="people">
                {quest.people.map((name) => (
                  <button key={name} type="button" aria-pressed={keep.includes(name)}
                    onClick={() => setKeep((k) => (k.includes(name) ? k.filter((x) => x !== name) : [...k, name]))}>{name}</button>
                ))}
              </div>
            </>
          ) : (
            <>
              <h3>{quest.title}</h3>
              <p>{quest.when}. {quest.where}. {quest.cost}.</p>
            </>
          )}
        </div>
        <div className="quest-side">
          <p className="seats">
            <span aria-hidden="true">{Array.from({ length: groupSize }, (_, i) => <i key={i} className={i < quest.people.length ? 'on' : i < going ? 'you' : ''} />)}</span>
            {going} of {groupSize} going
          </p>
          {phase === 'met'
            ? <button className="btn" type="button" onClick={() => pick((selected + 1) % quests.length)}>{keep.length ? 'Plan round two' : 'Find another quest'}</button>
            : <button className="btn" type="button" disabled={joined} onClick={join}>{joined ? 'On your way' : 'Join this quest'}</button>}
        </div>
      </div>
    </div>
  )
}
