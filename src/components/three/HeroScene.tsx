import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface Palette {
  ink: string
  paper: string
  accent: string
  muted: string
}

function readPalette(): Palette {
  const cs = getComputedStyle(document.documentElement)
  const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback
  return {
    ink: v('--color-text', '#161310'),
    paper: v('--color-surface-elevated', '#ffffff'),
    accent: v('--color-accent', '#e8690c'),
    muted: v('--color-bg', '#f7f4ee'),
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

interface PanelProps {
  w: number
  h: number
  d?: number
  x: number
  y: number
  z: number
  fill: string
  ink: string
  shadow?: boolean
  float?: number
  explode?: boolean
  animate: boolean
}

/** A flat box with ink outlines and a hard offset "shadow" box behind it. */
function Panel({ w, h, d = 0.06, x, y, z, fill, ink, shadow = true, float, explode = false, animate }: PanelProps) {
  const ref = useRef<THREE.Group>(null)
  const geometry = useMemo(() => new THREE.BoxGeometry(w, h, d), [w, h, d])
  const edges = useMemo(() => new THREE.EdgesGeometry(geometry), [geometry])

  useFrame(({ clock }) => {
    const g = ref.current
    if (!g) return
    const t = clock.elapsedTime
    const assemble = animate ? 1 - Math.pow(1 - Math.min(t / 1.4, 1), 3) : 1
    g.position.z = explode ? z * assemble : z
    g.position.y = float !== undefined && animate ? y + Math.sin(t * 0.9 + float) * 0.07 : y
  })

  return (
    <group ref={ref} position={[x, y, z]}>
      {shadow && (
        <mesh geometry={geometry} position={[0.09, -0.09, -d]}>
          <meshBasicMaterial color={ink} />
        </mesh>
      )}
      <mesh geometry={geometry}>
        <meshBasicMaterial color={fill} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={ink} />
      </lineSegments>
    </group>
  )
}

function Dot({ x, y, z, color }: { x: number; y: number; z: number; color: string }) {
  return (
    <mesh position={[x, y, z]}>
      <circleGeometry args={[0.055, 24]} />
      <meshBasicMaterial color={color} />
    </mesh>
  )
}

function Website({ palette, animate }: { palette: Palette; animate: boolean }) {
  const group = useRef<THREE.Group>(null)
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (!animate) return
    function handleMove(e: MouseEvent) {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('mousemove', handleMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMove)
  }, [animate])

  useFrame(({ clock }) => {
    const g = group.current
    if (!g || !animate) return
    const t = clock.elapsedTime
    const targetY = -0.42 + pointer.current.x * 0.35 + Math.sin(t * 0.4) * 0.04
    const targetX = 0.18 + pointer.current.y * 0.22
    g.rotation.y += (targetY - g.rotation.y) * 0.06
    g.rotation.x += (targetX - g.rotation.x) * 0.06
    const intro = 1 - Math.pow(1 - Math.min(t / 1.2, 1), 3)
    g.scale.setScalar(0.86 + intro * 0.14)
  })

  const { ink, paper, accent, muted } = palette
  const common = { ink, animate }

  return (
    <group ref={group} position={[0, -0.18, 0]} rotation={[0.18, -0.42, 0]}>
      {/* Browser window */}
      <Panel {...common} w={3.4} h={2.3} x={0} y={0} z={0} fill={paper} />
      <Panel {...common} w={3.4} h={0.3} d={0.08} x={0} y={1} z={0.04} fill={ink} shadow={false} />
      <Dot x={-1.48} y={1} z={0.1} color={accent} />
      <Dot x={-1.3} y={1} z={0.1} color={paper} />
      <Dot x={-1.12} y={1} z={0.1} color={paper} />

      {/* Page content laid flat on the window */}
      <Panel {...common} w={1.55} h={0.56} d={0.03} x={-0.68} y={0.42} z={0.06} fill={accent} shadow={false} />
      <Panel {...common} w={1.2} h={0.08} d={0.02} x={-0.85} y={-0.06} z={0.06} fill={ink} shadow={false} />
      <Panel {...common} w={0.95} h={0.08} d={0.02} x={-0.98} y={-0.24} z={0.06} fill={muted} shadow={false} />
      <Panel {...common} w={1.1} h={0.08} d={0.02} x={-0.9} y={-0.42} z={0.06} fill={muted} shadow={false} />
      <Panel {...common} w={0.9} h={0.9} d={0.03} x={0.95} y={0.25} z={0.06} fill={muted} shadow={false} />

      {/* Components lifting off the page */}
      <Panel {...common} w={1.15} h={0.78} x={1.55} y={-0.6} z={0.75} fill={paper} float={0} explode />
      <Panel {...common} w={0.9} h={0.12} d={0.03} x={1.55} y={-0.38} z={0.8} fill={accent} shadow={false} float={0} explode />
      <Panel {...common} w={0.95} h={0.62} x={-1.6} y={-0.82} z={0.95} fill={accent} float={1.4} explode />
      <Panel {...common} w={0.72} h={0.36} x={1.15} y={1.62} z={1.15} fill={paper} float={2.6} explode />
      <Panel {...common} w={0.4} h={0.08} d={0.02} x={1.08} y={1.62} z={1.2} fill={accent} shadow={false} float={2.6} explode />
    </group>
  )
}

export default function HeroScene() {
  const palette = usePalette()
  const animate = true

  return (
    <Canvas
      flat
      camera={{ position: [0, 0, 7.2], fov: 35 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      frameloop={animate ? 'always' : 'demand'}
    >
      <Website palette={palette} animate={animate} />
    </Canvas>
  )
}
