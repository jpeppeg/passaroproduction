import { defineConfig } from 'astro/config';

// Sito statico: Cloudflare Pages serve direttamente la cartella dist/,
// non serve nessun adapter.
export default defineConfig({
  site: 'https://passaro-production.pages.dev',
  build: {
    inlineStylesheets: 'auto',
  },
});
