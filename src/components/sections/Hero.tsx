import { lazy, Suspense } from 'react'
import { motion } from 'framer-motion'
import { site, stats } from '../../data'
import Container from '../common/Container'
import SmartLink from '../common/SmartLink'
import AnimatedCounter from '../common/AnimatedCounter'
import TiltBox from '../common/TiltBox'
import SectionPattern from '../common/SectionPattern'
import styles from './Hero.module.css'

const HeroScene = lazy(() => import('../three/HeroScene'))

export default function Hero() {
  return (
    <section id="home" className={styles.hero}>
      <SectionPattern name="seigaiha" />
      <Container className={styles.top}>
        <div className={styles.inner}>
          <motion.span
            className={styles.eyebrow}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {site.hero.eyebrow}
          </motion.span>

          <motion.h1
            className={styles.headline}
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
          >
            {site.hero.headline}
          </motion.h1>

          <motion.p
            className={styles.description}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16 }}
          >
            {site.hero.description}
          </motion.p>

          <motion.div
            className={styles.ctaRow}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24 }}
          >
            <SmartLink href={site.hero.primaryCta.href} variant="primary">
              {site.hero.primaryCta.label}
            </SmartLink>
            <SmartLink href={site.hero.secondaryCta.href} variant="secondary">
              {site.hero.secondaryCta.label}
            </SmartLink>
            <SmartLink href={site.hero.tertiaryCta.href} variant="ghost">
              {site.hero.tertiaryCta.label}
            </SmartLink>
          </motion.div>
        </div>

        <motion.div
          className={styles.scene}
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <Suspense fallback={null}>
            <HeroScene />
          </Suspense>
        </motion.div>
      </Container>

      <motion.div
        className={styles.bento}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.34 }}
      >
        <Container>
          <div className={styles.bentoGrid}>
            <TiltBox className={`${styles.tile} ${styles.tagline}`}>
              <p>{site.about.summary}</p>
            </TiltBox>
            {stats.slice(0, 3).map((stat, i) => (
              <TiltBox key={stat.label} className={`${styles.tile} ${styles.statTile} ${styles[`stat${i + 1}`]}`}>
                <span className={styles.statValue}>
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </span>
                <span className={styles.statLabel}>{stat.label}</span>
              </TiltBox>
            ))}
          </div>
        </Container>
      </motion.div>
    </section>
  )
}
