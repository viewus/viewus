import { FaEnvelope, FaWhatsapp } from 'react-icons/fa'
import { site } from '../../data'
import Container from '../common/Container'
import SectionHeading from '../common/SectionHeading'
import GlassCard from '../common/GlassCard'
import SectionPattern from '../common/SectionPattern'
import styles from './Contact.module.css'

export default function Contact() {
  return (
    <section id="contact" className={styles.section}>
      <SectionPattern name="yagasuri" />
      <Container>
        <SectionHeading
          eyebrow="Contact"
          title="Let's discuss your project"
          description="Tell me what you're building — email or WhatsApp works best, and I'll get back to you quickly."
        />

        <div className={styles.wrap}>
          <div className={styles.availability}>
            <span className={styles.dot} />
            Available for new projects
          </div>

          <div className={styles.grid}>
            <GlassCard className={styles.tile}>
              <a href={`mailto:${site.email}`} className={styles.tileLink}>
                <span className={styles.iconWrap}>
                  <FaEnvelope size={22} />
                </span>
                <span className={styles.tileBody}>
                  <span className={styles.tileLabel}>Email</span>
                  <span className={styles.tileValue}>{site.email}</span>
                </span>
              </a>
            </GlassCard>

            <GlassCard className={styles.tile} delay={0.08}>
              <a href={site.whatsapp} target="_blank" rel="noreferrer" className={styles.tileLink}>
                <span className={`${styles.iconWrap} ${styles.whatsappIcon}`}>
                  <FaWhatsapp size={22} />
                </span>
                <span className={styles.tileBody}>
                  <span className={styles.tileLabel}>WhatsApp</span>
                  <span className={styles.tileValue}>Message me directly</span>
                </span>
              </a>
            </GlassCard>
          </div>
        </div>
      </Container>
    </section>
  )
}
