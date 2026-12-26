import { useEffect, useState } from 'react'
import { education, projects, sections, work, type Project } from './data'
import Assistant, { type Draft } from './components/Assistant'
import ClinicDemo from './components/ClinicDemo'
import Community from './components/Community'
import Contact from './components/Contact'
import Identity from './components/Identity'
import Palette from './components/Palette'
import RallyDemo from './components/RallyDemo'
import RallySafety from './components/RallySafety'
import RallyTour from './components/RallyTour'
import Rich from './components/Rich'
import SecurifyDemo from './components/SecurifyDemo'
import Skills from './components/Skills'
import Stem from './components/Stem'
import Views, { type View } from './components/Views'

/** Which section is being read, for the navigation and the ruler. */
function useCurrentSection() {
  const [current, setCurrent] = useState('top')
  useEffect(() => {
    const update = () => {
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4
      const passed = sections.slice(1).filter((s) => (document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.4)
      setCurrent(atEnd ? 'contact' : (passed.at(-1)?.id ?? 'top'))
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => { removeEventListener('scroll', update); removeEventListener('resize', update) }
  }, [])
  return current
}

function toggleTheme() {
  const root = document.documentElement
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  root.dataset.theme = theme
  try { localStorage.setItem('theme', theme) } catch { /* private browsing */ }
}

function ProjectSheet({ project, views }: { project: Project; views: View[] }) {
  return (
    <article id={project.id} className="project">
      <div className="about">
        <h3>{project.name}</h3>
        <p className="meta">{project.meta}</p>
        <p className="intro">{project.intro}</p>
        <ul className="points">{project.points.map((p) => <li key={p}><Rich>{p}</Rich></li>)}</ul>
        {project.links && <p className="links">{project.links.map((l, i) => <a key={l.url} className={i ? '' : 'btn'} href={l.url}>{l.label}</a>)}</p>}
      </div>
      <Views views={views} />
    </article>
  )
}

/** My main product gets a full-width band, a large headline and a bigger phone. */
function RallyFeature() {
  const { id, name, meta, tagline, intro, why, points, links } = projects.rally
  return (
    <article id={id} className="feature">
      <div className="frame">
        <div className="feature-head">
          <div>
            <h3>{name}</h3>
            <p className="meta">{meta}</p>
            <p className="tagline">{tagline}</p>
          </div>
          <div>
            <p className="intro">{intro}</p>
            <p className="links">{links!.map((l) => <a key={l.url} className="btn" href={l.url}>{l.label}</a>)}</p>
          </div>
        </div>
        <div className="feature-body">
          <Views views={[
            { label: 'App Tour', note: 'Real Screens, Sample People', content: <RallyTour /> },
            { label: 'Try a Sketch', note: 'Sample Quests', content: <RallyDemo /> },
            { label: 'Safety', note: 'Sample Chat', content: <RallySafety /> },
          ]} />
          <div className="feature-side">
            <p className="why"><b>{why!.figure}</b><span>{why!.text} <a href={why!.url}>{why!.source}</a></span></p>
            <ul className="points">{points.map((p) => <li key={p}><Rich>{p}</Rich></li>)}</ul>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function App() {
  const current = useCurrentSection()
  const [palette, setPalette] = useState(false)
  const [assistant, setAssistant] = useState<'match' | 'ask' | null>(null)
  const [ready, setReady] = useState(false)
  const [draft, setDraft] = useState<Draft | null>(null)

  // Offer the assistant only when the server says it is set up.
  useEffect(() => {
    fetch('/api/assistant').then((r) => (r.ok ? r.json() : null)).then((r) => setReady(r?.ready === true)).catch(() => {})
  }, [])

  // Links such as /#contact arrive before the page is drawn, so jump there once it is.
  // Jump again when the fonts load, because they change the height of the page.
  useEffect(() => {
    const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1))
    if (!target) return
    const jump = () => target.scrollIntoView({ behavior: 'instant' })
    jump()
    const landed = scrollY
    document.fonts.ready.then(() => { if (Math.abs(scrollY - landed) < 4) jump() })
  }, [])

  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((v) => !v) }
    }
    addEventListener('keydown', keys)
    return () => removeEventListener('keydown', keys)
  }, [])

  return (
    <>
      <a className="skip" href="#projects">Skip to projects</a>
      <header>
        <div className="frame">
          <a className="brand" href="#top">Nigel Gabriel Morais</a>
          <nav aria-label="Sections">
            {sections.slice(1).map((s) => <a key={s.id} href={`#${s.id}`} aria-current={current === s.id || undefined}>{s.label}</a>)}
          </nav>
          <button className="keys" type="button" onClick={() => setPalette(true)} aria-label="Menu, or press Ctrl K"><kbd>Ctrl</kbd><kbd>K</kbd><span>Menu</span></button>
          <button className="round" type="button" onClick={toggleTheme} aria-label="Switch between light and dark">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.500" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 3.500a8.500 8.500 0 0 1 0 17z" fill="currentColor" /></svg>
          </button>
        </div>
      </header>

      <div className="ruler" aria-hidden="true">
        {sections.map((s) => <a key={s.id} href={`#${s.id}`} tabIndex={-1} className={current === s.id ? 'here' : ''}>{s.label}</a>)}
      </div>

      <main>
        <Identity onMatch={ready ? () => setAssistant('match') : undefined} />

        <section id="projects">
          <div className="frame">
            <h2>Projects</h2>
          </div>
          <RallyFeature />
          <div className="frame">
            <ProjectSheet project={projects.clinic} views={[
              { label: 'Try a Sketch', note: 'Sample Patients', content: <ClinicDemo /> },
              { label: 'Real App', note: 'Sample Patients', content: <img className="shot" src="./clinicconnect.webp" width="1279" height="968" loading="lazy" alt="ClinicConnect on a desktop: a command box at the top, and a patient list below with urgency labels such as Extreme and High" /> },
            ]} />
            <ProjectSheet project={projects.securify} views={[{ label: 'Try a Sketch', note: 'Sample Result', content: <SecurifyDemo /> }]} />
          </div>
        </section>

        <section id="skills">
          <div className="frame">
            <h2>Skills</h2>
            <p className="sub">What I use in my work. Point at or tap a logo to see its name and how I use it.</p>
            <Skills />
          </div>
        </section>

        <section id="work">
          <div className="frame">
            <h2>Work Experience</h2>
            <Stem shoots={work} root="Started June 2022" next={<><h3>What’s Next?</h3><p>I’m ready to bring what I’ve learnt building Rally to a July to December 2027 internship or a full-time Software Engineer role. <a href="#contact">Contact Me</a></p></>} />
          </div>
        </section>

        <section id="education">
          <div className="frame">
            <h2>Education</h2>
            <Stem shoots={education} root="Started April 2021" />
          </div>
        </section>

        <section id="leadership">
          <div className="frame">
            <h2>Leadership and Volunteering</h2>
            <p className="sub">What I do outside work and class. Press a group to see everything in it.</p>
            <Community />
          </div>
        </section>

        <section id="contact">
          <div className="frame">
            <h2>Contact Me</h2>
            <p className="sub">Hiring, building something or just curious? I’d like to hear from you.</p>
            <Contact draft={draft} />
          </div>
        </section>
      </main>

      <button className={`prompt${ready ? ' ask-ai' : ''}`} type="button" onClick={() => (ready ? setAssistant('ask') : setPalette(true))} aria-label={ready ? 'Ask the AI assistant' : 'Open the command line'}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7l5 5-5 5M12.500 17.500H19" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" /></svg>
        {ready && <span>Ask AI</span>}
      </button>
      <Palette open={palette} setOpen={setPalette} toggleTheme={toggleTheme} openAssistant={ready ? setAssistant : undefined} />
      {ready && <Assistant open={assistant} setOpen={setAssistant} onDraft={setDraft} />}
    </>
  )
}
