/* =========================================================
   PUBBLICA IL BLOG

   Si lancia con:  npm run blog

   Fa quattro cose, in quest'ordine, e si ferma alla prima che non
   torna invece di andare avanti e lasciarti un sito rotto:

     1. sistema le fotografie nuove: le converte in JPEG, le rimpicciolisce
        se sono enormi e dà loro un nome che il web digerisce, correggendo
        da sola i richiami dentro gli articoli
     2. controlla che nessun articolo sia rimasto al foglio di partenza
     3. ricostruisce il sito qui, per scoprire gli errori PRIMA di
        pubblicarli invece che dopo
     4. ti mostra cosa sta per uscire, chiede conferma, e manda tutto su
        GitHub: da li' il sito si rifa' da solo in un minuto

   La conferma non e' una formalita': un articolo pubblicato e' pubblico,
   e tornare indietro si puo' ma lo vede chi stava guardando.

   Va lanciato SUL TUO COMPUTER: le fotografie sono qui, e usa sips, che
   su un Mac c'e' gia' e non si installa.
   ========================================================= */

import { readdir, readFile, writeFile, rename, unlink, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { SEGNO_DA_CANCELLARE } from './nuovo-post.mjs';

const esegui = promisify(execFile);

const RADICE = fileURLToPath(new URL('../', import.meta.url));
const ARTICOLI = fileURLToPath(new URL('../src/blog/', import.meta.url));
const IMMAGINI = fileURLToPath(new URL('../src/blog/immagini/', import.meta.url));

const IMMAGINE = /\.(jpg|jpeg|png|webp|avif|tif|tiff|heic)$/i;
const NOME_BUONO = /^[a-z0-9][a-z0-9-]*\.(jpg|jpeg|png|webp|avif)$/;

const QUALITA = 82;
const LATO_MASSIMO = 1800;    // piu' larga di cosi' nessuno la vede mai
const SOGLIA_KB = 900;        // un JPEG sotto questo peso e' gia' a posto

const git = (...args) => esegui('git', args, { cwd: RADICE });

/* ---------------------------------------------------- 1. le fotografie */

function nomePulito(nome) {
  const punto = nome.lastIndexOf('.');
  const corpo = punto > 0 ? nome.slice(0, punto) : nome;
  const pulito = corpo
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50) || 'foto';
  return `${pulito}.jpg`;
}

async function sistemaLeFoto() {
  let dentro;
  try { dentro = await readdir(IMMAGINI); } catch { return []; }

  const foto = dentro.filter((n) => !n.startsWith('.') && IMMAGINE.test(n));
  const cambi = [];

  for (const nome of foto.sort()) {
    const kb = Math.round((await stat(IMMAGINI + nome)).size / 1024);
    const eJpegLeggera = /\.jpe?g$/i.test(nome) && kb <= SOGLIA_KB;

    /* Gia' a posto: nome pulito e peso ragionevole. Non si tocca.
       Ricomprimere un JPEG lo fa crescere invece di alleggerirlo. */
    if (NOME_BUONO.test(nome) && eJpegLeggera) continue;

    let nuovo = nomePulito(nome);
    let n = 2;
    while (nuovo !== nome && dentro.includes(nuovo)) nuovo = nomePulito(nome).replace(/\.jpg$/, `-${n++}.jpg`);

    if (eJpegLeggera) {
      /* Nome storto ma file gia' buono: basta rinominarlo. */
      await rename(IMMAGINI + nome, IMMAGINI + nuovo);
      console.log(`  ${nome}  ->  ${nuovo}   ${kb} KB, solo rinominata`);
    } else {
      /* Si scrive sempre su un file di passaggio e solo dopo si mette
         al suo posto. Quando il nome e' gia' pulito ma la foto pesa
         troppo, origine e destinazione sarebbero lo stesso file: sips
         leggerebbe mentre riscrive, e il risultato e' una foto rovinata. */
      const passaggio = `${IMMAGINI}.in-lavorazione-${nuovo}`;
      try {
        await esegui('sips', [
          '-s', 'format', 'jpeg',
          '-s', 'formatOptions', String(QUALITA),
          '-Z', String(LATO_MASSIMO),
          IMMAGINI + nome, '--out', passaggio,
        ]);
      } catch (e) {
        console.log(`  ${nome}  NON convertita (${e.message.split('\n')[0]}), la lascio dov'e'`);
        try { await unlink(passaggio); } catch {}
        continue;
      }
      await unlink(IMMAGINI + nome);
      await rename(passaggio, IMMAGINI + nuovo);
      const dopo = Math.round((await stat(IMMAGINI + nuovo)).size / 1024);
      console.log(`  ${nome}  ->  ${nuovo}   ${kb} KB diventano ${dopo} KB`);
    }

    if (!dentro.includes(nuovo)) dentro.push(nuovo);
    if (nuovo !== nome) cambi.push([nome, nuovo]);
  }

  return cambi;
}

/* Se una foto ha cambiato nome, l'articolo che la richiamava col nome
   vecchio mostrerebbe un buco. Si correggono i richiami invece di
   lasciare il guaio a chi scrive: il nome e' cambiato per decisione di
   questo programma, quindi tocca a lui rimediare. */
async function correggiRichiami(cambi, elenco) {
  if (!cambi.length) return;
  for (const nome of elenco) {
    const via = ARTICOLI + nome;
    let testo = await readFile(via, 'utf8');
    const prima = testo;
    for (const [vecchio, nuovo] of cambi) {
      /* La "a" con l'accento si puo' scrivere in due modi: un carattere
         solo, oppure la lettera piu' l'accento appiccicato. A vedersi
         sono identiche, per il computer no. sips salva i nomi di file
         nel secondo modo, la tastiera scrive nel primo: senza provarli
         tutti e due il richiamo dentro l'articolo non veniva corretto e
         al posto della foto restava un buco. */
      for (const forma of new Set([vecchio, vecchio.normalize('NFC'), vecchio.normalize('NFD')])) {
        testo = testo.split(forma).join(nuovo);
      }
    }
    if (testo !== prima) {
      await writeFile(via, testo);
      console.log(`  richiami aggiornati dentro ${nome}`);
    }
  }
}

/* ---------------------------------------------------- 2. gli articoli */

/* Controlla le foto richiamate dentro l'articolo.

   Serve perche' due errori molto facili NON fanno fallire la
   costruzione del sito, e quindi passerebbero:

     - uno spazio nel nome del file. Per le regole del Markdown un
       richiamo con uno spazio dentro non e' una foto: resta scritto
       in pagina tale e quale, parentesi comprese. Nessun errore,
       solo una riga di codice in mezzo all'articolo.
     - una foto richiamata e poi cancellata dalla cartella. Qui
       l'errore ci sarebbe, ma e' meglio dirlo con parole chiare
       prima di arrivare alla costruzione.

   Le righe rientrate di quattro spazi si saltano: sono gli esempi da
   copiare del foglio di partenza, non foto vere. */
function problemiNelleFoto(testo) {
  const problemi = [];
  for (const riga of testo.split('\n')) {
    if (/^(\s{4,}|\t)/.test(riga)) continue;

    for (const trovato of riga.matchAll(/!\[[^\]]*\]\(([^)]*)\)/g)) {
      /* Dentro le tonde c'e' l'indirizzo e, facoltativa, la didascalia
         fra virgolette: si tiene solo la prima parte. */
      const dentro = trovato[1].replace(/\s*(["'])[\s\S]*\1\s*$/, '').trim();
      if (!dentro) continue;

      if (/\s/.test(dentro)) {
        problemi.push(`"${dentro}" ha uno spazio nel nome: il Markdown non lo legge come foto`);
        continue;
      }
      if (dentro.startsWith('./immagini/')) {
        const via = ARTICOLI + dentro.slice(2);
        if (!existsSync(via)) problemi.push(`"${dentro}" non si trova in src/blog/immagini/`);
      }
    }
  }
  return problemi;
}

const campo = (testo, nome) => {
  const m = testo.match(new RegExp(`^${nome}:\\s*(.*)$`, 'm'));
  return m ? m[1].trim().replace(/^["']|["']$/g, '') : '';
};

async function leggiArticoli() {
  const nomi = (await readdir(ARTICOLI)).filter((n) => n.endsWith('.md')).sort().reverse();
  const lista = [];
  for (const nome of nomi) {
    const testo = await readFile(ARTICOLI + nome, 'utf8');
    lista.push({
      nome,
      titolo: campo(testo, 'titolo') || '(senza titolo)',
      bozza: /^bozza:\s*true\s*$/m.test(testo),
      daFinire: testo.includes(SEGNO_DA_CANCELLARE),
      problemi: problemiNelleFoto(testo),
    });
  }
  return lista;
}

/* ---------------------------------------------------- corpo */

async function principale() {
  console.log('\n1. Fotografie');
  const cambi = await sistemaLeFoto();
  if (!cambi.length) console.log('   niente da sistemare');

  const articoli = await leggiArticoli();
  await correggiRichiami(cambi, articoli.map((a) => a.nome));

  console.log('\n2. Articoli');
  if (!articoli.length) {
    console.log('   non ce n\'e\' nessuno. Se ne scrive uno con  npm run post');
    return;
  }

  const incompiuti = articoli.filter((a) => a.daFinire);
  if (incompiuti.length) {
    console.log('\n   Questi sono ancora il foglio di partenza:\n');
    for (const a of incompiuti) console.log(`     src/blog/${a.nome}`);
    console.log('\n   Dentro c\'e\' ancora il promemoria con le istruzioni.');
    console.log('   Finisci di scrivere e cancella quelle righe, oppure, se');
    console.log('   non ti serve piu\', cancella il file. Poi rilancia.\n');
    return;
  }

  const rotti = articoli.filter((a) => a.problemi.length);
  if (rotti.length) {
    console.log('\n   Qualcosa non va nelle fotografie:\n');
    for (const a of rotti) {
      console.log(`     src/blog/${a.nome}`);
      for (const p of a.problemi) console.log(`       ${p}`);
    }
    console.log('\n   Sistema questi richiami e rilancia. Non pubblico niente.\n');
    process.exitCode = 1;
    return;
  }

  const online = articoli.filter((a) => !a.bozza);
  const cassetto = articoli.filter((a) => a.bozza);
  for (const a of online) console.log(`   ONLINE   ${a.titolo}`);
  for (const a of cassetto) console.log(`   bozza    ${a.titolo}   (resta sul tuo computer)`);

  console.log('\n3. Prova di costruzione');
  try {
    await esegui('npm', ['run', 'build'], { cwd: RADICE, maxBuffer: 1024 * 1024 * 40 });
    console.log('   il sito si costruisce senza errori');
  } catch (e) {
    const testo = `${e.stdout || ''}\n${e.stderr || ''}`;
    const righe = testo.split('\n').filter((r) => r.trim()).slice(-14);
    console.log('   NON si costruisce, quindi non pubblico niente.\n');
    console.log(righe.map((r) => `   ${r}`).join('\n'));
    console.log('\n   Di solito e\' la scheda in cima a un articolo: una riga');
    console.log('   scritta storta, o una foto richiamata che non esiste.\n');
    process.exitCode = 1;
    return;
  }

  console.log('\n4. Pubblicazione');
  await git('add', 'src/blog');
  const { stdout: pronti } = await git('diff', '--cached', '--name-only', '--', 'src/blog');
  if (!pronti.trim()) {
    console.log('   non e\' cambiato niente da pubblicare.\n');
    return;
  }

  console.log(`   ${pronti.trim().split('\n').length} file da mandare online:`);
  for (const f of pronti.trim().split('\n')) console.log(`     ${f}`);

  const domanda = createInterface({ input: stdin, output: stdout });
  const risposta = (await domanda.question('\n   Pubblico? [s/N] ')).trim().toLowerCase();
  domanda.close();

  if (risposta !== 's' && risposta !== 'si' && risposta !== 'sì') {
    console.log('\n   Lasciato com\'e\'. Gli articoli restano qui, pronti.');
    console.log('   Per annullare anche la preparazione:  git restore --staged src/blog\n');
    return;
  }

  const quanti = online.length;
  await git('commit', '-m', `Aggiorna il blog (${quanti} ${quanti === 1 ? 'articolo' : 'articoli'})`,
            '-m', 'Commit automatico di "npm run blog".');
  await git('push');
  console.log('\n   Pubblicato. Il sito si ricostruisce da solo, ci vuole un minuto.\n');
}

principale().catch(async (e) => {
  const msg = (e.stderr || e.stdout || e.message || '').split('\n').filter(Boolean).slice(-3).join(' / ');
  console.error(`\nERRORE: ${msg}`);
  console.error('Gli articoli sono al loro posto in src/blog/: non si e\' perso niente.\n');
  process.exit(1);
});
