import { useEffect, useId, useRef } from 'react'
import type { CSSProperties } from 'react'
import { PATTERNS } from './patterns'
import type { PatternName } from './patterns'
import styles from './SectionPattern.module.css'

function Layer({ id, name, variant }: { id: string; name: PatternName; variant: 'base' | 'accent' }) {
  const spec = PATTERNS[name]
  return (
    <svg className={`${styles.svg} ${styles[variant]}`}>
      <defs>
        <pattern id={id} width={spec.w} height={spec.h} patternUnits="userSpaceOnUse">
          {spec.shapes(styles)}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}

/** A drifting traditional pattern behind a section's content, with a coloured
 *  version revealed around the cursor. The section must establish a stacking
 *  context (see `main > section` in base.css). */
export default function SectionPattern({ name }: { name: PatternName }) {
  const ref = useRef<HTMLDivElement>(null)
  const uid = useId().replace(/:/g, '')
  const spec = PATTERNS[name]

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let pointer: { x: number; y: number } | null = null

    function update() {
      if (!pointer || !el) return
      const rect = el.getBoundingClientRect()
      el.style.setProperty('--spot-x', `${pointer.x - rect.left}px`)
      el.style.setProperty('--spot-y', `${pointer.y - rect.top}px`)
      // Parallax offset: -1..1 from the section's centre, clamped.
      const clamp = (v: number) => Math.max(-1, Math.min(1, v))
      el.style.setProperty('--px', `${clamp((pointer.x - rect.left) / rect.width - 0.5) * 2}`)
      el.style.setProperty('--py', `${clamp((pointer.y - rect.top) / rect.height - 0.5) * 2}`)
    }
    function handleMove(e: MouseEvent) {
      pointer = { x: e.clientX, y: e.clientY }
      update()
    }

    window.addEventListener('mousemove', handleMove, { passive: true })
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('scroll', update)
    }
  }, [])

  const motion = {
    '--dx': `${spec.dx}px`,
    '--dy': `${spec.dy}px`,
    '--duration': `${spec.duration}s`,
  } as CSSProperties

  return (
    <div ref={ref} className={styles.root} aria-hidden="true">
      <div className={styles.layer} style={{ opacity: spec.baseOpacity }}>
        <div className={styles.parallax}>
          <div className={styles.drift} style={motion}>
            <Layer id={`${uid}-base`} name={name} variant="base" />
          </div>
        </div>
      </div>
      <div className={`${styles.layer} ${styles.reveal}`} style={{ opacity: spec.revealOpacity }}>
        <div className={styles.parallax}>
          <div className={styles.drift} style={motion}>
            <Layer id={`${uid}-accent`} name={name} variant="accent" />
          </div>
        </div>
      </div>
    </div>
  )
}
