import { defineConfig } from 'astro/config';

// GitHub Pages serves a project site from /<repo>/; set BASE_PATH to that (the deploy workflow does it for you).
export default defineConfig({
  site: process.env.SITE_URL,
  base: process.env.BASE_PATH ?? '/',
  output: 'static',
  vite: { build: { sourcemap: false } },
});
