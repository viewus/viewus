import type { ComponentType } from 'react'
import PageLayout from '../components/layout/PageLayout'
import { HeadingLevelContext } from '../components/common/headingLevel'
import About from '../components/sections/About'
import Services from '../components/sections/Services'
import TechStack from '../components/sections/TechStack'
import Process from '../components/sections/Process'
import Contact from '../components/sections/Contact'
import { pages, site } from '../data'
import type { PageSlug } from '../types/content'

const SECTIONS: Record<PageSlug, ComponentType> = {
  about: About,
  services: Services,
  technologies: TechStack,
  process: Process,
  contact: Contact,
}

/** A standalone route (/about, /services, ...) showing one section, with its own title and description. */
export default function SectionPage({ slug }: { slug: PageSlug }) {
  const meta = pages.find((p) => p.slug === slug)!
  const Section = SECTIONS[slug]
  return (
    <PageLayout title={`${meta.title} — ${site.name}`} description={meta.description}>
      <HeadingLevelContext.Provider value="h1">
        <Section />
      </HeadingLevelContext.Provider>
    </PageLayout>
  )
}
