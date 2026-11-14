
ViewUs

## Deployment (important)

The production build outputs to `docs/`, which is committed directly to `main`. GitHub Pages must be set to serve from **main branch, `/docs` folder** (Settings → Pages → Source → Deploy from a branch → `main` → `/docs`) — not `/ (root)`, and not a separate `gh-pages` branch.

```bash
npm run build   # writes to docs/
git add docs
git commit -m "Build for deploy"
git push
```

If Pages is instead set to serve `main` from `/ (root)`, the site will 404 on every asset, because it'll look for files at `/viewus/docs/...` while the build expects `/viewus/...`.
