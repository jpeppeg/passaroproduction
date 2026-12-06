/* =========================================================
   Funzioni di servizio per il blog.

   Stanno qui e non dentro le pagine perche' le usano in due:
   l'apertura del blog e la pagina del singolo articolo, e due copie
   della stessa funzione prima o poi diventano due funzioni diverse.
   ========================================================= */

import { getCollection } from 'astro:content';

/* Gli articoli dal piu' recente. In locale ci sono anche le bozze, col
   loro bollino; nel sito pubblicato no. E' questo che fa del campo
   "bozza" un cassetto vero: non basta non metterci il collegamento,
   l'articolo non deve proprio esistere online. */
export async function articoli() {
  const tutti = await getCollection('blog');
  return tutti
    .filter((a) => import.meta.env.DEV || !a.data.bozza)
    .sort((a, b) => b.data.data.getTime() - a.data.data.getTime());
}

/* Le date si leggono sempre all'ora italiana. Il sito lo costruisce un
   computer di Cloudflare che vive sull'ora di Londra: senza questa riga
   un post pubblicato a mezzanotte e mezza del 6 ottobre usciva datato
   5 ottobre (6/12: le date sono quelle dei suoi post, con l'ora). */
const ROMA = 'Europe/Rome';

/* 12 ottobre 2026 */
export const dataLunga = (d) =>
  new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: ROMA }).format(d);

/* 12 ott 2026 — per le schede, dove lo spazio e' poco */
export const dataCorta = (d) =>
  new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', year: 'numeric', timeZone: ROMA }).format(d);

/* Per l'attributo datetime del tag <time>: 2026-10-12 (lo svedese scrive
   le date proprio cosi', anno-mese-giorno) */
export const dataMacchina = (d) => new Intl.DateTimeFormat('sv-SE', { timeZone: ROMA }).format(d);

/* Lettura stimata. Duecento parole al minuto e' la media di lettura
   di un adulto su schermo; si arrotonda sempre per eccesso perche'
   "1 minuto" su un articolo da trenta secondi non offende nessuno,
   mentre il contrario si'. */
export function minutiDiLettura(testo) {
  const parole = String(testo || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(parole / 200));
}
