/* =========================================================
   Dati condivisi fra le pagine del sito.
   ---------------------------------------------------------
   I VIDEO NON SI SCRIVONO PIU' QUI A MANO.

   L'elenco arriva da src/data/video.json, che lo prende dal feed del
   canale YouTube. Per aggiornarlo:  npm run video
   E comunque ci pensa l'automa da solo una volta al giorno.

   Per intervenire a mano c'e' src/data/ritocchi.js: esclusioni,
   correzioni di titolo, e i video che stanno su altri canali.

   Il titolo di YouTube viene spezzato sulle barre verticali:
     "Lerici | Frammenti"                    -> Lerici / Frammenti
     "Il Flaneur | Cortometraggio | pt.01"   -> Il Flaneur pt.01 / Cortometraggio
   Cosi' il sito segue i titoli che metti su YouTube senza che nessuno
   debba ricopiarli.
   ========================================================= */

import elenco from './video.json';
import { ESCLUSI, PRIMI, RITOCCHI, AGGIUNTI } from './ritocchi.js';

/* Spezza il titolo di YouTube in titolo ed etichetta. Con tre pezzi il
   secondo e' l'etichetta e il terzo torna attaccato al primo, che e' come
   sono scritti i titoli dei Flaneur. */
function dividiTitolo(intero) {
  const pezzi = String(intero || '').split('|').map((p) => p.trim()).filter(Boolean);
  if (!pezzi.length) return { title: '', eyebrow: '' };
  const title = pezzi.length >= 3 ? [pezzi[0], ...pezzi.slice(2)].join(' ') : pezzi[0];
  const eyebrow = pezzi.length >= 2 ? pezzi[1] : '';
  /* Su YouTube alcuni titoli iniziano minuscoli ("il Flaneur"): sul sito
     stanno accanto ad altri che iniziano maiuscoli, e la riga di card
     sembrerebbe sbagliata. */
  return { title: title.charAt(0).toUpperCase() + title.slice(1), eyebrow };
}

const daFeed = (elenco.video || [])
  .filter((v) => !ESCLUSI.includes(v.id))
  .map((v) => {
    const { title, eyebrow } = dividiTitolo(v.titoloYouTube);
    return {
      id: v.id,
      title,
      eyebrow,
      sub: '',
      ratio: v.ratio,
      thumb: v.thumb,
      pubblicato: v.pubblicato,
      ...(RITOCCHI[v.id] || {}),        // il ritocco a mano vince sempre
    };
  });

/* Per i video di altri canali il titolo lo decidi tu in ritocchi.js, mentre
   formato e copertina li ha risolti l'automa e stanno in video.json: si
   uniscono qui. Se l'automa non li ha ancora visti, il video resta fuori
   invece di comparire senza anteprima. */
const risolti = new Map((elenco.extra || []).map((v) => [v.id, v]));
const aMano = AGGIUNTI
  .filter((v) => !ESCLUSI.includes(v.id))
  .map((v) => ({ ...v, ...(risolti.get(v.id) || {}), ...(RITOCCHI[v.id] || {}) }))
  .filter((v) => v.thumb);

/* L'ordine di partenza e' quello del canale, dal piu' recente, e dopo i
   video tenuti a mano, che sono piu' vecchi. Poi i fissati risalgono in
   cima: cosi' chi apre il sito trova sempre il lavoro che hai scelto tu,
   e non l'ultimo che hai caricato. */
const tutti = [...daFeed, ...aMano];
const fissati = PRIMI.map((id) => tutti.find((v) => v.id === id)).filter(Boolean);

export const FILMS = [
  ...fissati,
  ...tutti.filter((v) => !fissati.includes(v)),
];

export const AGGIORNATO = elenco.aggiornato || null;

export const SOCIAL = {
  /* Il canale del sito, non quello personale: chi clicca "YouTube" in
     fondo si aspetta di trovare i lavori che ha appena visto qui, e
     quelli stanno su @PassaroProduction. Prima puntava a @Jpeppeg. */
  youtube: 'https://www.youtube.com/@PassaroProduction',
  instagram: 'https://www.instagram.com/jpeppeg/',
  linkedin: 'https://www.linkedin.com/in/giuseppe-passaro-939983409/',
  email: 'giuseppepassarofoto@gmail.com',
};

/* Voci del menu: usate sia dalla barra in alto sia dal menu a tutto schermo.
   `id` serve solo a evidenziare la voce della pagina corrente. */
export const NAV = [
  { id: 'lavori',     testo: 'Cineteca',    href: '/#lavori' },
  { id: 'archivio',   testo: 'Archivio',    href: '/#tutti' },
  { id: 'fotografie', testo: 'Rullino',     href: '/fotografie' },
  { id: 'blog',       testo: 'Blog',        href: '/blog' },
  { id: 'studio',     testo: 'Studio',      href: '/#studio' },
  { id: 'contatti',   testo: 'Contatti',    href: '/#contatti' },
];

export const ratioOf = (f) => (Number(f.ratio) > 0 ? Number(f.ratio) : 1);
export const isWide = (f) => ratioOf(f) > 1.4;

/* L'indirizzo dell'anteprima non si indovina piu' dal formato: e' l'automa
   che sonda le varianti e tiene quella che esiste davvero e che ha il
   formato giusto. Prima si scommetteva su oardefault per i verticali, e per
   un video verticale caricato di recente quella variante risponde 404: si
   sarebbe visto un buco al posto dell'anteprima. */
export const thumbUrl = (f) =>
  f.thumb || `https://i.ytimg.com/vi/${f.id}/${isWide(f) ? 'hq720' : 'oardefault'}.jpg`;
