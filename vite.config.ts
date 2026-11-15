import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import pages from './src/data/pages.json'
import site from './src/data/site.json'

// Asset paths are relative (base './'), so the same build works from any folder.
// Targets only differ in the absolute site URL used for SEO (canonical, sitemap, OG).
const TARGETS = {
  default: { siteUrl: 'https://viewus.github.io/viewus/' },
  root: { siteUrl: 'https://viewus.github.io/' },
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function withMeta(html: string, title: string, description: string) {
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${escapeHtml(description)}$2`)
}

/**
 * Emits SEO files and real HTML entry points for every route, so GitHub Pages
 * answers /about/, /services/ ... with 200 (not 404) and crawlers can index them:
 *  - <slug>/index.html  copy of index.html with "../" asset paths + page title/description
 *  - 404.html           fallback for unknown URLs (absolute asset paths, noindex)
 *  - sitemap.xml        home + every route
/** Injects the Google Tag Manager snippet into <head> when site.json has an analytics.gtmId. */
function googleTagManager(gtmId: string): Plugin {
  return {
    name: 'google-tag-manager',
    transformIndexHtml() {
      if (!/^GTM-[A-Z0-9]+$/.test(gtmId)) return []
      return [
        {
          tag: 'script',
          attrs: { async: true, src: `https://www.googletagmanager.com/gtm.js?id=${gtmId}` },
          injectTo: 'head-prepend',
        },
        {
          tag: 'script',
          children: `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
    `,
          injectTo: 'head-prepend',
        },
      ]
    },
  }
}

/**
 * Emits SEO files and real HTML entry points for every route, so GitHub Pages
 * answers /about/, /services/ ... with 200 (not 404) and crawlers can index them:
 *  - <slug>/index.html  copy of index.html with "../" asset paths + page title/description
 *  - 404.html           fallback for unknown URLs (absolute asset paths, noindex)
 *  - sitemap.xml        home + every route
 *  - robots.txt
 */
function seoFiles(siteUrl: string): Plugin {
  return {
    name: 'seo-files',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const indexAsset = bundle['index.html']
      if (!indexAsset || indexAsset.type !== 'asset') return
      const indexHtml = String(indexAsset.source)

      for (const page of pages) {
        this.emitFile({
          type: 'asset',
          fileName: `${page.slug}/index.html`,
          source: withMeta(indexHtml.replace(/="\.\//g, '="../'), `${page.title} — ${site.name}`, page.description),
        })
      }

      const basePath = siteUrl.replace(/^https?:\/\/[^/]+/, '')
      this.emitFile({
        type: 'asset',
        fileName: '404.html',
        source: withMeta(
          indexHtml.replace(/="\.\//g, `="${basePath}`),
          `Page Not Found — ${site.name}`,
          "The page you're looking for doesn't exist.",
        ).replace('</head>', '  <meta name="robots" content="noindex" />\n  </head>'),
      })

      const today = new Date().toISOString().slice(0, 10)
      const urls = [
        { loc: siteUrl, priority: '1.0' },
        ...pages.map((p) => ({ loc: `${siteUrl}${p.slug}/`, priority: '0.8' })),
      ]
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source:
          '<?xml version="1.0" encoding="UTF-8"?>\n' +
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          urls
            .map(
              (u) =>
                `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${u.priority}</priority>\n  </url>\n`,
            )
            .join('') +
          '</urlset>\n',
      })

      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}sitemap.xml\n`,
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const target = mode === 'root' ? TARGETS.root : TARGETS.default
  return {
    base: './',
    plugins: [react(), googleTagManager(site.analytics?.gtmId ?? ''), seoFiles(target.siteUrl)],
    define: { __SITE_URL__: JSON.stringify(target.siteUrl) },
    build: {
      outDir: 'docs',
      emptyOutDir: true,
      sourcemap: false,
      chunkSizeWarningLimit: 900,
    },
  }
})
