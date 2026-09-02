/* =========================================================
   AGGIORNA L'ELENCO DEI VIDEO DAL CANALE YOUTUBE

   Legge il feed pubblico del canale, per ogni video trova l'anteprima
   giusta e il formato, e riscrive src/data/video.json.

   Non tocca src/data/ritocchi.js: quello e' il file scritto a mano, dove
   stanno le esclusioni e le correzioni di titolo o formato. Qui dentro
   finiscono solo i fatti come li dichiara YouTube.

   Il sito NON chiama la rete quando si costruisce: legge il JSON. Cosi'
   una build non puo' rompersi perche' YouTube e' lento o ha cambiato
   qualcosa, e ogni modifica dell'elenco resta visibile in git.

   Si lancia con:  npm run video
   ========================================================= */

import { writeFile, readFile } from 'node:fs/promises';

const CANALE = 'UCR7kmMAIaszGhiWfahXqJ_w';   // @PassaroProduction
const USCITA = new URL('../src/data/video.json', import.meta.url);

/* Le varianti di anteprima, in ordine di preferenza. Le prime tre sono la
   famiglia "original aspect ratio": hanno il formato VERO del video, che per
   un verticale o un quadrato e' l'unico modo di non ritrovarsi il fotogramma
   incorniciato dentro un 16:9. Non esistono per tutti i video, e per i 16:9
   YouTube risponde con un francobollo grigio invece di un errore: per questo
   sotto si scartano le immagini troppo piccole invece di fidarsi del codice
   di risposta. */
const VARIANTI = ['oardefault', 'oar1', 'oar2', 'maxresdefault', 'hq720', 'sddefault', 'hqdefault'];

const BYTE_MINIMI = 3000;    // sotto questa soglia e' un errore o un segnaposto
const LATO_MINIMO = 200;     // px: scarta i francobolli grigi 120x90

/* ---------------------------------------------------------- utilita' */

const attendi = (ms) => new Promise((r) => setTimeout(r, ms));

async function prendi(url, opzioni = {}) {
  for (let tentativo = 1; tentativo <= 3; tentativo++) {
    try {
      const r = await fetch(url, { redirect: 'follow', ...opzioni });
      if (r.ok) return r;
      if (r.status === 404) return null;          // non esiste: inutile insistere
      throw new Error(`stato ${r.status}`);
    } catch (e) {
      if (tentativo === 3) throw new Error(`${url} -> ${e.message}`);
      await attendi(tentativo * 800);
    }
  }
}

/* Legge larghezza e altezza di un JPEG dai suoi marcatori, senza librerie:
   in un ambiente di automazione ogni dipendenza in meno e' un guasto in
   meno. Si cerca il marcatore SOF, che porta le dimensioni. */
function misuraJpeg(buffer) {
  const b = new Uint8Array(buffer);
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;     // non e' un JPEG
  let i = 2;
  while (i < b.length - 9) {
    if (b[i] !== 0xff) { i++; continue; }
    const tipo = b[i + 1];
    // SOF0..SOF3, SOF5..SOF7, SOF9..SOF11, SOF13..SOF15
    const isSOF = (tipo >= 0xc0 && tipo <= 0xcf) && tipo !== 0xc4 && tipo !== 0xc8 && tipo !== 0xcc;
    if (isSOF) {
      const altezza = (b[i + 5] << 8) | b[i + 6];
      const larghezza = (b[i + 7] << 8) | b[i + 8];
      if (larghezza > 0 && altezza > 0) return { larghezza, altezza };
      return null;
    }
    const lunghezza = (b[i + 2] << 8) | b[i + 3];
    if (lunghezza < 2) return null;
    i += 2 + lunghezza;
  }
  return null;
}

/* ---------------------------------------------------------- il feed */

async function leggiFeed() {
  const r = await prendi(`https://www.youtube.com/feeds/videos.xml?channel_id=${CANALE}`);
  if (!r) throw new Error('il feed del canale non risponde');
  const xml = await r.text();

  const voci = [];
  for (const blocco of xml.split('<entry>').slice(1)) {
    const id = blocco.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
    const titolo = blocco.match(/<title>([^<]*)<\/title>/)?.[1];
    const data = blocco.match(/<published>([^<]+)<\/published>/)?.[1];
    if (id && titolo) voci.push({ id, titoloYouTube: sciogli(titolo), pubblicato: (data || '').slice(0, 10) });
  }
  if (!voci.length) throw new Error('il feed non contiene video: formato cambiato?');
  return voci;
}

const sciogli = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
   .replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();

/* ---------------------------------------------------------- anteprime

   Sonda le varianti e tiene la prima immagine vera. Le dimensioni servono
   a due cose insieme: dicono se l'immagine e' buona e danno il FORMATO del
   video, che e' proprio quello che serve al player. Ricavarlo dall'anteprima
   invece che dall'HTML della pagina di YouTube e' molto piu' solido: le
   dimensioni di un JPEG non cambiano quando YouTube rifa il sito. */

async function trovaAnteprima(id) {
  for (const variante of VARIANTI) {
    const url = `https://i.ytimg.com/vi/${id}/${variante}.jpg`;
    let r;
    try { r = await prendi(url); } catch { r = null; }
    if (!r) continue;
    const buffer = await r.arrayBuffer();
    if (buffer.byteLength < BYTE_MINIMI) continue;
    const misura = misuraJpeg(buffer);
    if (!misura) continue;
    if (misura.larghezza < LATO_MINIMO || misura.altezza < LATO_MINIMO) continue;
    return {
      thumb: url,
      ratio: Number((misura.larghezza / misura.altezza).toFixed(4)),
      misura: `${misura.larghezza}x${misura.altezza}`,
      variante,
    };
  }
  return null;
}

/* ---------------------------------------------------------- corpo */

async function principale() {
  console.log(`canale ${CANALE}`);
  const voci = await leggiFeed();
  console.log(`il feed elenca ${voci.length} video\n`);

  const video = [];
  for (const v of voci) {
    const a = await trovaAnteprima(v.id);
    if (!a) {
      console.log(`  ${v.id}  ANTEPRIMA NON TROVATA, salto: ${v.titoloYouTube}`);
      continue;
    }
    video.push({
      id: v.id,
      titoloYouTube: v.titoloYouTube,
      pubblicato: v.pubblicato,
      ratio: a.ratio,
      thumb: a.thumb,
    });
    console.log(`  ${v.id}  ${a.variante.padEnd(14)} ${a.misura.padEnd(11)} rapporto ${a.ratio}  ${v.titoloYouTube}`);
    await attendi(250);            // gentilezza verso YouTube
  }

  if (!video.length) throw new Error('nessun video con anteprima: non riscrivo il file');

  const nuovo = {
    canale: CANALE,
    aggiornato: new Date().toISOString(),
    video,
  };

  /* Si riscrive solo se e' cambiato qualcosa che conta. La data di
     aggiornamento non conta: senza questo controllo l'automa farebbe un
     commit al giorno anche quando non e' cambiato nulla. */
  let vecchio = null;
  try { vecchio = JSON.parse(await readFile(USCITA, 'utf8')); } catch {}
  const senzaData = (o) => JSON.stringify({ canale: o?.canale, video: o?.video });
  if (vecchio && senzaData(vecchio) === senzaData(nuovo)) {
    console.log('\nnessuna novita: il file resta com\'e\'');
    return;
  }

  await writeFile(USCITA, JSON.stringify(nuovo, null, 2) + '\n');
  console.log(`\nscritto src/data/video.json con ${video.length} video`);
}

principale().catch((e) => {
  console.error(`\nERRORE: ${e.message}`);
  console.error('Il file NON e\' stato toccato: il sito continua con l\'elenco di prima.');
  process.exit(1);
});
