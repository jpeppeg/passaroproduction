import { defineConfig } from 'astro/config';
import { didascalie } from './src/plugins/didascalie.mjs';

// Sito statico: Cloudflare Pages serve direttamente la cartella dist/,
// non serve nessun adapter.
export default defineConfig({
  // Il dominio vero, comprato il 6 dicembre 2026. Da qui escono gli indirizzi
  // assoluti: le anteprime dei link su WhatsApp e sui social, e il feed del
  // blog. L'indirizzo pages.dev continua a funzionare lo stesso.
  site: 'https://passaroproduction.it',
  build: {
    inlineStylesheets: 'auto',
  },
  markdown: {
    // Trasforma le foto degli articoli in foto con didascalia sotto.
    rehypePlugins: [didascalie],
  },
});
