/* =========================================================
   Dati condivisi fra le pagine del sito.
   ---------------------------------------------------------
   PER AGGIUNGERE UN VIDEO: aggiungi un oggetto a FILMS.
     id      -> l'ID YouTube (la parte dopo /shorts/ o ?v=)
     title   -> il titolo mostrato
     eyebrow -> etichetta piccola sopra il titolo (opzionale)
     sub     -> sottotitolo / descrizione breve (opzionale)
     ratio   -> larghezza diviso altezza del video:
                  1       quadrato 1:1
                  0.5625  verticale 9:16 (Shorts)
                  1.7778  orizzontale 16:9
   Il primo della lista e' quello che parte in cima alla home.
   ========================================================= */

export const FILMS = [
  { id: 'VDKpKipOzGE', title: 'Dopo di LUI',       eyebrow: 'Vite',            sub: '', ratio: 1.7778 },
  { id: 'i94Uz55KDoI', title: 'Lerici',           eyebrow: 'Frammenti',      sub: '', ratio: 1.7778 },
  { id: 'mYeS_I-ip_A', title: 'Armen Agop',       eyebrow: 'Biennale Venezia', sub: '', ratio: 1.7778 },
  { id: 'DVPIOJl-NAQ', title: 'Il Flaneur pt.01', eyebrow: 'Cortometraggio', sub: '', ratio: 1.7778 },
  { id: 'vkaV-urzMhU', title: 'Il Flaneur pt.02', eyebrow: 'Cortometraggio', sub: '', ratio: 1.7778 },
  { id: 'ZAyb5q0P3gg', title: 'Il Flaneur pt.03', eyebrow: 'Cortometraggio', sub: '', ratio: 1.7778 },
  { id: 'dP7Z6fe8ZmY', title: 'Il Flaneur pt.04', eyebrow: 'Cortometraggio', sub: '', ratio: 1.7778 },
  { id: 'j_qfKA9K01M', title: 'Roma',             eyebrow: 'Frammenti',      sub: '', ratio: 1.7778 },
  { id: 'VVhXygKJsMU', title: 'La Trappola',      eyebrow: '',               sub: '', ratio: 1 },
  { id: 'jY_ud0PCIqk', title: 'La Lezione',       eyebrow: '',               sub: '', ratio: 1 },
];

export const SOCIAL = {
  youtube: 'https://www.youtube.com/@Jpeppeg',
  instagram: 'https://www.instagram.com/jpeppeg/',
  email: 'giuseppepassarofoto@gmail.com',
};

/* Voci del menu: usate sia dalla barra in alto sia dal menu a tutto schermo.
   `id` serve solo a evidenziare la voce della pagina corrente. */
export const NAV = [
  { id: 'lavori',     testo: 'Cineteca',    href: '/#lavori' },
  { id: 'archivio',   testo: 'Archivio',    href: '/#tutti' },
  { id: 'fotografie', testo: 'Rullino',     href: '/fotografie' },
  { id: 'studio',     testo: 'Studio',      href: '/#studio' },
  { id: 'contatti',   testo: 'Contatti',    href: '/#contatti' },
];

export const ratioOf = (f) => (Number(f.ratio) > 0 ? Number(f.ratio) : 1);
export const isWide = (f) => ratioOf(f) > 1.4;

/* Quale miniatura chiedere a YouTube dipende dal formato del video:
   - 16:9  -> hq720 e' il fotogramma pieno 1280x720 ed e' disponibile SUBITO
             dopo il caricamento, mentre maxresdefault a volte manca per ore
             sui video appena pubblicati (e oardefault non esiste affatto:
             YouTube risponde con un placeholder grigio 120x90);
   - quadrati/verticali -> oardefault e' l'unico col formato originale. */
export const thumbUrl = (f) =>
  `https://i.ytimg.com/vi/${f.id}/${isWide(f) ? 'hq720' : 'oardefault'}.jpg`;
