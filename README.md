# Passaro Production — versione Astro

Sito statico in Astro, pronto per Cloudflare Pages.
**Tutto il sito sta in un unico file:** `src/pages/index.astro` — dati dei video,
markup, CSS e JavaScript.

## Lavorarci in locale

```bash
cd passaro-astro && npm install && npm run dev
```

Si apre su `http://localhost:4321`. I video si riproducono correttamente perché
il server usa `http://`.

Per provare la versione finale come la vedrà il pubblico:

```bash
npm run build && npm run preview
```

## Pubblicare su Cloudflare Pages

Serve il codice su GitHub (o GitLab). Poi da Cloudflare:

**Workers & Pages → Create → Pages → Connect to Git**, scegli il repository e imposta:

| Campo | Valore |
|---|---|
| Framework preset | `Astro` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `passaro-astro` (solo se il repo contiene anche altre cartelle) |

Nient'altro. Non serve nessun adapter: il sito è completamente statico.

Se la build fallisce lamentando la versione di Node, aggiungi una variabile
d'ambiente `NODE_VERSION` con valore `20`.

Al primo deploy ottieni un indirizzo `*.pages.dev`. Da **Custom domains** puoi
collegare il tuo dominio. Dopo averlo fatto, cambia `site:` in `astro.config.mjs`
con l'indirizzo definitivo.

Ogni push sul branch principale ripubblica il sito da solo.

## Aggiungere o modificare i video

Tutto sta nell'array `FILMS`, in cima a `src/pages/index.astro`:

```js
const FILMS = [
  { id: 'vkaV-urzMhU', title: 'Il Flaneur pt.02', eyebrow: 'Cortometraggio', sub: '', ratio: 1.7778 },
];
```

- `id` — la parte finale del link YouTube (dopo `/shorts/`, `youtu.be/` o `?v=`)
- `eyebrow` — l'etichetta piccola sopra il titolo
- `sub` — sottotitolo, facoltativo
- `ratio` — larghezza ÷ altezza:

| `ratio` | Formato |
|---|---|
| `1.7778` | orizzontale 16:9 |
| `1` | quadrato 1:1 |
| `0.5625` | verticale 9:16 (Shorts) |

Il **primo** della lista è quello che appare in cima alla pagina. I primi dieci
formano la sezione "Top 10 di oggi", numerata automaticamente.

Le miniature arrivano da YouTube: non serve caricare immagini. Attenzione al
campo `ratio`, perché determina quale miniatura viene richiesta — per i 16:9 serve
`maxresdefault`, per gli altri formati `oardefault`. Se lo sbagli, YouTube
restituisce un riquadro grigio al posto del fotogramma.

## Differenza rispetto alla versione precedente

Le card non vengono più costruite da JavaScript: Astro le genera **durante la
build**, quindi arrivano al browser già come HTML. Titoli e miniature sono
leggibili dai motori di ricerca e la pagina compare prima. Il JavaScript serve
solo per le interazioni (player, frecce, ricerca, menu).

Anche la ricerca è cambiata di conseguenza: nasconde le card invece di
ricostruirle, così l'archivio resta sempre nel codice sorgente della pagina.

## Testi ancora da personalizzare

Nelle sezioni `editorial` (Studio) e `contact` (Contatti) di
`src/pages/index.astro` ci sono **testi generici di riempimento**: vanno
riscritti con i tuoi.

## Struttura

```
passaro-astro/
├── astro.config.mjs
├── package.json
├── public/
│   ├── _headers          regole di cache per Cloudflare
│   └── assets/logo.jpg
└── src/pages/index.astro  TUTTO il sito: dati, markup, CSS, JavaScript
```
