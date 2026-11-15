import type { PointerEvent } from 'react'
import { useMotionValue, useSpring } from 'framer-motion'

/** 3D tilt toward the mouse. The angle is scaled down for large elements so
 *  their edges never swing further than a small card's would. */
export function useTilt(maxDeg = 10) {
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const rotateX = useSpring(rx, { stiffness: 200, damping: 18 })
  const rotateY = useSpring(ry, { stiffness: 200, damping: 18 })

  function onPointerMove(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    const max = maxDeg * Math.min(1, 320 / Math.max(rect.width, rect.height))
    ry.set(px * max * 2)
    rx.set(-py * max * 2)
  }

  function onPointerLeave() {
    rx.set(0)
    ry.set(0)
  }

  return {
    style: { rotateX, rotateY, transformPerspective: 900 },
    onPointerMove,
    onPointerLeave,
  }
}
