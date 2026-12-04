/* =========================================================
   IL FLUSSO DEL BLOG (RSS)

   Un file che i lettori di notizie leggono per accorgersi da soli
   quando pubblichi qualcosa, senza che nessuno debba ripassare dal
   sito. Costa trenta righe e non va mai piu' aggiornato a mano.

   Scritto a mano invece che con una libreria: e' XML semplice, e in
   un progetto che si ricostruisce da solo ogni dipendenza in meno
   e' un guasto in meno.
   ========================================================= */

import { articoli } from '../../data/blog.js';

/* In XML cinque caratteri vanno protetti, altrimenti un'apostrofo o
   una "e commerciale" dentro un titolo rompe tutto il file. */
const prot = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export async function GET(context) {
  const elenco = (await articoli()).filter((a) => !a.data.bozza);
  const casa = context.site ? context.site.origin : 'https://passaro-production.pages.dev';

  const voci = elenco
    .map((a) => {
      const indirizzo = `${casa}/blog/${a.id}/`;
      return `    <item>
      <title>${prot(a.data.titolo)}</title>
      <link>${indirizzo}</link>
      <guid isPermaLink="true">${indirizzo}</guid>
      <pubDate>${a.data.data.toUTCString()}</pubDate>
      <description>${prot(a.data.sommario)}</description>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Blog — Passaro Production</title>
    <link>${casa}/blog/</link>
    <description>Diari di lavorazione, appunti di mestiere, fotografia.</description>
    <language>it-IT</language>
${voci}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
