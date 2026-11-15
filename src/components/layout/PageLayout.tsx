import type { ReactNode } from 'react'
import { Helmet } from 'react-helmet-async'
import { useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import MobileTabBar from './MobileTabBar'
import FloatingWhatsApp from './FloatingWhatsApp'
import ScrollToTopButton from './ScrollToTopButton'
import { site } from '../../data'
import styles from './PageLayout.module.css'

// Absolute site root, set per deploy target in vite.config.ts. Each route is
// also emitted as a real "<route>/index.html" file at build time, so the
// canonical for /about is "<SITE_URL>about/".
const SITE_URL = __SITE_URL__
const OG_IMAGE_URL = `${SITE_URL}og-image.png`

interface PageLayoutProps {
  children: ReactNode
  title: string
  description: string
  noindex?: boolean
}

export default function PageLayout({ children, title, description, noindex = false }: PageLayoutProps) {
  const { pathname } = useLocation()
  const routePath = pathname.replace(/^\/+|\/+$/g, '')
  const canonicalUrl = routePath ? `${SITE_URL}${routePath}/` : SITE_URL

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
        {noindex ? <meta name="robots" content="noindex, nofollow" /> : <link rel="canonical" href={canonicalUrl} />}

        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:site_name" content={site.name} />
        <meta property="og:locale" content="en_US" />
        <meta property="og:image" content={OG_IMAGE_URL} />
        <meta property="og:image:width" content="2400" />
        <meta property="og:image:height" content="1260" />
        <meta property="og:image:alt" content={title} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={OG_IMAGE_URL} />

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
