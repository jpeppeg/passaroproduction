/* =========================================================
   CREA UN ARTICOLO NUOVO DEL BLOG

   Si lancia con:   npm run post
   oppure gia' col titolo:   npm run post -- "La Biennale, da dentro"

   Prepara il file con la scheda in cima gia' compilata, lo apre
   nell'editor di testo e ti dice dove mettere le fotografie. Da li' in
   poi si scrive e basta.

   Il nome del file porta la data davanti (2026-10-12-la-biennale.md)
   perche' cosi' in cartella gli articoli stanno in ordine di tempo.
   L'indirizzo sul sito invece la data non ce l'ha: diventa
   /blog/la-biennale/, che e' piu' facile da dire a voce.

   Quando l'articolo e' pronto si pubblica con:   npm run blog
   ========================================================= */

import { writeFile, readdir } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { pathToFileURL } from 'node:url';

const esegui = promisify(execFile);
const CARTELLA = fileURLToPath(new URL('../src/blog/', import.meta.url));

/* La frase che il programma di pubblicazione cerca per capire che
   l'articolo e' ancora il foglio bianco di partenza. Se la trova si
   ferma, cosi' non finisce online la guida al posto dell'articolo. */
export const SEGNO_DA_CANCELLARE = 'Da qui in giu\' e\' un promemoria';

/* Dal titolo all'indirizzo: via gli accenti, via la punteggiatura,
   gli spazi diventano trattini. "Perche' giro in 4:3" -> perche-giro-in-4-3 */
function indirizzabile(testo) {
  return String(testo)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')      // toglie gli accenti dalle lettere
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'articolo';
}

/* La data di oggi come la scrive il sito: 2026-10-12. Si usa il fuso
   locale e non quello di Greenwich, altrimenti un articolo scritto di
   sera in Italia uscirebbe datato al giorno prima. */
const oggi = () => new Date().toLocaleDateString('sv-SE');

async function principale() {
  let titolo = process.argv.slice(2).join(' ').trim();

  if (!titolo) {
    const domanda = createInterface({ input: stdin, output: stdout });
    titolo = (await domanda.question('\nTitolo dell\'articolo: ')).trim();
    domanda.close();
  }
  if (!titolo) {
    console.log('\nNiente titolo, niente articolo. Si riprova con  npm run post');
    return;
  }

  const data = oggi();
  const base = indirizzabile(titolo);

  /* Due articoli con lo stesso titolo avrebbero lo stesso indirizzo e
     uno coprirebbe l'altro: si numera il secondo. */
  const esistenti = (await readdir(CARTELLA)).filter((n) => n.endsWith('.md'));
  let nome = `${data}-${base}.md`;
  let n = 2;
  while (esistenti.includes(nome)) nome = `${data}-${base}-${n++}.md`;

  /* Le virgolette dentro il titolo romperebbero la scheda in cima:
     in YAML si raddoppiano. */
  const sicuro = titolo.replace(/"/g, '""');

  const modello = `---
titolo: "${sicuro}"
occhiello: "Diario di bordo"
data: ${data}
autore: "Giuseppe Passaro"
sommario: ""
copertina:
didascalia: ""
bozza: false
---

Scrivi qui. Una riga vuota separa un paragrafo dall'altro.

${SEGNO_DA_CANCELLARE}: cancellalo quando hai finito di scrivere,
perche' finche' c'e' il sito non si lascia pubblicare.

## Un titolo di paragrafo si fa con due cancelletti

Il **grassetto** si fa con due asterischi, il *corsivo* con uno.
Un [collegamento](https://example.com) si scrive cosi'.

- un elenco si fa con il trattino
- una riga per voce

> Una frase staccata, in grande, si fa con la parentesi angolare.

Per una fotografia: mettila nella cartella src/blog/immagini/ e poi
copia questa riga mettendoci il nome del tuo file:

    ![cosa si vede nella foto](./immagini/nome-del-file.jpg "La didascalia stampata sotto")

Il testo fra parentesi quadre lo legge ad alta voce chi non vede.
Quello fra virgolette e' la didascalia che si stampa sotto la foto.

La COPERTINA e' la foto grande in cima e nell'elenco del blog. Si mette
nella riga "copertina:" della scheda qui sopra, cosi':

    copertina: ./immagini/nome-del-file.jpg
`;

  await writeFile(CARTELLA + nome, modello);

  console.log(`\n  Creato  src/blog/${nome}`);
  console.log(`  Sara'   /blog/${nome.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '')}/`);
  console.log(`\n  Le fotografie vanno in  src/blog/immagini/`);
  console.log(`  Quando e' pronto:       npm run blog`);
  console.log(`  Per vederlo prima:      npm run dev\n`);

  /* -t apre con l'editor di testo di sistema invece che col programma
     associato ai .md, che su un Mac appena uscito dalla scatola non
     c'e'. Se fallisce non e' un guaio: il file e' gia' scritto. */
  try { await esegui('open', ['-t', CARTELLA + nome]); } catch {}
}

/* Questo file viene anche LETTO da pubblica-blog.mjs, che gli chiede
   la frase qui sopra. Senza questo controllo bastava quella lettura per
   far partire la creazione di un articolo nuovo: si parte solo quando il
   programma viene lanciato davvero, non quando qualcuno lo importa. */
const lanciatoDavvero =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (lanciatoDavvero) {
  principale().catch((e) => {
    console.error(`\nERRORE: ${e.message}`);
    process.exit(1);
  });
}
