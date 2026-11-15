import { site } from '../data'

/**
 * Google Tag Manager is injected into <head> at build time from
 * site.json → analytics.gtmId (see vite.config.ts). GTM sees the first page
 * load itself; this pushes a page_view for every in-app route change after it,
 * since client-side navigation doesn't reload the page.
 */

declare global {
  interface Window {
    dataLayer?: unknown[]
  }
}

const enabled = Boolean(site.analytics?.gtmId)
let isFirstView = true

export function trackPageview(path: string) {
  if (!enabled) return
  if (isFirstView) {
    isFirstView = false
    return
  }
  // Let the new page set its <title> (react-helmet) before reporting it.
  window.setTimeout(() => {
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({
      event: 'page_view',
      page_path: path,
      page_location: window.location.href,
      page_title: document.title,
    })
  }, 50)
}
