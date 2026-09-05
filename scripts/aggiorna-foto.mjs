/* =========================================================
   AGGIUNGE AL SITO LE FOTOGRAFIE NUOVE

   Guarda dentro src/foto/, trova i file che non seguono ancora la
   convenzione dei nomi, li prepara per il web e li rinomina in coda
   all'elenco.

   Cosa fa a ciascuno:
     - lo converte in JPEG se non lo e' gia'
     - lo rinomina 36-still.jpg, 37-still.jpg e cosi' via
     - mette l'originale in originali-foto/, che resta sul tuo computer
       e non entra nel sito ne' in git

   La conversione non e' un vezzo: una foto esportata in PNG da un
   programma di montaggio pesa 24 MB, la stessa in JPEG ne pesa uno
   scarso. Sul sito non cambia nulla, perche' Astro genera comunque le
   versioni ridotte, ma un file da 24 MB entrerebbe in git per sempre e
   ce lo porteremmo dietro a ogni copia del progetto.

   Si lancia con:      npm run foto
   E per pubblicare:   npm run foto:pubblica

   Va lanciato SUL TUO COMPUTER, non da GitHub: le fotografie arrivano
   qui, e un'azione remota non puo' vedere la tua cartella. Usa sips,
   che c'e' su ogni Mac e non richiede di installare niente.
   ========================================================= */

import { readdir, rename, mkdir, stat } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const esegui = promisify(execFile);

const CARTELLA = fileURLToPath(new URL('../src/foto/', import.meta.url));
const ARCHIVIO = fileURLToPath(new URL('../originali-foto/', import.meta.url));

/* I nomi che il sito si aspetta: due cifre, un trattino, una parola. Il
   numero decide l'ordine, e non viene mostrato da nessuna parte. */
const GIA_A_POSTO = /^\d{2,}-[a-z]+\.(jpg|jpeg|png|webp|avif)$/i;
const IMMAGINE = /\.(jpg|jpeg|png|webp|avif|tif|tiff|heic)$/i;

const QUALITA = 82;          // resa buona, peso ragionevole
const LATO_MASSIMO = 3840;   // oltre questo non serve a niente sul web

async function principale() {
  const tutti = (await readdir(CARTELLA)).filter((n) => !n.startsWith('.'));
  const immagini = tutti.filter((n) => IMMAGINE.test(n));
  const daSistemare = immagini.filter((n) => !GIA_A_POSTO.test(n));

  console.log(`nella cartella: ${immagini.length} immagini, ${daSistemare.length} da sistemare\n`);

  if (!daSistemare.length) {
    console.log('Nessuna fotografia nuova: non c\'e\' niente da fare.');
    return;
  }

  /* Il prossimo numero libero, letto da quelle gia' a posto: cosi' le
     nuove vanno in coda e non scavalcano l'ordine che hai deciso. */
  let prossimo = immagini
    .filter((n) => GIA_A_POSTO.test(n))
    .reduce((massimo, n) => Math.max(massimo, parseInt(n, 10) || 0), 0) + 1;

  await mkdir(ARCHIVIO, { recursive: true });

  for (const nome of daSistemare.sort()) {
    const origine = CARTELLA + nome;
    const numero = String(prossimo).padStart(2, '0');
    const destinazione = `${CARTELLA}${numero}-still.jpg`;

    const primaKB = Math.round((await stat(origine)).size / 1024);

    /* sips converte e ridimensiona in un colpo solo. -Z tocca solo le
       immagini piu' grandi del limite, le altre le lascia stare. */
    try {
      await esegui('sips', [
        '-s', 'format', 'jpeg',
        '-s', 'formatOptions', String(QUALITA),
        '-Z', String(LATO_MASSIMO),
        origine, '--out', destinazione,
      ]);
    } catch (e) {
      console.log(`  ${nome}  NON CONVERTITA (${e.message.split('\n')[0]}), la lascio dov'e'`);
      continue;
    }

    const dopoKB = Math.round((await stat(destinazione)).size / 1024);
    await rename(origine, ARCHIVIO + nome);

    const risparmio = primaKB > 0 ? Math.round(100 - (dopoKB / primaKB) * 100) : 0;
    console.log(`  ${nome}`);
    console.log(`     -> ${numero}-still.jpg   ${primaKB} KB diventano ${dopoKB} KB (${risparmio}% in meno)`);
    prossimo++;
  }

  console.log(`\nOriginali messi da parte in originali-foto/, che resta sul tuo computer.`);
  console.log(`Ricostruisci il sito per vederle: npm run build`);
}

principale().catch((e) => {
  console.error(`\nERRORE: ${e.message}`);
  process.exit(1);
});
