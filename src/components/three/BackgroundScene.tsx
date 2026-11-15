import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Site-wide 3D background: woodblock-style solids (paper fill + ink outline,
 * a few in accent / indigo) drifting behind every page. They slowly spin and
 * bob, the whole field tilts toward the cursor, shapes near the cursor are
 * pushed away and light up, and the field scrolls with the page (wrapping, so
 * it never runs out).
 */

interface Palette {
  ink: string
  paper: string
  accent: string
  indigo: string
}

function readPalette(): Palette {
  const cs = getComputedStyle(document.documentElement)
  const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback
  return {
    ink: v('--color-text', '#161310'),
    paper: v('--color-surface-elevated', '#ffffff'),
    accent: v('--color-accent', '#e8690c'),
    indigo: v('--color-indigo', '#24467a'),
  }
}

function usePalette() {
  const [palette, setPalette] = useState(readPalette)
  useEffect(() => {
    const observer = new MutationObserver(() => setPalette(readPalette()))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])
  return palette
}

type Kind = 'box' | 'octa' | 'ico' | 'tetra' | 'torus' | 'cone'
type Tone = 'paper' | 'accent' | 'indigo'

interface ShapeSpec {
  kind: Kind
  tone: Tone
  size: number
  x: number
  y: number
  z: number
  spin: [number, number]
  phase: number
}

const KINDS: Kind[] = ['box', 'octa', 'ico', 'tetra', 'torus', 'cone']
// Vertical span the field wraps over (taller than the viewport, so wrapping is never seen).
const SPAN = 14

function makeShapes(count: number): ShapeSpec[] {
  // Deterministic pseudo-random so the layout is stable between renders.
  let seed = 7
  const rnd = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  return Array.from({ length: count }, (_, i) => {
    const r = rnd()
    return {
      kind: KINDS[i % KINDS.length],
      tone: r < 0.16 ? 'accent' : r < 0.3 ? 'indigo' : 'paper',
      size: 0.32 + rnd() * 0.42,
      // Spread across the width, keeping a little clear space in the centre column.
      x: (i % 2 === 0 ? -1 : 1) * (3.2 + rnd() * 4.2),
      y: (i / count) * SPAN - SPAN / 2 + rnd() * 0.8,
      z: -1.5 - rnd() * 3,
      spin: [(rnd() - 0.5) * 0.5, (rnd() - 0.5) * 0.6],
      phase: rnd() * Math.PI * 2,
    }
  })
}

function geometryFor(kind: Kind, size: number): THREE.BufferGeometry {
  switch (kind) {
    case 'box':
      return new THREE.BoxGeometry(size * 1.3, size * 1.3, size * 1.3)
    case 'octa':
      return new THREE.OctahedronGeometry(size)
    case 'ico':
      return new THREE.IcosahedronGeometry(size)
    case 'tetra':
      return new THREE.TetrahedronGeometry(size * 1.15)
    case 'torus':
      return new THREE.TorusGeometry(size * 0.85, size * 0.28, 6, 12)
    case 'cone':
      return new THREE.ConeGeometry(size * 0.8, size * 1.5, 5)
  }
}

interface FieldState {
  pointer: { x: number; y: number; active: boolean }
  scroll: number
  /** Reduced-motion preference: idle spin/bob runs slower; cursor + scroll reactions stay. */
  calm: number
}

function Shape({ spec, palette, state }: { spec: ShapeSpec; palette: Palette; state: FieldState }) {
  const ref = useRef<THREE.Group>(null)
  const fillMat = useRef<THREE.MeshBasicMaterial>(null)
  const near = useRef(0)
  const push = useRef({ x: 0, y: 0 })
  const geometry = useMemo(() => geometryFor(spec.kind, spec.size), [spec.kind, spec.size])
  const edges = useMemo(() => new THREE.EdgesGeometry(geometry, 1), [geometry])
  const { viewport } = useThree()
  const fill = spec.tone === 'accent' ? palette.accent : spec.tone === 'indigo' ? palette.indigo : palette.paper
  const baseColor = useMemo(() => new THREE.Color(fill), [fill])
  const hotColor = useMemo(() => new THREE.Color(palette.accent), [palette.accent])

  useFrame(({ clock }, delta) => {
    const g = ref.current
    if (!g) return
    const t = clock.elapsedTime
    const dt = Math.min(delta, 0.05)

    // Scroll moves the field up; wrap inside SPAN so shapes keep coming.
    let y = spec.y + state.scroll * 0.0045 + Math.sin(t * 0.6 * state.calm + spec.phase) * 0.18
    y = ((((y + SPAN / 2) % SPAN) + SPAN) % SPAN) - SPAN / 2
    const x = spec.x * Math.min(1, viewport.width / 14) + Math.cos(t * 0.4 + spec.phase) * 0.12

    // Cursor in world units at this shape's depth (roughly; depth only scales it a little).
    const px = (state.pointer.x * viewport.width) / 2
    const py = (state.pointer.y * viewport.height) / 2
    const dx = x - px
    const dy = y - py
    const dist = Math.hypot(dx, dy)
    const radius = 2.4
    const target = state.pointer.active && dist < radius ? 1 - dist / radius : 0
    near.current += (target - near.current) * Math.min(1, dt * 6)

    const k = near.current * 0.9
    const nx = dist > 0.001 ? dx / dist : 0
    const ny = dist > 0.001 ? dy / dist : 0
    push.current.x += (nx * k - push.current.x) * Math.min(1, dt * 5)
    push.current.y += (ny * k - push.current.y) * Math.min(1, dt * 5)

    g.position.set(x + push.current.x, y + push.current.y, spec.z + near.current * 1.2)
    g.rotation.x += dt * (spec.spin[0] * state.calm + near.current * 1.6)
    g.rotation.y += dt * (spec.spin[1] * state.calm + near.current * 2)
    g.scale.setScalar(1 + near.current * 0.35)

    if (fillMat.current) {
      fillMat.current.color.copy(baseColor).lerp(hotColor, near.current * 0.85)
      fillMat.current.opacity = (spec.tone === 'paper' ? 0.55 : 0.5) + near.current * 0.4
    }
  })

  return (
    <group ref={ref}>
      <mesh geometry={geometry} renderOrder={0}>
        <meshBasicMaterial ref={fillMat} color={fill} transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <lineSegments geometry={edges} renderOrder={1}>
        <lineBasicMaterial color={palette.ink} transparent opacity={0.42} />
      </lineSegments>
    </group>
  )
}

function Field({ count, state }: { count: number; state: FieldState }) {
  const palette = usePalette()
  const shapes = useMemo(() => makeShapes(count), [count])
  const group = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    const g = group.current
    if (!g) return
    const dt = Math.min(delta, 0.05)
    // Whole field tilts gently toward the cursor (parallax).
    g.rotation.y += (state.pointer.x * 0.18 - g.rotation.y) * Math.min(1, dt * 2.5)
    g.rotation.x += (-state.pointer.y * 0.12 - g.rotation.x) * Math.min(1, dt * 2.5)
  })

  return (
    <group ref={group}>
      {shapes.map((s, i) => (
        <Shape key={i} spec={s} palette={palette} state={state} />
      ))}
    </group>
  )
}

export default function BackgroundScene() {
  const state = useRef<FieldState>({ pointer: { x: 0, y: 0, active: false }, scroll: window.scrollY,
    calm: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.4 : 1,
  }).current
  const count = useMemo(() => (window.innerWidth < 640 ? 12 : 22), [])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      state.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      state.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
      state.pointer.active = e.pointerType === 'mouse'
    }
    const onLeave = () => {
      state.pointer.active = false
    }
    const onScroll = () => {
      state.scroll = window.scrollY
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', onScroll)
    }
  }, [state])

  return (
    <Canvas flat dpr={[1, 1.5]} camera={{ position: [0, 0, 9], fov: 50 }} gl={{ antialias: true, alpha: true }}>
      <Field count={count} state={state} />
    </Canvas>
  )
}
