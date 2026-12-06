# Passaro Production — il sito

Sito statico in Astro, pubblicato su Cloudflare Pages all'indirizzo
`https://passaro-production.pages.dev`.

Tre pagine: la **Cineteca** con i video (`/`), il **Rullino** con le fotografie
(`/fotografie`) e il **Blog** (`/blog`).

Quasi tutto si aggiunge senza toccare il codice: i video arrivano da soli dal
canale YouTube, le fotografie basta trascinarle in una cartella, gli articoli
sono file di testo. Qui sotto, in ordine, come si fa ciascuna cosa.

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

## Pubblicare

Doppio clic su **«Pubblica su GitHub.command»**, nella cartella del sito.

Chiede nome utente e password: il nome utente è `jpeppeg`, e al posto
della password va il **token** (GitHub non accetta più le password per questa
operazione dall'agosto 2021). Mentre si incolla il token non compare niente a
schermo, nemmeno i pallini: è normale.

Il token si fa su `https://github.com/settings/tokens/new`, spuntando `repo` e
scegliendo *No expiration*. Il portachiavi del Mac se lo ricorda, quindi lo si
inserisce una volta sola finché non viene revocato.

Dopo l'invio, Cloudflare ricostruisce il sito da solo in un paio di minuti.
Non serve fare altro.

Se qualcosa va storto, il motivo esatto resta scritto in `ultimo-errore.log`.

## I video

L'elenco **si aggiorna da solo**. Un automa su GitHub legge una volta al giorno
il feed di @PassaroProduction e, se trova un video nuovo, riscrive
`src/data/video.json` e lo pubblica: il video compare sul sito senza che nessuno
tocchi niente (`.github/workflows/aggiorna-video.yml`).

Per farlo subito invece di aspettare il giro della notte:

```bash
npm run video
```

Il formato di ogni video e l'indirizzo della copertina **non si scrivono a
mano**: l'automa li ricava misurando l'anteprima vera. È più solido di
qualunque cosa dichiari la pagina di YouTube, e vuol dire che quando cambi
copertina su YouTube il sito se ne accorge.

Quello che invece decidi tu sta in **`src/data/ritocchi.js`**, che è scritto a
mano e che l'automa non tocca mai. Quattro elenchi:

| | A cosa serve |
|---|---|
| `ESCLUSI` | video del canale che NON devono comparire sul sito |
| `PRIMI` | video da tenere in cima, nell'ordine scritto lì |
| `RITOCCHI` | correzioni di titolo, etichetta o inquadratura di un singolo video |
| `AGGIUNTI` | video che stanno su un ALTRO canale, che l'automa non guarda |

Basta l'ID, cioè la parte dopo `youtu.be/` o dopo `?v=`. Ogni riga ha il nome
del video scritto accanto, così si capisce cosa si sta togliendo o rimettendo.

Il primo video dell'elenco è quello che accoglie chi apre il sito. I primi
dieci formano la sezione «Top 10 di oggi», che si rimescola ogni giorno.

## Le fotografie

Si trascinano i file dentro `src/foto/` e si lancia:

```bash
npm run foto
```

Li converte in JPEG se serve, li alleggerisce se sono enormi, li rinomina in
coda all'elenco e mette gli originali da parte in `originali-foto/`, che resta
sul tuo computer e non entra nel sito. Poi pubblica.

Per fermarsi prima di pubblicare: `npm run foto -- --solo-prepara`.

**La parola dopo il numero conta.** `53-still.jpg` vuol dire fotografia
singola, ed è il nome che lo script dà a tutte le foto nuove. Qualunque altra
parola marca una **serie**: le foto di fila che portano lo stesso nome restano
in fila anche dopo il rimescolamento del giorno, e mantengono il loro ordine.
È il caso di `53-fragile.jpg` … `67-fragile.jpg`, i quindici fotogrammi
dell'abaco, che sparpagliati non racconterebbero più niente. Per farne un'altra
basta rinominare i file.

Il Rullino rimescola una volta al giorno, non a ogni ricaricamento: il sorteggio
ha per seme la data, quindi l'ordine è lo stesso per tutti nella stessa giornata
e cambia a mezzanotte.

## Il blog

Due comandi, dal Terminale, dentro la cartella `passaro-astro`.

**Scrivere un articolo nuovo**

```bash
npm run post
```

Chiede il titolo, prepara il file in `src/blog/` con la scheda in cima già
compilata e lo apre nell'editor di testo. Da lì in poi si scrive e basta: una
riga vuota separa un paragrafo dall'altro, `**così**` fa il grassetto,
`## Così` fa un titolo di paragrafo. Dentro il file c'è un promemoria con tutti
gli esempi; va cancellato prima di pubblicare, e finché c'è il sito non si
lascia pubblicare apposta.

**Le fotografie** vanno nella cartella `src/blog/immagini/`, e si richiamano
dall'articolo così:

```
![cosa si vede nella foto](./immagini/nome-del-file.jpg "La didascalia sotto")
```

Il nome del file non importa come sia scritto: maiuscole, spazi e accenti
vengono sistemati al momento di pubblicare, e il richiamo dentro l'articolo
viene corretto di conseguenza. La **copertina** — la foto grande in cima e
nell'elenco — si mette nella riga `copertina:` della scheda in cima all'articolo.

**Vedere com'è venuto, prima di pubblicarlo**

```bash
npm run dev
```

e si apre `http://localhost:4321/blog/`. Qui si vedono anche gli articoli con
`bozza: true`, col bollino **Bozza**: sul sito pubblicato quelli non ci sono.
È il cassetto, per scrivere oggi e pubblicare quando si vuole.

I quattro articoli già presenti sono esempi scritti da Claude per mostrare come
viene impaginata la pagina, e restano in bozza: online il blog parte vuoto.

**Le slide, un'immagine alla volta**

Se la didascalia comincia con un numero e una sbarra, la foto diventa una
**slide**, come in PowerPoint: un riquadro grigio chiaro con la foto e, accanto
(o sotto, se la foto è molto larga), la sua frase scritta grande. Le slide si
alternano: foto a sinistra, poi a destra. I due asterischi fanno il grassetto.

```
![Le scatole](./immagini/brillo.jpg "13 | **Warhol**, 1964. Come quelle del supermercato.")
```

Un paragrafo che comincia con `»` diventa una slide di **sola scritta**, per
fare il punto:

```
» La differenza **non si vede più**.
```

Meglio una slide e poi il testo, non più immagini di fila. Nella scheda in cima
all'articolo ci sono altre righe facoltative:

- `racconto: true` mette la copertina a tutta larghezza e sotto il titolo, tutto
  sul bianco;
- `chiusura: "Non la storia dell'arte. **Le storie dell'arte.**"` è la frase
  finale, da sola su una slide;
- `crediti:` l'elenco dei crediti delle foto, uno per riga, col numero della
  slide (`"05 | Picasso, ... © Succession Picasso."`): esce in fondo alla pagina
  sotto «Le immagini»;
- `nota: "..."` è la riga piccola in fondo.

L'esempio completo è `src/blog/2026-12-06-la-morte-della-storia-dell-arte.md`.

**Farsi trovare su Google**

Il titolo sul sito può essere corto e poetico, ma chi cerca scrive altre parole.
Nella scheda dell'articolo si possono aggiungere:

- `titoloRicerca:` il titolo blu che compare nei risultati di Google;
- `descrizioneRicerca:` le due righe grigie sotto;
- `paroleChiave:` un elenco di parole che la gente digita davvero.

Il resto lo fa il sito da solo: l'indirizzo canonico, la scheda invisibile che
dice a Google che è un articolo e chi l'ha scritto, la mappa del sito
(`/sitemap.xml`, dove le bozze non finiscono mai) e `robots.txt`. Anche il nome
del file conta, perché diventa l'indirizzo: `la-morte-della-storia-dell-arte`
dice a Google di cosa parla la pagina. Se un indirizzo cambia dopo la
pubblicazione, il vecchio va rimandato al nuovo in `public/_redirects`.

La mappa del sito va consegnata **una volta sola** a Google Search Console
(`https://search.google.com/search-console`): si aggiunge il dominio, si
verifica con la riga che Google dà da incollare nei DNS di Cloudflare, e nella
voce *Sitemap* si scrive `sitemap.xml`. Da lì in poi Google torna a leggerla da
solo.

**Pubblicare**

```bash
npm run blog
```

Sistema le fotografie, controlla che non sia rimasto niente a metà, ricostruisce
il sito per scoprire gli errori prima di pubblicarli, mostra cosa sta per uscire
e chiede conferma. Dopo il sì manda tutto su GitHub e il sito si rifà da solo in
un minuto.

Se qualcosa non torna si ferma e dice cosa, senza pubblicare niente.

## Com'è fatto dentro

```
passaro-astro/
├── Pubblica su GitHub.command   doppio clic per pubblicare
├── astro.config.mjs
├── .github/workflows/           l'automa che aggiorna i video ogni giorno
├── scripts/                     i comandi: video, foto, post, blog
├── public/assets/               logo e immagini dello Studio
└── src/
    ├── pages/
    │   ├── index.astro          la Cineteca
    │   ├── fotografie.astro     il Rullino
    │   ├── blog/                elenco, articolo, feed RSS
    │   └── pannello.astro       pagina di prova, fuori dal menu
    ├── data/
    │   ├── video.json           GENERATO dall'automa: non scriverci
    │   ├── ritocchi.js          le tue scelte sui video: scritto a mano
    │   ├── sito.js              menu, social, elenco finito dei video
    │   └── blog.js              lettura e ordinamento degli articoli
    ├── foto/                    le fotografie del Rullino
    ├── blog/                    gli articoli, un file per articolo
    ├── components/              testata, piede, pannello rotante
    ├── styles/                  i fogli di stile
    └── plugins/                 didascalie e tavole delle foto degli articoli
```

Le schede dei video non vengono costruite dal browser: le genera Astro durante
la build, quindi arrivano già come HTML. Titoli e miniature sono leggibili dai
motori di ricerca e la pagina compare prima. Il JavaScript serve solo alle
interazioni: player, frecce, ricerca, menu.

## Se un giorno cambi indirizzo

Al primo deploy Cloudflare dà un indirizzo `*.pages.dev`. Da **Custom domains**
si collega un dominio tuo; fatto quello, va cambiato anche `site:` dentro
`astro.config.mjs`, perché è da lì che il sito costruisce gli indirizzi assoluti
per le anteprime sui social e per il feed RSS del blog.

Se una build su Cloudflare fallisce lamentando la versione di Node, si aggiunge
una variabile d'ambiente `NODE_VERSION` con valore `20`.
