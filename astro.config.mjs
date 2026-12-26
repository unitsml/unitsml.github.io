import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import remarkUnitsdbStats from './scripts/remark-unitsdb-stats.mjs';

// Redirect-only routes that should not be advertised in the sitemap.
const SITEMAP_EXCLUDED_PATHS = new Set([
  '/404/',
  '/404',
  '/unitsdb/',
  '/tos/',
  '/blog/2025-03-15-unitsdb-10/',
  '/blog/2025-05-21-unitsdb-20/',
]);

export default defineConfig({
  integrations: [
    vue(),
    mdx(),
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname;
        if (path.startsWith('/unitsdb/')) return false;
        return !SITEMAP_EXCLUDED_PATHS.has(path);
      },
    }),
  ],
  site: 'https://unitsml.org',
  base: '/',
  outDir: './dist',
  publicDir: './public',
  markdown: {
    remarkPlugins: [remarkUnitsdbStats],
    shikiConfig: {
      theme: 'github-dark',
      wrap: true
    }
  },
  legacy: {
    collectionsBackwardsCompat: true
  },
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      exclude: ['fsevents']
    }
  }
});
