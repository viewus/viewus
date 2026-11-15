import { motion } from 'framer-motion'
import type { HTMLMotionProps } from 'framer-motion'
import { useTilt } from '../../hooks/useTilt'

type TiltBoxProps = HTMLMotionProps<'div'> & {
  as?: 'div' | 'li'
  maxDeg?: number
}

/** A motion element that tilts in 3D toward the mouse. */
export default function TiltBox({ as = 'div', maxDeg, style, ...rest }: TiltBoxProps) {
  const tilt = useTilt(maxDeg)
  const Comp = (as === 'li' ? motion.li : motion.div) as typeof motion.div
  return (
    <Comp
      {...rest}
      style={{ ...style, ...tilt.style }}
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
    />
  )
}
