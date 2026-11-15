import siteJson from './site.json'
import navJson from './nav.json'
import servicesJson from './services.json'
import techStackJson from './techStack.json'
import processJson from './process.json'
import statsJson from './stats.json'
import pagesJson from './pages.json'

import type {
  SiteConfig,
  NavItem,
  ServiceCategory,
  TechCategory,
  ProcessStep,
  Stat,
  PageMeta,
} from '../types/content'

export const site = siteJson as SiteConfig
export const nav = navJson as NavItem[]
export const services = servicesJson as ServiceCategory[]
export const techStack = techStackJson as TechCategory[]
export const process = processJson as ProcessStep[]
export const stats = statsJson as Stat[]
export const pages = pagesJson as PageMeta[]
