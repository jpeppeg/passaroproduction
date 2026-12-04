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
   ========================================================= */

export function didascalie() {
  return (albero) => visita(albero);
}

/* Si cammina sull'albero a mano invece di usare unist-util-visit:
   e' una ventina di righe e risparmia una dipendenza, che in un
   progetto che si ricostruisce da solo e' un guasto in meno. */
function visita(nodo) {
  if (!nodo || !Array.isArray(nodo.children)) return;

  for (let i = 0; i < nodo.children.length; i++) {
    const figlio = nodo.children[i];
    const figura = provaAConvertire(figlio);
    if (figura) nodo.children[i] = figura;
    else visita(figlio);
  }
}

function provaAConvertire(nodo) {
  if (nodo.type !== 'element' || nodo.tagName !== 'p') return null;

  /* Gli a capo del Markdown arrivano qui come nodi di testo vuoti:
     vanno ignorati, altrimenti nessun paragrafo sembrerebbe "solo
     un'immagine". */
  const dentro = (nodo.children || []).filter(
    (c) => !(c.type === 'text' && !c.value.trim())
  );
  if (dentro.length !== 1) return null;

  const img = dentro[0];
  if (img.type !== 'element' || img.tagName !== 'img') return null;

  const didascalia = (img.properties && img.properties.title) || '';
  if (img.properties) delete img.properties.title;   // niente fumetto doppio

  const figli = [img];
  if (String(didascalia).trim()) {
    figli.push({
      type: 'element',
      tagName: 'figcaption',
      properties: { className: ['post__didascalia'] },
      children: [{ type: 'text', value: String(didascalia).trim() }],
    });
  }

  return {
    type: 'element',
    tagName: 'figure',
    properties: { className: ['post__figura'] },
    children: figli,
  };
}
