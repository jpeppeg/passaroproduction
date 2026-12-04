import { defineConfig } from 'astro/config';
import { didascalie } from './src/plugins/didascalie.mjs';

// Sito statico: Cloudflare Pages serve direttamente la cartella dist/,
// non serve nessun adapter.
export default defineConfig({
  site: 'https://passaro-production.pages.dev',
  build: {
    inlineStylesheets: 'auto',
  },
  markdown: {
    // Trasforma le foto degli articoli in foto con didascalia sotto.
    rehypePlugins: [didascalie],
  },
});
