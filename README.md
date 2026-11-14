# Akhilesh Ravuri — Freelance Web Developer Portfolio

A personal portfolio and client-facing application for **Akhilesh Ravuri**, a freelance web developer. The site presents services, technical skills, and a direct way to get hired — built with React, TypeScript, and Vite, and deployed on GitHub Pages.

## Tech stack

- React 18 + TypeScript + Vite
- `react-router-dom` (`HashRouter`) — the server only ever needs to serve one URL, so direct links and page refreshes always work on GitHub Pages
- `framer-motion` for scroll/entrance animations and the cursor-reactive hero background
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

## Analytics (optional)

Copy `.env.example` to `.env` and set a Google Analytics 4 Measurement ID to enable tracking:

```
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

If left unset, no analytics script is loaded at all.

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

### Base path

`vite.config.ts` sets `base: '/viewus/'`, matching this repo's current GitHub Pages URL (`https://viewus.github.io/viewus/`). If the repo is ever renamed to `viewus.github.io` (so the site serves at the domain root), change `base` to `'/'` and update the hardcoded `/viewus/` references in `index.html`, `public/robots.txt`, `public/sitemap.xml`, and `SITE_URL` in `src/components/layout/PageLayout.tsx`.

## Notes

- Routing uses `HashRouter` specifically so that hitting the URL directly, or refreshing the page, always works on GitHub Pages — the server only ever sees `/viewus/`, and anything after `#` is resolved entirely client-side.
- `docs/` is the real deployed output and **is** committed. A plain `dist/` is gitignored — it only appears if someone runs a bare `vite build` without this project's `outDir` override.
