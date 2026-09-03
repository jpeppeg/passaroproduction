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
];

/* 2. PRIMI — video da tenere in cima, nell'ordine scritto qui.

   Senza questo elenco l'ordine e' quello del canale, dal piu' recente:
   quindi l'ultimo video caricato diventa quello che parte all'apertura
   del sito. Va bene quasi sempre, ma non quando vuoi che ad accogliere
   chi arriva sia un lavoro preciso.

   Quello che metti qui vince sulla data e resta in cima anche dopo che
   l'automa ha aggiunto video nuovi. Il resto scorre sotto come prima. */
export const PRIMI = [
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
  // 'mYeS_I-ip_A': { title: 'Armen Agop' },
};

/* 4. AGGIUNTI — video che stanno FUORI dal canale seguito.

   L'automa guarda solo @PassaroProduction. Questi due stanno su
   @Jpeppeg, quindi il feed non li vede e senza questo elenco
   sparirebbero dal sito. Vanno tenuti a mano: se un giorno ne aggiungi
   altri da un altro canale, si mettono qui.

   Il formato e l'anteprima sono quelli verificati: entrambi i video sono
   quadrati (i flussi di YouTube sono 720x720), e oardefault e' la
   variante che ha il formato vero invece di incorniciarli in un 16:9. */
export const AGGIUNTI = [
  {
    id: 'VVhXygKJsMU',
    title: 'La Trappola',
    eyebrow: 'Rick Dufer',
    sub: '',
    ratio: 1,
    thumb: 'https://i.ytimg.com/vi/VVhXygKJsMU/oardefault.jpg',
  },
  {
    id: 'jY_ud0PCIqk',
    title: 'La Lezione',
    eyebrow: 'Rick Dufer',
    sub: '',
    ratio: 1,
    thumb: 'https://i.ytimg.com/vi/jY_ud0PCIqk/oardefault.jpg',
  },
];
