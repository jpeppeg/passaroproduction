/* =========================================================
   RITOCCHI A MANO SULL'ELENCO DEI VIDEO

   Questo file si scrive a mano e l'automa non lo tocca mai.
   src/data/video.json invece e' generato: quello che ci scrivi dentro
   viene sovrascritto al primo aggiornamento.

   Qui dentro tre cose, in ordine di utilita'.
   ========================================================= */

/* 1. ESCLUSI — video del canale che NON devono comparire sul sito.

   Basta l'ID, cioe' la parte dopo youtu.be/ oppure dopo ?v=.
   Serve quando carichi qualcosa che non c'entra col portfolio: un
   provino, un video per un cliente, una cosa che vuoi tenere su YouTube
   ma non in vetrina. */
export const ESCLUSI = [
  // 'AbCdEfGhIjK',   <- esempio: togli il commento e mettici l'ID

  /* I verticali. Restano sul canale, ma fuori dal sito: in vetrina
     vanno solo i lavori lunghi. Le uniche verticali che restano sono le
     due interviste con Dufer, che stanno piu' in basso in AGGIUNTI. */
  'KYBz9U6JOOs',   // La Biennale di Venezia e' Propaganda?
  'pgU2M4mtEAQ',   // La Biennale di Venezia e' Propaganda? (secondo caricamento)
  'VzswibG0Yns',   // la Preghiera del Clown di Toto'
  '_0IiXRo_oDw',   // Credere in Se Stessi, Artista di Strada | Vite
  'ZaHVuI3nB9w',   // 40 anni Contadino | Vite

  /* Il cortometraggio "It's a Match": sul canale sta caricato tre volte,
     quindi vanno via tutti e tre gli ID, se no il terzo ricompare. */
  '63uNGDGOyq0',   // It's a Match | Cortometraggio
  'paA6Su0etJM',   // It's a Match | Cortometraggio
  'LIRz7cq6ZpE',   // it's Match! | Cortometraggio

  /* L'intervista ad Armen Agop. */
  'mYeS_I-ip_A',   // Il Silenzio di Armen Agop | Biennale Venezia
];

/* 2. PRIMI — video da tenere in cima, nell'ordine scritto qui.

   Senza questo elenco l'ordine e' quello del canale, dal piu' recente:
   quindi l'ultimo video caricato diventa quello che parte all'apertura
   del sito. Va bene quasi sempre, ma non quando vuoi che ad accogliere
   chi arriva sia un lavoro preciso.

   Quello che metti qui vince sulla data e resta in cima anche dopo che
   l'automa ha aggiunto video nuovi. Il resto scorre sotto come prima. */
export const PRIMI = [
  /* «Fragile», pubblicato il 6 dicembre 2026. Sta qui e non si muove:
     e' il video che deve accogliere chi apre il sito. Non basta che sia
     il piu' recente - questo elenco vince sulla data, quindi senza
     scriverlo qui resterebbe sotto al trailer. */
  'U_urEG73F5Q',   // Fragile
  'ie6f6dhUPNA',   // TRAILER | BIENNALE
  'CpierGEeDjU',   // La Maschera di un Artista di strada
  'VDKpKipOzGE',   // Dopo di LUI
];

/* 3. RITOCCHI — correzioni per singolo video.

   Il titolo e l'etichetta normalmente arrivano dal titolo di YouTube,
   spezzato sulle barre verticali: "Lerici | Frammenti" diventa titolo
   "Lerici" ed etichetta "Frammenti". Se per un video vuoi qualcosa di
   diverso, scrivilo qui e vince su quello che dice YouTube.

   Si puo' correggere anche il formato (ratio), ma serve raramente:
   l'automa lo ricava misurando l'anteprima, che e' un dato piu' solido
   di qualunque cosa dichiari la pagina di YouTube. */
export const RITOCCHI = {
  /* zoom ingrandisce l'anteprima dentro il suo riquadro, e serve quando la
     copertina scelta su YouTube e' verticale ma YouTube la consegna
     impaginata dentro un 16:9, con ai lati una versione sfocata di se
     stessa. Senza zoom il ritaglio quadrato prende poster PIU' fasce
     sfocate; con lo zoom giusto prende solo il poster.

     Il valore e' 720 diviso la larghezza del poster dentro l'immagine.
     Per questi due il poster e' 405px su 1280: 720/405 = 1.778. */
  'VVhXygKJsMU': { zoom: 1.778 },
  'jY_ud0PCIqk': { zoom: 1.778 },
};

/* 4. AGGIUNTI — video che stanno FUORI dal canale seguito.

   L'automa guarda solo @PassaroProduction. Questi due stanno su
   @Jpeppeg, quindi il feed non li vede e senza questo elenco
   sparirebbero dal sito. Se un giorno ne aggiungi altri da un altro
   canale, si mettono qui.

   Qui dentro va solo cio' che e' una tua scelta: titolo ed etichetta.
   Formato e copertina NON si scrivono a mano, li risolve l'automa
   sondando YouTube come fa per i video del canale. Prima erano fissati
   qui, ed e' per questo che quando cambiavi copertina il sito non se ne
   accorgeva: restava attaccato al vecchio indirizzo. */
export const AGGIUNTI = [
  { id: 'VVhXygKJsMU', title: 'La Trappola', eyebrow: 'Rick Dufer', sub: '' },
  { id: 'jY_ud0PCIqk', title: 'La Lezione',  eyebrow: 'Rick Dufer', sub: '' },

  /* Questo sta su @TheoryTelevision, un terzo canale. Il titolo intero su
     YouTube e' "L'Esodo e' Iniziato - L'inaugurazione di GreenTheory Flero
     - TheoryRewind": qui si spezza come gli altri, il nome del lavoro nel
     titolo e il nome della serie nell'occhiello. */
  { id: 'W9KtKIm5HJA', title: "L'Esodo è Iniziato", eyebrow: 'TheoryRewind', sub: '' },
];
