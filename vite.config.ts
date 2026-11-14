import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages project page: https://viewus.github.io/viewus/
// If this repo is ever renamed to "<org>.github.io", change base to '/'.
//
// Build output goes to docs/, which is committed straight to `main` and
// served by GitHub Pages via Settings -> Pages -> Source: "main" / "docs".
// That specific folder choice is what GitHub Pages serves AT THE SITE ROOT
// (unlike a plain committed `dist/`, which would be served at /viewus/dist/).
export default defineConfig({
  base: '/viewus/',
  plugins: [react()],
  build: {
    outDir: 'docs',
    emptyOutDir: true,
    sourcemap: false,
  },
})
