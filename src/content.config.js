/* =========================================================
   GLI ARTICOLI DEL BLOG

   Ogni articolo e' un file di testo dentro src/blog/, scritto in
   Markdown: un modo di scrivere dove il grassetto si fa con due
   asterischi e un titolo con un cancelletto. Niente codice.

   In cima a ogni file c'e' una scheda fra due righe di trattini:
   titolo, data, occhiello, sommario. Quella scheda e' l'unica parte
   che deve stare in ordine, ed e' il motivo di questo file: qui si
   dichiara cosa puo' esserci dentro, cosi' se un giorno scrivi
   "dta" invece di "data" il sito te lo dice subito invece di
   pubblicare un articolo senza data.

   Non si lancia e non si apre mai: lo legge Astro da solo.
   ========================================================= */

import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({
    pattern: '*.md',
    base: './src/blog',

    /* L'indirizzo dell'articolo non porta la data: il file si chiama
       2026-10-12-la-biennale.md perche' cosi' in cartella gli articoli
       stanno in ordine di tempo, ma l'indirizzo diventa
       /blog/la-biennale/, che e' piu' facile da dire al telefono. */
    generateId: ({ entry }) =>
      entry
        .replace(/\.md$/i, '')
        .replace(/^.*\//, '')
        .replace(/^\d{4}-\d{2}-\d{2}-/, ''),
  }),

  schema: ({ image }) =>
    z.object({
      titolo: z.string(),
      data: z.coerce.date(),

      /* L'occhiello e' la rigolina sopra il titolo: "Diario di bordo",
         "Set", "Fotografia". Sui giornali serve a dire di che reparto
         e' l'articolo prima ancora che tu legga il titolo. */
      occhiello: z.string().default(''),

      /* Il sommario e' il paragrafo in grande sotto al titolo, quello
         che convince a leggere il resto. Compare anche in apertura di
         blog, sotto al titolo dell'articolo in evidenza. */
      sommario: z.string().default(''),

      autore: z.string().default('Giuseppe Passaro'),

      /* La copertina e' facoltativa: senza, l'articolo esce lo stesso,
         solo in forma di solo testo. image() non e' un dettaglio
         tecnico: fa ridimensionare la foto da Astro, cosi' chi apre il
         blog da telefono non si scarica un file da otto megabyte. */
      /* nullable perche' nel foglio di partenza la riga "copertina:" c'e'
         ma e' vuota, e una riga vuota in YAML non vale "assente": vale
         "niente". Senza, un articolo senza copertina non si costruiva. */
      copertina: image().nullable().optional(),
      didascalia: z.string().default(''),

      /* Con bozza: true l'articolo si vede mentre lavori in locale ma
         NON finisce sul sito. E' il cassetto: si scrive oggi, si
         pubblica quando e' pronto. */
      bozza: z.boolean().default(false),

      /* racconto: true impagina l'articolo come i racconti fotografici
         (Miracoli, Personaggi, Il primo bottone): la copertina grande su
         nero, senza scritte, e sotto il titolo, sempre su nero. */
      racconto: z.boolean().default(false),

      /* inEvidenza: true tiene l'articolo in apertura del blog, in grande,
         anche quando ne escono di piu' recenti (6/12, Peppe: «metti questo
         in prima pagina perche' e' molto bello»). Se sono due, vince il
         piu' recente. */
      inEvidenza: z.boolean().default(false),

      /* La frase finale, da sola su una fascia nera dopo l'ultimo
         paragrafo: e' l'ultima slide dei racconti. */
      chiusura: z.string().default(''),

      /* Una nota piccola in fondo, dopo la chiusura: da dove viene il
         pezzo, chi ha fatto le foto. Una riga vuota fa un a capo. */
      nota: z.string().default(''),

      /* I crediti delle foto, uno per riga, in fondo alla pagina sotto il
         titoletto "Le immagini". Se la riga comincia col numero della
         tavola ("05 | Picasso, ..."), il numero esce piccolo a sinistra,
         come sotto la foto. */
      crediti: z.array(z.string()).default([]),

      /* ---- PER GOOGLE (tutti facoltativi) ----
         Il titolo sul sito puo' essere corto e poetico ("La fila"), ma
         chi cerca scrive "tesina storia dell'arte": il titolo blu nei
         risultati di Google e le due righe grigie sotto si scrivono qui,
         con le parole che la gente digita davvero. Senza, si usano
         titolo e sommario. */
      titoloRicerca: z.string().default(''),
      descrizioneRicerca: z.string().default(''),
      paroleChiave: z.array(z.string()).default([]),
    }),
});

export const collections = { blog };
