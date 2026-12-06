# Perche' il rullino scattava, e la regola che ne esce

Scritto il 6 dicembre 2026, dopo la terza volta che il rullino andava a
scatti sul telefono e sul Mac sembrava perfetto.

## Prima di tutto: non guardare, misurare

Il Mac non riproduce il problema e mai lo riprodurra': ha dieci volte la
potenza del telefono. L'unica prova e' la registrazione dello schermo del
telefono, e si legge cosi':

1. Si estraggono tutti i fotogrammi (sul Mac non c'e' ffmpeg: li tira
   fuori Blender, `scratchpad/estrai_fotogrammi.py`).
2. Si confrontano a coppie. L'iPhone registra a 60 fotogrammi al secondo
   fissi, quindi quando la pagina perde un fotogramma lui lo **duplica**:
   due fotogrammi identici di fila sono un fotogramma perso.

Sulla registrazione del 6 dicembre: **13,1% di fotogrammi persi**, blocco
peggiore **133 ms** a 4,57 s, tutti durante una girata veloce. Senza quel
numero si tira a indovinare, e le prime due volte e' andata cosi'.

## La regola

**Sul telefono il conto non lo fa il calcolo, lo fa il ridisegno.**

Il JavaScript che calcola diciotto coseni a fotogramma non costa niente.
Costa tutto cio' che obbliga il browser a rifare lo stile o a ridisegnare
un pezzo di pagina. In pratica:

| Cosa scrivi | Cosa succede |
|---|---|
| `transform` e `opacity` su un elemento promosso | solo scheda video: gratis |
| una **variabile CSS** | si eredita: rifa' lo stile di tutto cio' che sta sotto |
| `z-index` | il browser rimette in fila i piani del disegno |
| qualunque cosa dentro un elemento disegnato | lo ridisegna tutto, ombre comprese |

E le ombre sfocate costano in proporzione al raggio della sfocatura, ogni
volta che l'elemento va ridisegnato.

## I tre errori che c'erano, in ordine di costo

1. **Il velo era un `::after` pilotato da `--velo`.** Doppio danno: la
   variabile si eredita (rifaceva lo stile della fotografia dentro la
   carta) e un pseudo-elemento si ridisegna insieme al genitore, ombra da
   34 pixel compresa. Diciotto volte a fotogramma.
   Soluzione: un elemento vero, `.giostra__velo`, con
   `will-change:opacity`, e l'opacita' scritta diritta su di lui. Qui il
   `will-change` ci vuole: e' una tinta piatta, il piano che si prende non
   costa niente.
   **Misurato in pagina: 0,296 ms -> 0,021 ms a fotogramma.**

2. **Lo `z-index` riscritto su diciotto carte a ogni fotogramma.** Non
   serviva proprio: l'anello ha `transform-style:preserve-3d`, cioe' e'
   uno spazio tridimensionale vero, e li' chi sta davanti lo decide la
   profondita'. Il browser lo sa gia'.
   **Misurato: 0,171 ms a fotogramma risparmiati.**

3. **L'ombra da 34 pixel di sfocatura sul telefono.** Le carte vanno
   ridisegnate ogni volta che la ruota le avvicina abbastanza da
   cambiarne la dimensione sullo schermo. A 16 pixel, su uno schermo di
   quella misura, si legge uguale.

## La stessa regola, gia' applicata prima

La posa dell'anello passava da `--rotazione`: stessa trappola
dell'ereditarieta', ma moltiplicata per settantasei carte. Ora la
`transform` si scrive diritta sull'anello. E' in `giostra.css`, nel
commento sul perche' li' il `will-change` **non** ci va: una transform in
tre dimensioni il suo piano ce l'ha gia', dichiararlo in piu' vuol dire
tenerlo occupato per sempre, memoria tolta alle fotografie.

## Quando si rimette mano

Prima la registrazione dello schermo, poi il numero, poi la modifica. Mai
il contrario.
