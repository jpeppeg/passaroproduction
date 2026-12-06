/* =========================================================
   TRASFORMA LE IMMAGINI DEGLI ARTICOLI IN FOTO CON DIDASCALIA

   In Markdown una foto si scrive cosi':

     ![testo alternativo](./immagini/vicolo.jpg "La didascalia")

   Il testo fra virgolette e' il "titolo" dell'immagine, e un browser
   lo userebbe solo per il fumetto che compare passandoci sopra col
   mouse: su un telefono non si vedrebbe mai. Qui invece diventa la
   didascalia stampata sotto la foto, come su un giornale.

   Il testo fra parentesi quadre resta quello che legge ad alta voce
   chi naviga da non vedente, ed e' giusto che sia una cosa diversa:
   la didascalia commenta, il testo alternativo descrive.

   Tecnicamente: un paragrafo che contiene SOLO un'immagine diventa un
   <figure>. Il controllo e' stretto di proposito, cosi' una foto messa
   in mezzo a una frase resta dov'e' invece di spezzare il discorso.

   ---------------------------------------------------------
   LE TAVOLE, COME NEI RACCONTI FOTOGRAFICI

   Se la didascalia comincia con un numero e una sbarra, la foto
   diventa una TAVOLA: una fascia nera larga quanto lo schermo, la foto
   grande al centro e sotto il numero piccolo con la riga in corsivo,
   come le slide di Miracoli e Personaggi.

     ![Le scatole in galleria](./immagini/brillo.jpg "13 | Warhol, 1964. Come quelle del supermercato.")

   Due o tre foto scritte una sotto l'altra, senza righe vuote in mezzo,
   finiscono AFFIANCATE, alla stessa altezza.

   ---------------------------------------------------------
   LE SLIDE (6/12)

   Una foto da sola con il numero diventa una SLIDE, come in
   PowerPoint: un riquadro grigio chiaro con la foto e, accanto o sotto,
   la sua frase scritta grande. Le slide si alternano: foto a sinistra,
   poi a destra. Nella frase i due asterischi fanno il grassetto:

     ![Le scatole](./immagini/brillo.jpg "13 | **Warhol**, 1964. Come quelle del supermercato.")

   Un paragrafo che comincia con » diventa una slide di SOLA SCRITTA,
   per fare il punto:

     » La differenza **non si vede più**.
   ========================================================= */

import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export function didascalie() {
  return (albero, file) => visita(albero, { cartella: cartellaDi(file), slide: 0 });
}

/* La cartella dell'articolo: serve a trovare le foto sul disco per
   misurarle. Se Astro non la passa, le tavole escono lo stesso, solo
   senza le proporzioni esatte. */
function cartellaDi(file) {
  const percorso = (file && (file.path || (file.history && file.history[0]))) || '';
  return percorso ? dirname(percorso) : '';
}

/* Si cammina sull'albero a mano invece di usare unist-util-visit:
   e' una ventina di righe e risparmia una dipendenza, che in un
   progetto che si ricostruisce da solo e' un guasto in meno. */
function visita(nodo, stato) {
  if (!nodo || !Array.isArray(nodo.children)) return;

  for (let i = 0; i < nodo.children.length; i++) {
    const figlio = nodo.children[i];
    const figura = slideDiTesto(figlio) || provaAConvertire(figlio, stato);
    if (figura) nodo.children[i] = figura;
    else visita(figlio, stato);
  }
}

/* "» La differenza **non si vede piu'**." -> una slide di sola scritta.
   Il grassetto qui l'ha gia' fatto il Markdown: si toglie solo la » . */
function slideDiTesto(nodo) {
  if (nodo.type !== 'element' || nodo.tagName !== 'p') return null;
  const primo = (nodo.children || [])[0];
  if (!primo || primo.type !== 'text' || !/^\s*»\s/.test(primo.value)) return null;
  primo.value = primo.value.replace(/^\s*»\s+/, '');
  return el('div', { className: ['slide', 'slide--testo'] }, [
    el('p', { className: ['slide__frase'] }, nodo.children),
  ]);
}

/* "13 | Warhol, 1964. Come quelle..." -> numero 13 e la riga.
   Valgono anche il punto in alto e la lineetta: 13 · ...  13 — ... */
const NUMERATA = /^\s*(\d{1,3})\s*[|·—–]\s*(.+)$/s;

function provaAConvertire(nodo, stato) {
  const cartella = stato.cartella;
  if (nodo.type !== 'element' || nodo.tagName !== 'p') return null;

  /* Gli a capo del Markdown arrivano qui come nodi di testo vuoti:
     vanno ignorati, altrimenti nessun paragrafo sembrerebbe "solo
     un'immagine". */
  const dentro = (nodo.children || []).filter(
    (c) => !(c.type === 'text' && !c.value.trim())
  );
  if (dentro.length === 0) return null;
  if (!dentro.every((c) => c.type === 'element' && c.tagName === 'img')) return null;

  const foto = dentro.map((img) => leggi(img, cartella));

  if (foto.length === 1) {
    return foto[0].numero ? slide(foto[0], stato.slide++) : figuraSemplice(foto[0]);
  }

  /* Piu' di tre affiancate diventano francobolli: meglio spezzare
     l'articolo in due paragrafi. Il paragrafo resta com'e'. */
  if (foto.length > 3) return null;
  return gruppo(foto);
}

function leggi(img, cartella) {
  const titolo = String((img.properties && img.properties.title) || '').trim();
  if (img.properties) delete img.properties.title;   // niente fumetto doppio

  const m = titolo.match(NUMERATA);
  return {
    img,
    numero: m ? m[1].padStart(2, '0') : '',
    riga: m ? m[2].trim() : titolo,
    rapporto: proporzioni(img, cartella),
  };
}

/* ---------------------------------------------------- i tre modi */

function figuraSemplice({ img, riga }) {
  const figli = [img];
  if (riga) figli.push(el('figcaption', { className: ['post__didascalia'] }, [testo(riga)]));
  return el('figure', { className: ['post__figura'] }, figli);
}

/* La slide: la foto e la sua frase nello stesso riquadro. Le pari hanno
   la foto a sinistra, le dispari a destra; le foto molto larghe
   prendono tutta la riga e la frase va sotto (lo decide il CSS). */
function slide({ img, numero, riga, rapporto }, quale) {
  const classi = ['slide', quale % 2 ? 'slide--destra' : 'slide--sinistra'];
  const scritta = [];
  if (numero) scritta.push(el('span', { className: ['slide__numero'] }, [testo(spazia(numero))]));
  if (riga) scritta.push(el('span', { className: ['slide__frase'] }, conGrassetti(riga)));
  return el(
    'figure',
    { className: classi, style: rapporto ? `--r:${rapporto.toFixed(4)}` : undefined },
    [
      el('div', { className: ['slide__foto'] }, [img]),
      el('figcaption', { className: ['slide__scritta'] }, scritta),
    ]
  );
}

/* Nel titolo di un'immagine il Markdown non lavora: i **grassetti** e
   gli *corsivi* si fanno qui a mano. */
function conGrassetti(riga) {
  const nodi = [];
  for (const pezzo of riga.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/)) {
    if (!pezzo) continue;
    if (/^\*\*[^*]+\*\*$/.test(pezzo)) nodi.push(el('strong', {}, [testo(pezzo.slice(2, -2))]));
    else if (/^\*[^*]+\*$/.test(pezzo)) nodi.push(el('em', {}, [testo(pezzo.slice(1, -1))]));
    else nodi.push(testo(pezzo));
  }
  return nodi;
}

function gruppo(foto) {
  const numerate = foto.some((f) => f.numero);
  return el(
    'figure',
    { className: numerate ? ['tavola', 'tavola--gruppo'] : ['post__figura', 'gruppo'] },
    [el(
      'div',
      { className: ['gruppo__fila'], style: somma(foto) },
      foto.map((f) => quadro(f, !numerate))
    )]
  );
}

/* Una foto con la sua riga sotto. Il rapporto larghezza/altezza va nel
   CSS come --r: e' quello che permette di affiancare foto di formato
   diverso tenendole tutte alla stessa altezza, e di non far uscire
   dallo schermo una foto verticale. */
function quadro({ img, numero, riga, rapporto }, bianca = false) {
  const figli = [img];
  if (numero || riga) {
    const pezzi = [];
    if (numero) pezzi.push(el('span', { className: ['tavola__numero'] }, [testo(spazia(numero))]));
    if (riga) pezzi.push(el('span', { className: ['tavola__riga'] }, [testo(riga)]));
    figli.push(el('figcaption', { className: [bianca ? 'post__didascalia' : 'tavola__didascalia'] }, pezzi));
  }
  return el(
    'div',
    { className: ['tavola__quadro'], style: rapporto ? `--r:${rapporto.toFixed(4)}` : undefined },
    figli
  );
}

/* La somma dei rapporti dice quanto e' larga la fila a parita' di
   altezza: il CSS la usa per non far crescere troppo le foto quando
   sono tutte verticali. */
function somma(foto) {
  if (!foto.every((f) => f.rapporto)) return undefined;
  return `--somma:${foto.reduce((t, f) => t + f.rapporto, 0).toFixed(4)};--quante:${foto.length}`;
}

/* "01" -> "0 1": il numero spaziato come nelle slide. */
const spazia = (n) => n.split('').join(' ');

/* ---------------------------------------------------- servizio */

const el = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });
const testo = (value) => ({ type: 'text', value });

/* Legge larghezza e altezza della foto direttamente dal file, senza
   librerie: per un JPEG basta trovare il blocco SOF, per un PNG sono i
   byte 16-23. Se non ci riesce restituisce null e la foto esce lo
   stesso, solo senza --r. */
function proporzioni(img, cartella) {
  const src = img.properties && img.properties.src;
  if (!src || !cartella || /^[a-z]+:/i.test(src)) return null;
  try {
    const b = readFileSync(resolve(cartella, decodeURI(String(src))));
    let w = 0, h = 0;
    if (b[0] === 0x89 && b[1] === 0x50) {
      w = b.readUInt32BE(16); h = b.readUInt32BE(20);
    } else if (b[0] === 0xff && b[1] === 0xd8) {
      let i = 2;
      while (i < b.length) {
        if (b[i] !== 0xff) { i++; continue; }
        const tipo = b[i + 1];
        const lungo = b.readUInt16BE(i + 2);
        if (tipo >= 0xc0 && tipo <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(tipo)) {
          h = b.readUInt16BE(i + 5); w = b.readUInt16BE(i + 7);
          break;
        }
        i += 2 + lungo;
      }
    }
    return w && h ? w / h : null;
  } catch {
    return null;
  }
}
