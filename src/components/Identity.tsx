import { useEffect, useRef, useState } from 'react'
import { github, greeting, headline, introduction, linkedin, looking, resume, stats, typed } from '../data'
import { icons } from '../icons'
import Rich from './Rich'

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Squares of the background grid light up under the pointer, and a few blink on their own. */
function GridLights() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const host = canvas.parentElement!
    const ctx = canvas.getContext('2d')!
    if (calm()) return
    const CELL = 48
    const lit = new Map<string, { x: number; y: number; life: number; accent: boolean }>()
    let frame = 0
    let visible = true
    const light = (x: number, y: number, life = 1) => {
      lit.set(`${x},${y}`, { x, y, life, accent: (x * 7 + y * 13) % 5 === 0 })
      if (!frame && visible) frame = requestAnimationFrame(draw)
    }
    const draw = () => {
      frame = 0
      const css = getComputedStyle(canvas)
      const sky = css.getPropertyValue('--sky'), accent = css.getPropertyValue('--accent')
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      lit.forEach((c, key) => {
        ctx.globalAlpha = Math.max(0, c.life) * 0.7
        ctx.fillStyle = c.accent ? accent : sky
        ctx.fillRect(c.x * CELL + 1, c.y * CELL + 1, CELL - 1, CELL - 1)
        c.life -= 0.016
        if (c.life <= 0) lit.delete(key)
      })
      if (lit.size && visible) frame = requestAnimationFrame(draw)
    }
    const resize = () => { canvas.width = host.clientWidth; canvas.height = host.clientHeight }
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      light(Math.floor((e.clientX - r.left) / CELL), Math.floor((e.clientY - r.top) / CELL))
    }
    const ro = new ResizeObserver(resize)
    ro.observe(host)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && lit.size && !frame) frame = requestAnimationFrame(draw) })
    io.observe(host)
    host.addEventListener('pointermove', move)
    const blink = setInterval(() => { if (visible) light(Math.floor(Math.random() * (canvas.width / CELL)), Math.floor(Math.random() * (canvas.height / CELL)), 0.6) }, 700)
    return () => { ro.disconnect(); io.disconnect(); clearInterval(blink); cancelAnimationFrame(frame); host.removeEventListener('pointermove', move) }
  }, [])
  return <canvas ref={ref} className="lights" aria-hidden="true" />
}

/** An N made of pixels. Hover or tap a pixel to flip it. */
const N = ['1100011', '1110011', '1110011', '1111011', '1101111', '1100111', '1100011'].join('')
function PixelMark() {
  const [bits, setBits] = useState(() => [...N].map((b) => b === '1'))
  const flip = (i: number) => setBits((b) => b.map((v, k) => (k === i ? !v : v)))
  return (
    <svg className="mark" viewBox="0 0 9 9" role="img" aria-label="The letter N, drawn in pixels" onPointerLeave={() => setTimeout(() => setBits([...N].map((b) => b === '1')), 900)}>
      <rect width="9" height="9" className="mark-bg" />
      {bits.map((on, i) => <rect key={i} x={1 + (i % 7)} y={1 + Math.floor(i / 7)} width="1" height="1" className={on ? 'on' : 'off'} onPointerEnter={() => flip(i)} />)}
    </svg>
  )
}

function Typed() {
  const [text, setText] = useState(calm() ? typed[0] : '')
  useEffect(() => {
    if (calm()) return
    let line = 0, n = 0, back = false
    let timer: number
    const tick = () => {
      const full = typed[line]
      n += back ? -1 : 1
      setText(full.slice(0, n))
      let wait = back ? 18 : 42
      if (!back && n === full.length) { back = true; wait = 2600 }
      else if (back && n === 0) { back = false; line = (line + 1) % typed.length; wait = 300 }
      timer = window.setTimeout(tick, wait)
    }
    timer = window.setTimeout(tick, 500)
    return () => clearTimeout(timer)
  }, [])
  return (
    <p className="typed">
      <span className="vh">{typed.join('. ')}.</span>
      <span aria-hidden="true"><b>&gt;</b> {text}<i /></span>
    </p>
  )
}

function Clock() {
  const now = () => new Date().toLocaleTimeString('en-SG', { timeZone: 'Asia/Singapore', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
  const [time, setTime] = useState(now)
  useEffect(() => { const t = setInterval(() => setTime(now()), 1000); return () => clearInterval(t) }, [])
  return <span className="dim">{time}</span>
}

const profiles = [
  { icon: 'resume', label: 'Download Résumé', href: resume, download: true },
  { icon: 'github', label: 'GitHub', href: github },
  { icon: 'linkedin', label: 'LinkedIn', href: linkedin },
] as const

export default function Identity({ onMatch }: { onMatch?: () => void }) {
  return (
    <section id="identity" className="identity">
      <GridLights />
      <div className="frame">
        <div className="who">
          <div className="hello"><PixelMark /><h1>{greeting}</h1></div>
          <p className="headline">{headline}</p>
          <Typed />
          <div className="lead">{introduction.map((p) => <p key={p}><Rich>{p}</Rich></p>)}<p><mark>{looking}</mark></p></div>
          <div className="links">
            <a className="btn" href="#contact">Contact Me</a>
            {onMatch && <button className="btn plain" type="button" onClick={onMatch}>Match Me to a Role</button>}
            <ul className="profiles">
              {profiles.map(({ icon, label, ...link }) => (
                <li key={icon}><a {...link} aria-label={label} title={label}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[icon].d} /></svg></a></li>
              ))}
            </ul>
          </div>
        </div>
        <figure className="spec">
          <dl>
            <div><dt>Name</dt><dd>Nigel Gabriel Morais</dd></div>
            <div><dt>Now</dt><dd>Software Engineering &amp; Automation Intern at NVPC</dd></div>
            <div><dt>Building</dt><dd><a href="#rally">Rally</a>, as Co-Founder and CTO</dd></div>
            <div><dt>Location</dt><dd>Singapore <Clock /></dd></div>
            <div><dt>Awards</dt><dd>SoC Student Award for Leadership, Cisco Systems Silver Medal</dd></div>
            <div><dt>Open To</dt><dd>Internship or Full-Time Software Engineer Role</dd></div>
          </dl>
        </figure>
        <ul className="stats">
          {stats.map((s) => <li key={s.figure}><b>{s.figure}</b>{s.text}</li>)}
        </ul>
      </div>
    </section>
  )
}
