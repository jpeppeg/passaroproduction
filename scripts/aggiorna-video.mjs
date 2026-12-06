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
import { AGGIUNTI } from '../src/data/ritocchi.js';

const CANALE = 'UCR7kmMAIaszGhiWfahXqJ_w';   // @PassaroProduction
const USCITA = new URL('../src/data/video.json', import.meta.url);

/* Due cose diverse, che prima avevo confuso.

   IL FORMATO del riquadro viene dalla famiglia "original aspect ratio"
   (oardefault, oar1, oar2): sono i fotogrammi col formato VERO del video,
   e per un verticale o un quadrato sono l'unico modo di saperlo. Non
   esistono per tutti i video, e per i 16:9 YouTube risponde con un
   francobollo grigio invece di un errore: per questo sotto si scartano le
   immagini troppo piccole invece di fidarsi del codice di risposta.

   L'IMMAGINE da mostrare invece sta su maxresdefault, perche' e' li' che
   finisce la copertina scelta a mano su YouTube. La famiglia oar resta il
   fotogramma estratto automaticamente e NON cambia quando cambi copertina:
   preferirla, come facevo prima, voleva dire ignorare la copertina.

   E i due formati vanno d'accordo: una copertina verticale viene impaginata
   da YouTube dentro un 16:9, con ai lati una versione sfocata di se stessa.
   In un riquadro 9:16 il ritaglio al centro butta via quelle fasce e lascia
   esattamente la copertina. */
const VARIANTI_FORMATO = ['oardefault', 'oar1', 'oar2'];
const VARIANTI_IMMAGINE = ['maxresdefault', 'hq720', 'sddefault', 'hqdefault'];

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

async function scarica(id, variante) {
  const url = `https://i.ytimg.com/vi/${id}/${variante}.jpg`;
  let r;
  try { r = await prendi(url); } catch { return null; }
  if (!r) return null;
  const buffer = await r.arrayBuffer();
  if (buffer.byteLength < BYTE_MINIMI) return null;
  const m = misuraJpeg(buffer);
  if (!m) return null;
  if (m.larghezza < LATO_MINIMO || m.altezza < LATO_MINIMO) return null;
  return {
    url,
    variante,
    misura: `${m.larghezza}x${m.altezza}`,
    ratio: Number((m.larghezza / m.altezza).toFixed(4)),
  };
}

async function trovaAnteprima(id) {
  /* Prima il formato, dalla famiglia oar. Se nessuna risponde il video e'
     16:9, ed e' il caso piu' comune. */
  let formato = null;
  for (const v of VARIANTI_FORMATO) {
    formato = await scarica(id, v);
    if (formato) break;
  }

  /* Poi l'immagine da mostrare: la copertina. */
  let immagine = null;
  for (const v of VARIANTI_IMMAGINE) {
    immagine = await scarica(id, v);
    if (immagine) break;
  }

  /* Se la copertina non si trova si usa il fotogramma della famiglia oar,
     che a quel punto e' meglio di niente. */
  const scelta = immagine || formato;
  if (!scelta) return null;

  return {
    thumb: scelta.url,
    ratio: formato ? formato.ratio : scelta.ratio,
    misura: scelta.misura,
    variante: scelta.variante,
    formatoDa: formato ? formato.variante : scelta.variante,
  };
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
    console.log(`  ${v.id}  ${a.variante.padEnd(14)} ${a.misura.padEnd(11)} rapporto ${String(a.ratio).padEnd(7)} (da ${a.formatoDa.padEnd(11)})  ${v.titoloYouTube}`);
    await attendi(250);            // gentilezza verso YouTube
  }

  /* Gli AGGIUNTI stanno su un altro canale, quindi il feed non li porta:
     i loro ID arrivano da ritocchi.js. Il formato e la copertina si
     risolvono nello stesso modo, cosi' cambiando copertina su YouTube si
     aggiornano anche loro. Prima erano scritti a mano e non si muovevano
     mai. */
  const extra = [];
  if (AGGIUNTI.length) console.log('\nvideo di altri canali, da ritocchi.js:');
  for (const v of AGGIUNTI) {
    const a = await trovaAnteprima(v.id);
    if (!a) {
      console.log(`  ${v.id}  ANTEPRIMA NON TROVATA, salto`);
      continue;
    }
    extra.push({ id: v.id, ratio: a.ratio, thumb: a.thumb });
    console.log(`  ${v.id}  ${a.variante.padEnd(14)} ${a.misura.padEnd(11)} rapporto ${String(a.ratio).padEnd(7)} (da ${a.formatoDa.padEnd(11)})`);
    await attendi(250);
  }

  if (!video.length) throw new Error('nessun video con anteprima: non riscrivo il file');

  /* Il feed pubblico di YouTube restituisce solo gli ULTIMI QUINDICI
     video. Finche' il canale ne aveva quindici andava bene; al
     sedicesimo caricamento il piu' vecchio sparisce dal feed, e se qui
     si riscrivesse l'elenco da zero sparirebbe anche dal sito, senza
     che nessuno se ne accorga. E' successo il 6 dicembre 2026
     pubblicando "Fragile": era uscito "il Flaneur | Cortometraggio
     pt.02".

     Quindi il feed non sostituisce l'elenco: lo aggiorna. I video che
     il feed non nomina piu' restano come sono, in fondo e in ordine di
     data.

     Conseguenza da sapere: un video tolto da YouTube non sparisce piu'
     da solo. Per levarlo si mette il suo ID in ESCLUSI dentro
     ritocchi.js, che e' il posto fatto apposta. */
  let precedenti = [];
  try {
    const giaScritto = JSON.parse(await readFile(USCITA, 'utf8'));
    precedenti = Array.isArray(giaScritto?.video) ? giaScritto.video : [];
  } catch {}

  const nelFeed = new Set(video.map((v) => v.id));
  const superstiti = precedenti.filter((v) => v && v.id && !nelFeed.has(v.id));
  if (superstiti.length) {
    console.log(`\ntenuti ${superstiti.length} video usciti dal feed (il feed ne da' solo 15):`);
    for (const v of superstiti) console.log(`  ${v.id}  ${v.titoloYouTube}`);
  }

  const tutti = [...video, ...superstiti]
    .sort((a, b) => String(b.pubblicato || '').localeCompare(String(a.pubblicato || '')));

  const nuovo = {
    canale: CANALE,
    aggiornato: new Date().toISOString(),
    video: tutti,
    extra,
  };

  /* Si riscrive solo se e' cambiato qualcosa che conta. La data di
     aggiornamento non conta: senza questo controllo l'automa farebbe un
     commit al giorno anche quando non e' cambiato nulla. */
  let vecchio = null;
  try { vecchio = JSON.parse(await readFile(USCITA, 'utf8')); } catch {}
  const senzaData = (o) => JSON.stringify({ canale: o?.canale, video: o?.video, extra: o?.extra });
  if (vecchio && senzaData(vecchio) === senzaData(nuovo)) {
    console.log('\nnessuna novita: il file resta com\'e\'');
    return;
  }

  await writeFile(USCITA, JSON.stringify(nuovo, null, 2) + '\n');
  console.log(`\nscritto src/data/video.json con ${tutti.length} video`);
}

principale().catch((e) => {
  console.error(`\nERRORE: ${e.message}`);
  console.error('Il file NON e\' stato toccato: il sito continua con l\'elenco di prima.');
  process.exit(1);
});
