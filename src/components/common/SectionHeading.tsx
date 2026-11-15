import { useContext } from 'react'
import { motion } from 'framer-motion'
import { HeadingLevelContext } from './headingLevel'
import styles from './SectionHeading.module.css'

interface SectionHeadingProps {
  eyebrow?: string
  title: string
  description?: string
  align?: 'left' | 'center'
}

export default function SectionHeading({ eyebrow, title, description, align = 'center' }: SectionHeadingProps) {
  const Tag = useContext(HeadingLevelContext)
  return (
    <motion.div
      className={`${styles.heading} ${align === 'center' ? styles.center : ''}`}
      initial={{ opacity: 0, y: 24, rotateX: 18, transformPerspective: 800 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, transformPerspective: 800 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
      <Tag className={styles.title}>{title}</Tag>
      {description && <p className={styles.description}>{description}</p>}
    </motion.div>
  )
}
