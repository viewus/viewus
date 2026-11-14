import type { ReactNode } from 'react'
import { Helmet } from 'react-helmet-async'
import Navbar from './Navbar'
import Footer from './Footer'
import MobileTabBar from './MobileTabBar'
import FloatingWhatsApp from './FloatingWhatsApp'
import ScrollToTopButton from './ScrollToTopButton'
import { site } from '../../data'
import styles from './PageLayout.module.css'

// With HashRouter, the server only ever sees this one URL — everything after
// "#" is resolved client-side, so this is the only correct canonical target.
const SITE_URL = 'https://viewus.github.io/viewus/'

interface PageLayoutProps {
  children: ReactNode
  title: string
  description: string
  noindex?: boolean
}

export default function PageLayout({ children, title, description, noindex = false }: PageLayoutProps) {
  const canonicalUrl = SITE_URL

  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    jobTitle: site.role,
    url: SITE_URL,
    email: `mailto:${site.email}`,
  }

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={canonicalUrl} />
        {noindex && <meta name="robots" content="noindex, nofollow" />}

        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:site_name" content={site.name} />
        <meta property="og:locale" content="en_US" />

        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />

        <script type="application/ld+json">{JSON.stringify(personSchema)}</script>
      </Helmet>
      <Navbar />
      <main className={styles.main}>{children}</main>
      <Footer />
      <MobileTabBar />
      <FloatingWhatsApp />
      <ScrollToTopButton />
    </>
  )
}
