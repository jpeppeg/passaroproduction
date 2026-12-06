/* =========================================================
   LA MAPPA DEL SITO PER GOOGLE (sitemap.xml)

   L'elenco di tutte le pagine che Google deve conoscere, con la data
   dell'ultima modifica. Senza, Google trova gli articoli solo se
   qualcuno li collega da fuori, e un articolo nuovo puo' restare
   invisibile per settimane. Si aggiorna da solo a ogni build: le
   bozze non ci finiscono mai, la pagina di prova /pannello nemmeno.

   Si consegna una volta sola a Google Search Console; da li' in poi
   Google torna a leggerla da solo.
   ========================================================= */

import { articoli } from '../data/blog.js';

export async function GET(context) {
  const casa = context.site ? context.site.origin : 'https://passaroproduction.it';
  const elenco = (await articoli()).filter((a) => !a.data.bozza);
  const oggi = new Date().toISOString().slice(0, 10);
  const ultimoArticolo = elenco[0] ? elenco[0].data.data.toISOString().slice(0, 10) : oggi;

  const pagine = [
    { loc: `${casa}/`, lastmod: oggi },
    { loc: `${casa}/fotografie/`, lastmod: oggi },
    { loc: `${casa}/blog/`, lastmod: ultimoArticolo },
    ...elenco.map((a) => ({
      loc: `${casa}/blog/${a.id}/`,
      lastmod: a.data.data.toISOString().slice(0, 10),
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pagine.map((p) => `  <url><loc>${p.loc}</loc><lastmod>${p.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
