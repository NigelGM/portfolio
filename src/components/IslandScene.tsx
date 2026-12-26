import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { groupSize, quests } from '../data'

export type Phase = 'browse' | 'walking' | 'met'
type Props = {
  selected: number
  phase: Phase
  keep: string[]
  still: boolean // reduced motion
  active: boolean // on screen
  tags: RefObject<(HTMLButtonElement | null)[]>
  onSelect: (i: number) => void
  onArrive: () => void
  onReady: () => void
}

const C = {
  sea: '#0f43a8', foam: '#ffffff', sand: '#d6e4ff', grass: '#6fa5ff', path: '#b3d0ff',
  leafA: '#1c4fc4', leafB: '#3c78ee', trunk: '#0d1b36', white: '#ffffff', sky: '#a9c9ff', blue: '#1d63ed', ink: '#0a1630', you: '#ff6a3d',
}
const TURN = (Math.PI * 2) / 3
const spotAt = (i: number) => new THREE.Vector3(Math.sin(i * TURN) * 1.85, 0, Math.cos(i * TURN) * 1.85)
// Slot 0 faces the middle of the island, so the visitor never walks through a table.
const slotAt = (spot: number, slot: number) => {
  const a = spot * TURN + Math.PI + (slot * Math.PI * 2) / groupSize
  return spotAt(spot).add(new THREE.Vector3(Math.sin(a) * 0.72, 0, Math.cos(a) * 0.72))
}
// How far each quest sits off-centre when chosen, so the flats stay out of its way.
const lean = (spot: number) => (spot === 2 ? -0.3 : 0.3)
// The visitor waits to the right of the chosen quest, clear of its tag.
const homeAt = (spot: number) => {
  const a = spot * TURN + Math.PI / 2 - lean(spot)
  return new THREE.Vector3(Math.sin(a) * 1.45, 0, Math.cos(a) * 1.45)
}

/* ---------- Building blocks ---------- */

function Blob({ r, y, h, color, wobble = 0.07 }: { r: number; y: number; h: number; color: string; wobble?: number }) {
  const geometry = useMemo(() => {
    const points = Array.from({ length: 96 }, (_, i) => {
      const a = (i / 96) * Math.PI * 2
      const k = r * (1 + wobble * (Math.sin(a * 3 + 0.6) * 0.6 + Math.cos(a * 2 + 1.1) * 0.5))
      return new THREE.Vector2(Math.cos(a) * k, Math.sin(a) * k)
    })
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(points), { depth: h, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 })
    return g.rotateX(-Math.PI / 2)
  }, [r, h, wobble])
  return <mesh geometry={geometry} position-y={y} receiveShadow castShadow><meshStandardMaterial color={color} roughness={0.85} /></mesh>
}

type V3 = [number, number, number]
const Box = ({ at, size, color }: { at: V3; size: V3; color: string }) => (
  <mesh position={at} castShadow receiveShadow><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={0.75} /></mesh>
)
const Rod = ({ at, r, h, color, top = r }: { at: V3; r: number; h: number; color: string; top?: number }) => (
  <mesh position={at} castShadow receiveShadow><cylinderGeometry args={[top, r, h, 24]} /><meshStandardMaterial color={color} roughness={0.75} /></mesh>
)

function Tree({ at, s = 1 }: { at: V3; s?: number }) {
  return (
    <group position={at} scale={s}>
      <Rod at={[0, 0.25, 0]} r={0.07} h={0.5} color={C.trunk} />
      {([[0, 0.78, 0, 0.4, C.leafA], [0.24, 0.62, 0.12, 0.27, C.leafB], [-0.24, 0.66, -0.05, 0.28, C.leafB]] as const).map(([x, y, z, r, color], i) => (
        <mesh key={i} position={[x, y, z]} castShadow><icosahedronGeometry args={[r, 1]} /><meshStandardMaterial color={color} flatShading roughness={0.9} /></mesh>
      ))}
    </group>
  )
}

/** A public housing block, with the long corridors you see across Singapore. */
function Flats({ at, turn, floors = 6 }: { at: V3; turn: number; floors?: number }) {
  return (
    <group position={at} rotation-y={turn}>
      <Box at={[0, floors * 0.13 + 0.08, 0]} size={[1.1, floors * 0.26 + 0.16, 0.42]} color={C.white} />
      {Array.from({ length: floors }, (_, i) => (
        <group key={i}>
          <Box at={[0, 0.3 + i * 0.26, 0.23]} size={[1.02, 0.08, 0.06]} color={C.sky} />
          <Box at={[0, 0.3 + i * 0.26, -0.23]} size={[1.02, 0.08, 0.06]} color={C.sky} />
        </group>
      ))}
      <Box at={[0.36, floors * 0.13 + 0.12, 0]} size={[0.2, floors * 0.26 + 0.34, 0.5]} color={C.blue} />
    </group>
  )
}

const Picnic = () => (
  <group>
    {Array.from({ length: 16 }, (_, i) => {
      const x = i % 4, z = Math.floor(i / 4)
      return <Box key={i} at={[(x - 1.5) * 0.2, 0.015, (z - 1.5) * 0.2]} size={[0.2, 0.03, 0.2]} color={(x + z) % 2 ? C.white : C.blue} />
    })}
    <Box at={[-0.1, 0.11, -0.05]} size={[0.26, 0.16, 0.18]} color="#0a1630" />
    <Rod at={[0.17, 0.09, 0.12]} r={0.05} h={0.14} color={C.sky} />
    <mesh position={[0.16, 0.08, -0.14]} castShadow><sphereGeometry args={[0.07, 16, 12]} /><meshStandardMaterial color={C.leafA} /></mesh>
  </group>
)

const Games = () => (
  <group>
    <Rod at={[0, 0.17, 0]} r={0.05} h={0.34} color={C.ink} />
    <Rod at={[0, 0.36, 0]} r={0.36} h={0.05} color={C.white} />
    <Box at={[0, 0.4, 0]} size={[0.32, 0.02, 0.32]} color={C.blue} />
    {([[-0.08, 0.06], [0.07, -0.07], [0.09, 0.09]] as const).map(([x, z], i) => <Rod key={i} at={[x, 0.44, z]} r={0.03} h={0.07} color={i ? C.white : C.you} />)}
    <Rod at={[0, 0.85, 0]} r={0.02} h={0.9} color={C.ink} />
    <mesh position={[0, 1.36, 0]} castShadow><coneGeometry args={[0.62, 0.26, 8]} /><meshStandardMaterial color={C.blue} flatShading /></mesh>
  </group>
)

const Hawker = () => (
  <group>
    <Rod at={[0, 0.17, 0]} r={0.05} h={0.34} color={C.ink} />
    <Rod at={[0, 0.36, 0]} r={0.36} h={0.05} color={C.sky} />
    {([[-0.14, 0.08], [0.14, 0.1], [0.02, -0.15]] as const).map(([x, z], i) => <Rod key={i} at={[x, 0.42, z]} r={0.05} top={0.09} h={0.07} color={i === 1 ? C.you : C.white} />)}
    {/* The stall stands on the outer edge, behind the table */}
    <group position={[-0.8, 0, 0.8]} rotation-y={Math.PI * 0.75}>
      <Box at={[0, 0.22, 0]} size={[1.1, 0.44, 0.34]} color={C.white} />
      <Box at={[-0.5, 0.55, 0]} size={[0.06, 1.1, 0.06]} color={C.ink} /><Box at={[0.5, 0.55, 0]} size={[0.06, 1.1, 0.06]} color={C.ink} />
      <group position={[0, 1.12, 0.06]} rotation-x={0.22}>
        {Array.from({ length: 6 }, (_, i) => <Box key={i} at={[(i - 2.5) * 0.2, 0, 0]} size={[0.2, 0.06, 0.62]} color={i % 2 ? C.white : C.blue} />)}
      </group>
    </group>
  </group>
)
const SPOTS = [Picnic, Games, Hawker]

const heart = (() => {
  const s = new THREE.Shape()
  s.moveTo(0, -0.1)
  s.bezierCurveTo(-0.16, 0.02, -0.12, 0.13, -0.055, 0.13)
  s.bezierCurveTo(-0.02, 0.13, 0, 0.1, 0, 0.08)
  s.bezierCurveTo(0, 0.1, 0.02, 0.13, 0.055, 0.13)
  s.bezierCurveTo(0.12, 0.13, 0.16, 0.02, 0, -0.1)
  return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }).center()
})()

/* ---------- People ---------- */

type PersonProps = { home: THREE.Vector3; target: THREE.Vector3; look: THREE.Vector3; body: string; skin: string; cheer: boolean; liked?: boolean; still: boolean; phase: number; onArrive?: () => void }
function Person({ home, target, look, body, skin, cheer, liked, still, phase, onArrive }: PersonProps) {
  const ref = useRef<THREE.Group>(null)
  const mark = useRef<THREE.Mesh>(null)
  const arrived = useRef(true)
  useEffect(() => { arrived.current = false }, [target])

  useFrame(({ clock }, dt) => {
    const g = ref.current
    if (!g) return
    const step = still ? 99 : Math.min(dt, 0.05) * 1.5
    const dx = target.x - g.position.x, dz = target.z - g.position.z
    const left = Math.hypot(dx, dz)
    const walking = left > 0.01
    if (walking) {
      const k = Math.min(1, step / left)
      g.position.x += dx * k
      g.position.z += dz * k
    } else if (!arrived.current) {
      arrived.current = true
      onArrive?.()
    }
    const t = clock.elapsedTime + phase
    const y = still ? 0 : walking ? Math.abs(Math.sin(t * 9)) * 0.1 : cheer ? Math.abs(Math.sin(t * 5)) * 0.2 : 0
    g.position.y = THREE.MathUtils.lerp(g.position.y, y, 0.5)
    const face = walking ? Math.atan2(dx, dz) : Math.atan2(look.x - g.position.x, look.z - g.position.z)
    const turn = Math.atan2(Math.sin(face - g.rotation.y), Math.cos(face - g.rotation.y))
    g.rotation.y += turn * (still ? 1 : 0.15)
    if (mark.current) {
      const s = THREE.MathUtils.lerp(mark.current.scale.x, liked ? 1.35 : 0.001, 0.2)
      mark.current.scale.setScalar(s)
      if (!still) mark.current.rotation.y = t * 1.5
    }
  })

  return (
    <group ref={ref} position={[home.x, 0, home.z]}>
      <mesh position-y={0.25} castShadow><capsuleGeometry args={[0.125, 0.24, 6, 18]} /><meshStandardMaterial color={body} roughness={0.7} /></mesh>
      <mesh position-y={0.58} castShadow><sphereGeometry args={[0.135, 24, 18]} /><meshStandardMaterial color={skin} roughness={0.7} /></mesh>
      <mesh position={[0, 0.62, -0.025]} castShadow><sphereGeometry args={[0.142, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.48]} /><meshStandardMaterial color="#20303c" roughness={0.9} /></mesh>
      <mesh position={[-0.045, 0.585, 0.125]}><sphereGeometry args={[0.016, 8, 8]} /><meshBasicMaterial color="#14212b" /></mesh>
      <mesh position={[0.045, 0.585, 0.125]}><sphereGeometry args={[0.016, 8, 8]} /><meshBasicMaterial color="#14212b" /></mesh>
      <mesh ref={mark} geometry={heart} position-y={0.98} scale={0.001}><meshStandardMaterial color={C.you} roughness={0.5} /></mesh>
    </group>
  )
}

const BODIES = [C.blue, C.white, C.sky, C.ink, '#dbe8ff']
const SKINS = ['#f1c9a5', '#a8693f', '#d9a070', '#f4d3b3', '#8d5534', '#c98d5e', '#eabf97', '#e0ad82']

/* ---------- Scene ---------- */

function Boat({ still }: { still: boolean }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.y = still ? 0.9 : 0.9 + clock.elapsedTime * 0.08 })
  return (
    <group ref={ref}>
      <group position={[3.78, -0.42, 0]}>
        <Box at={[0, 0.08, 0]} size={[0.2, 0.14, 0.52]} color={C.white} />
        <Rod at={[0, 0.42, 0]} r={0.015} h={0.6} color={C.ink} />
        <mesh position={[0, 0.46, 0.13]} rotation-y={Math.PI / 2} scale={[1, 1, 0.12]} castShadow><coneGeometry args={[0.18, 0.5, 3]} /><meshStandardMaterial color={C.you} flatShading /></mesh>
      </group>
    </group>
  )
}

function World({ selected, phase, keep, still, tags, onSelect, onArrive, onReady }: Omit<Props, 'active'>) {
  const world = useRef<THREE.Group>(null)
  const pins = useRef<(THREE.Group | null)[]>([])
  const yaw = useRef(-selected * TURN)
  const { gl, camera, size } = useThree()

  // Fit the island to the space it has.
  useEffect(() => {
    const cam = camera as THREE.OrthographicCamera
    cam.zoom = Math.min(size.width / 8.7, size.height / 6.5)
    cam.lookAt(0, 0, 0)
    cam.updateProjectionMatrix()
  }, [camera, size])

  // Bring the chosen quest to the front, turning the short way round.
  useEffect(() => {
    const goal = -selected * TURN + lean(selected)
    yaw.current += Math.atan2(Math.sin(goal - yaw.current), Math.cos(goal - yaw.current))
  }, [selected])

  // Drag sideways to turn. Vertical swipes still scroll the page (see touch-action in the CSS).
  useEffect(() => {
    const el = gl.domElement
    let last: number | null = null
    const down = (e: PointerEvent) => { last = e.clientX }
    const move = (e: PointerEvent) => { if (last !== null) { yaw.current += (e.clientX - last) * 0.009; last = e.clientX } }
    const up = () => { last = null }
    el.addEventListener('pointerdown', down)
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
    }
  }, [gl])

  const point = useMemo(() => new THREE.Vector3(), [])
  const ready = useRef(false)
  useFrame(({ clock }, dt) => {
    const w = world.current
    if (!w) return
    w.rotation.y = still ? yaw.current : THREE.MathUtils.damp(w.rotation.y, yaw.current, 5, dt)
    pins.current.forEach((pin, i) => {
      if (!pin) return
      pin.position.y = 1.62 + (still ? 0 : Math.sin(clock.elapsedTime * 2 + i) * 0.05)
      const tag = tags.current?.[i]
      if (!tag) return
      pin.getWorldPosition(point).project(camera)
      tag.style.transform = `translate(-50%, -100%) translate(${((point.x + 1) / 2) * size.width}px, ${((1 - point.y) / 2) * size.height}px)`
    })
    if (!ready.current) { ready.current = true; onReady() }
  })

  // Stable vectors, so people only move when their destination changes.
  const seats = useMemo(() => quests.map((_, s) => Array.from({ length: groupSize }, (_, i) => slotAt(s, i))), [])
  const centres = useMemo(() => quests.map((_, s) => spotAt(s)), [])
  const homes = useMemo(() => quests.map((_, s) => homeAt(s)), [])
  const youGoal = phase === 'browse' ? homes[selected] : seats[selected][0]
  let n = 0

  return (
    <group ref={world} rotation-y={yaw.current}>
      <Blob r={4} y={-0.75} h={0.22} color={C.sea} wobble={0.02} />
      <Blob r={3.42} y={-0.5} h={0.02} color={C.foam} />
      <Blob r={3.3} y={-0.5} h={0.14} color={C.sand} />
      <Blob r={3.02} y={-0.36} h={0.31} color={C.grass} />

      {/* Paths from the middle to each quest */}
      <mesh position-y={0.006} rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[1.28, 56]} /><meshStandardMaterial color={C.path} roughness={0.9} /></mesh>
      {quests.map((q, i) => (
        <group key={q.tag} rotation-y={i * TURN}>
          <mesh position={[0, 0.005, 1]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[0.34, 1.3]} /><meshStandardMaterial color={C.path} roughness={0.9} /></mesh>
          <mesh position={[0, 0.007, 1.85]} rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[0.95, 48]} /><meshStandardMaterial color={i === selected ? '#e6efff' : C.path} roughness={0.9} /></mesh>
        </group>
      ))}

      {quests.map((q, i) => {
        const Spot = SPOTS[i]
        return (
          <group key={q.tag} position={centres[i]} rotation-y={i * TURN}
            onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (e.delta < 6) onSelect(i) }}
            onPointerOver={() => { gl.domElement.style.cursor = 'pointer' }}
            onPointerOut={() => { gl.domElement.style.cursor = '' }}>
            <Spot />
            <group ref={(g) => { pins.current[i] = g }} position-y={1.62} />
          </group>
        )
      })}

      <Flats at={[-0.62, 0, -2.32]} turn={0.2} />
      <Flats at={[0.64, 0, -2.36]} turn={-0.2} floors={4} />
      {([[2.12, 1.22, 0.9], [2.5, 0.72, 0.62], [1.72, 1.78, 0.62], [-2.08, 1.24, 1], [-2.5, 0.7, 0.66], [-1.66, 1.82, 0.62], [-1.42, -2.12, 0.72], [1.46, -2.14, 0.78], [0.02, -1.72, 0.6]] as const)
        .map(([x, z, s], i) => <Tree key={i} at={[x, 0, z]} s={s} />)}
      <Boat still={still} />

      {quests.map((q, s) => q.people.map((name, i) => {
        const k = n++
        return (
          <Person key={name} home={seats[s][i + 1]} target={seats[s][i + 1]} look={centres[s]} body={BODIES[k % BODIES.length]} skin={SKINS[k % SKINS.length]}
            cheer={phase === 'met' && s === selected} liked={phase === 'met' && keep.includes(name)} still={still} phase={k * 0.7} />
        )
      }))}
      <Person home={homes[0]} target={youGoal} look={centres[selected]} body={C.you} skin="#e6b48c" cheer={phase === 'met'} still={still} phase={0}
        onArrive={() => { if (phase === 'walking') onArrive() }} />
    </group>
  )
}

export default function IslandScene({ active, ...props }: Props) {
  return (
    <Canvas flat shadows="percentage" orthographic dpr={[1, 2]} frameloop={active ? 'always' : 'never'} camera={{ position: [0, 8, 10], near: 0.1, far: 60, zoom: 60 }} aria-hidden="true">
      <ambientLight intensity={1.9} color="#eef4ff" />
      <directionalLight position={[-5, 9, 5]} intensity={2.1} color="#ffffff" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02}
        shadow-camera-left={-5.5} shadow-camera-right={5.5} shadow-camera-top={5.5} shadow-camera-bottom={-5.5} shadow-camera-far={30} />
      <World {...props} />
    </Canvas>
  )
}
