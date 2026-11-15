import type { ReactNode } from 'react'

/** Traditional Japanese patterns, each as one seamless SVG tile.
 *  Shapes use generic classes (line / bg / solid, tone t1 / t2) that
 *  SectionPattern colours per theme and per layer. */
export type PatternName = 'seigaiha' | 'asanoha' | 'kikko' | 'key' | 'shippo' | 'uroko' | 'yagasuri'

export interface PatternSpec {
  w: number
  h: number
  /** Drift per loop, in px — exactly one tile period, so the motion is seamless. */
  dx: number
  dy: number
  duration: number
  baseOpacity: number
  /** Strength of the coloured layer revealed around the cursor. */
  revealOpacity: number
  shapes: (cls: Record<string, string>) => ReactNode
}

const SQRT3 = Math.sqrt(3)

// Seigaiha — ocean waves: rows of ringed scales, each row half a scale lower and offset.
const SEIGAIHA_R = 26
const seigaiha: PatternSpec = {
  w: SEIGAIHA_R * 2,
  h: SEIGAIHA_R,
  dx: SEIGAIHA_R * 2,
  dy: 0,
  duration: 9,
  baseOpacity: 0.1,
  revealOpacity: 0.75,
  shapes: (c) => {
    const out: ReactNode[] = []
    for (let k = -2; k <= 4; k++) {
      const cy = (k * SEIGAIHA_R) / 2
      const offset = Math.abs(k) % 2 === 1 ? SEIGAIHA_R : 0
      for (let cx = -SEIGAIHA_R * 2 + offset; cx <= SEIGAIHA_R * 4; cx += SEIGAIHA_R * 2) {
        out.push(
          <g key={`${cx},${cy}`}>
            <circle cx={cx} cy={cy} r={SEIGAIHA_R} className={`${c.bg} ${c.t1}`} />
            <circle cx={cx} cy={cy} r={SEIGAIHA_R * 0.75} className={`${c.line} ${c.t2}`} />
            <circle cx={cx} cy={cy} r={SEIGAIHA_R * 0.5} className={`${c.line} ${c.t1}`} />
            <circle cx={cx} cy={cy} r={SEIGAIHA_R * 0.25} className={`${c.line} ${c.t2}`} />
          </g>,
        )
      }
    }
    return out
  },
}

// Asanoha — hemp leaf: a triangle grid with every triangle split by spokes to its centre.
const ASA_S = 40
const ASA_H = (ASA_S * SQRT3) / 2
const asanoha: PatternSpec = {
  w: ASA_S,
  h: ASA_H * 2,
  dx: ASA_S,
  dy: ASA_H * 2,
  duration: 22,
  baseOpacity: 0.11,
  revealOpacity: 0.75,
  shapes: (c) => {
    const out: ReactNode[] = []
    const tri = (pts: number[][], key: string) => {
      const [cx, cy] = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3]
      out.push(
        <g key={key}>
          <polygon points={pts.map((p) => p.join(',')).join(' ')} className={`${c.line} ${c.t1}`} />
          {pts.map((p, i) => (
            <line key={i} x1={p[0]} y1={p[1]} x2={cx} y2={cy} className={`${c.line} ${c.t2}`} />
          ))}
        </g>,
      )
    }
    for (let j = -1; j <= 3; j++) {
      const y = j * ASA_H
      const offset = Math.abs(j) % 2 === 1 ? ASA_S / 2 : 0
      for (let i = -2; i <= 2; i++) {
        const x = i * ASA_S + offset
        tri([[x, y], [x + ASA_S, y], [x + ASA_S / 2, y + ASA_H]], `u${i},${j}`)
        tri([[x + ASA_S, y], [x + ASA_S / 2, y + ASA_H], [x + ASA_S * 1.5, y + ASA_H]], `d${i},${j}`)
      }
    }
    return out
  },
}

// Kikkō — tortoiseshell: a honeycomb of double-lined hexagons.
const KIK_R = 22
const KIK_W = SQRT3 * KIK_R
const hexPoints = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, n) => {
    const a = ((-90 + 60 * n) * Math.PI) / 180
    return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`
  }).join(' ')
const kikko: PatternSpec = {
  w: KIK_W,
  h: KIK_R * 3,
  dx: KIK_W,
  dy: 0,
  duration: 16,
  baseOpacity: 0.11,
  revealOpacity: 0.75,
  shapes: (c) => {
    const out: ReactNode[] = []
    for (let k = -1; k <= 3; k++) {
      const cy = k * KIK_R * 1.5
      const offset = Math.abs(k) % 2 === 1 ? KIK_W / 2 : 0
      for (let i = -1; i <= 2; i++) {
        const cx = i * KIK_W + offset
        out.push(
          <g key={`${i},${k}`}>
            <polygon points={hexPoints(cx, cy, KIK_R)} className={`${c.line} ${c.t1}`} />
            <polygon points={hexPoints(cx, cy, KIK_R * 0.62)} className={`${c.line} ${c.t2}`} />
          </g>,
        )
      }
    }
    return out
  },
}

// Key / meander — the squared spiral border seen on kimono collars.
const key: PatternSpec = {
  w: 40,
  h: 40,
  dx: 40,
  dy: 0,
  duration: 14,
  baseOpacity: 0.09,
  revealOpacity: 0.65,
  shapes: (c) => <path d="M0 36 H36 V4 H8 V28 H28 V12 H16 V20" className={`${c.line} ${c.t1} ${c.thick}`} />,
}

// Shippō — seven treasures: overlapping circles forming four-petal flowers.
const SHI_R = 20
const shippo: PatternSpec = {
  w: SHI_R * 2,
  h: SHI_R * 2,
  dx: SHI_R * 2,
  dy: SHI_R * 2,
  duration: 20,
  baseOpacity: 0.11,
  revealOpacity: 0.75,
  shapes: (c) => (
    <>
      {[
        [0, 0],
        [SHI_R * 2, 0],
        [0, SHI_R * 2],
        [SHI_R * 2, SHI_R * 2],
      ].map(([cx, cy]) => (
        <circle key={`${cx},${cy}`} cx={cx} cy={cy} r={SHI_R} className={`${c.line} ${c.t1}`} />
      ))}
      <circle cx={SHI_R} cy={SHI_R} r={SHI_R} className={`${c.line} ${c.t2}`} />
    </>
  ),
}

// Uroko — fish scales: rows of filled triangles, alternate rows offset by half.
const uroko: PatternSpec = {
  w: 40,
  h: 72,
  dx: 0,
  dy: 72,
  duration: 18,
  baseOpacity: 0.045,
  revealOpacity: 0.32,
  shapes: (c) => (
    <>
      <polygon points="0,36 20,0 40,36" className={`${c.solid} ${c.t1}`} />
      <polygon points="-20,72 0,36 20,72" className={`${c.solid} ${c.t2}`} />
      <polygon points="20,72 40,36 60,72" className={`${c.solid} ${c.t2}`} />
    </>
  ),
}

// Yagasuri — arrow feathers: columns of chevrons on a shaft, alternate columns
// pointing the opposite way, drifting vertically like arrows in flight.
const yagasuri: PatternSpec = {
  w: 36,
  h: 36,
  dx: 0,
  dy: 36,
  duration: 12,
  baseOpacity: 0.1,
  revealOpacity: 0.7,
  shapes: (c) => (
    <>
      <line x1={9} y1={-2} x2={9} y2={38} className={`${c.line} ${c.t2}`} />
      <path d="M1 2 L9 10 L17 2 M1 20 L9 28 L17 20" className={`${c.line} ${c.t1} ${c.thick}`} />
      <line x1={27} y1={-2} x2={27} y2={38} className={`${c.line} ${c.t1}`} />
      <path d="M19 16 L27 8 L35 16 M19 34 L27 26 L35 34" className={`${c.line} ${c.t2} ${c.thick}`} />
    </>
  ),
}

export const PATTERNS: Record<PatternName, PatternSpec> = { seigaiha, asanoha, kikko, key, shippo, uroko, yagasuri }
