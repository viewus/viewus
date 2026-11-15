# Akhilesh Ravuri — Software Developer Portfolio

A personal portfolio and client-facing application for **Akhilesh Ravuri**, a software developer available for freelance projects. The site presents services, technical skills, and a direct way to get hired — built with React, TypeScript, and Vite, and deployed on GitHub Pages.

## Tech stack

- React 18 + TypeScript + Vite
- `react-router-dom` (`BrowserRouter`) — clean, crawlable URLs: `/`, `/about/`, `/services/`, `/technologies/`, `/process/`, `/contact/`
- `three` + `@react-three/fiber` for the 3D hero scene (lazy-loaded into its own chunk, so it never delays first paint; static when the visitor prefers reduced motion)
- `framer-motion` for scroll/entrance animations (including the 3D flip-in on cards and headings)
- `react-icons` for technology and contact icons
- `react-helmet-async` for per-page SEO metadata (title, canonical, Open Graph, Twitter Card, JSON-LD)
- Plain CSS Modules (no CSS framework), with a single flat "ink & paper" design-token system — no gradients, no glassmorphism/blur

## All content lives in JSON — edit here, not in components

Everything on the site (bio, services, tech stack, process steps, stats) is data-driven from `src/data/*.json`. To update the site's content you should almost never need to touch a `.tsx` file:

| File | Controls |
|---|---|
| `src/data/site.json` | Name, role, hero copy, About text, highlights, contact email/WhatsApp |
| `src/data/nav.json` | Top navigation items (in-page anchors) |
| `src/data/services.json` | The service categories and their sub-items |
| `src/data/techStack.json` | Technology categories/icons (icon names must match an export from `react-icons/si`, `react-icons/fa`, or `react-icons/vsc` — see `TechStack.tsx` for the current icon map) |
| `src/data/process.json` | The "How I work" step-by-step timeline |
| `src/data/stats.json` | The animated counters in the hero |

Shapes for all of the above are typed in `src/types/content.ts`, so an invalid edit will fail the TypeScript build (`npm run build`) rather than silently breaking the page.

## Contact

The Contact section, footer, and the floating WhatsApp button all link directly to email and WhatsApp (no form, no backend) — both come from `site.json`'s `email` and `whatsapp` fields. The WhatsApp link includes a pre-filled opening message.

## Theming

A light/dark toggle lives in the nav. Light ("paper") is the default theme; dark is an inverted ink/paper palette. The chosen theme is remembered in `localStorage` and applied before first paint (via a small inline script in `index.html`) so there's no flash of the wrong theme. Both palettes are defined once as CSS custom properties in `src/styles/variables.css`.

## Analytics (Google Tag Manager)

The GTM container ID lives in `src/data/site.json`:

```json
"analytics": { "gtmId": "GTM-MJXL7L8Z" }
```

At build time the GTM snippet is added to the `<head>` of every generated page (home, each route, and `404.html`). Route changes inside the app push a `page_view` event (`page_path`, `page_location`, `page_title`) to the `dataLayer`, so GTM sees every page, not just the first load. Set `gtmId` to `""` to load no tracking at all.

## Local development

```bash
npm install
npm run dev       # start the dev server
npm run build     # type-check + production build to docs/
npm run preview   # serve the production build locally
```

## Deploying to GitHub Pages

The production build outputs to **`docs/`**, which is committed directly to `main` — there's no CI build step and no separate `gh-pages` branch.

```bash
npm run build     # writes to docs/
git add docs
git commit -m "Build for deploy"
git push
```

**One-time GitHub setting:** Settings → Pages → Source → "Deploy from a branch" → branch `main`, folder **`/docs`** (not `/ (root)`). The `/docs` folder option is what GitHub Pages serves at the site root — a plain committed `dist/` or `/ (root)` on `main` would instead be served nested under an extra path segment and 404 on every asset.

### Building for the `viewus.github.io` domain root

All asset paths are relative (`base: './'`), so a build works from **any** location — the domain root, a `/viewus/` sub-path, or a plain folder. The two build commands only differ in the absolute URL used for SEO (canonical, Open Graph, `robots.txt`, `sitemap.xml`):

```bash
npm run build        # SEO URLs -> https://viewus.github.io/viewus/   (output: docs/)
npm run build:root   # SEO URLs -> https://viewus.github.io/          (output: dist-root/)
```

To publish the `viewus.github.io` repo, copy the **contents** of `dist-root/` into that repo's root, commit, and push. Its Pages source should be `main` → `/ (root)`. When copying over an older build, delete the old `assets/` files first; the build gives every file a new hashed name, so stale files would otherwise pile up.

## Notes

- Routes are listed in `src/data/pages.json` (slug, title, description). At build time `vite.config.ts` writes a real `<slug>/index.html` for each one (with its own title and description), so opening `/about/` directly or refreshing returns a normal page, not a GitHub 404. Adding a page = add an entry there and a matching section in `src/pages/SectionPage.tsx`.
- A `404.html` is generated for unknown URLs; it loads the app, which shows the custom "page not found" screen (marked `noindex`).
- `robots.txt` and `sitemap.xml` are generated at build time (in `vite.config.ts`), not kept in `public/`, so they always carry the right URL for the build target. The sitemap lists the home page and every route.
- `docs/` is the real deployed output and **is** committed. A plain `dist/` is gitignored — it only appears if someone runs a bare `vite build` without this project's `outDir` override.
