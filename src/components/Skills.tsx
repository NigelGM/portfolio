import { useState } from 'react'
import { skillGroups, skillNote, type Skill } from '../data'
import { icons } from '../icons'

/** Logos only. The name and how it was used appear on hover, focus or tap. */
export default function Skills() {
  const [shown, setShown] = useState<Skill>(skillGroups[0].skills[0])
  return (
    <>
      <div className="icon-groups">
        {skillGroups.map((g) => (
          <div key={g.name}>
            <h3>{g.name}</h3>
            <ul>
              {g.skills.map((s) => {
                const { size, d } = icons[s.icon]
                return (
                  <li key={s.icon}>
                    <button type="button" className={s.icon} aria-label={`${s.name}. ${skillNote(s)}`} aria-pressed={shown === s} onPointerEnter={() => setShown(s)} onFocus={() => setShown(s)} onClick={() => setShown(s)}>
                      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true"><path d={d} /></svg>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
      <p className="readout" aria-hidden="true"><b>{shown.name}</b><span>{skillNote(shown)}</span></p>
    </>
  )
}
