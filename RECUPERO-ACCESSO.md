# Se non si entra più su GitHub

Scritto la notte del 5 dicembre 2026, mentre succedeva. Serve a non
ricostruire tutto da capo la prossima volta.

## Cos'era successo

Il sito era fermo al 9 novembre. Otto modifiche salvate sul Mac e mai
pubblicate, perché il token di GitHub era scaduto e l'accesso all'account
`peppeleccatopa` si era perso: password non ricordata, e l'indirizzo email
dell'iscrizione dato per cancellato.

Tutto il resto funzionava: il sito si costruiva senza errori, Cloudflare era al
suo posto. Mancava solo il permesso di spedire.

## Quello che è già stato escluso

Non rifarli, sono vicoli ciechi verificati:

- **Chiave SSH**: `ssh -T git@github.com` risponde `Permission denied
  (publickey)`. Questo Mac non ha nessuna chiave autorizzata.
- **Portachiavi del Mac**: `security find-internet-password -s github.com` non
  trova niente. Safari non ha mai salvato l'accesso a GitHub qui.
- **Portachiavi di git**: vuoto, infatti `git push` chiede sempre le credenziali
  da capo.
- **Password dell'account al posto del token**: GitHub non le accetta più per
  git dall'agosto 2021. Risponde `Password authentication is not supported`.

## Le tre strade, in ordine

### 1. Il browser dove la sessione è ancora aperta

La più veloce, perché non chiede né password né email. GitHub tiene l'accesso
per un anno e lo rinnova a ogni visita. Sul Mac ci sono **tre browser separati**
— Chrome, Safari, Arc — e ognuno ha i suoi accessi. Più il telefono, che è il
posto dove la sessione resta aperta più a lungo.

Si prova aprendo `https://github.com/settings/tokens/new` in ciascuno: se
compare il modulo invece della schermata di accesso, si è dentro.

Appena dentro, **prima del token**: `https://github.com/settings/emails`,
aggiungere `g.passaro@theoryholding.com`, confermarla, renderla *Primary*. È
l'unica mossa che impedisce che la cosa si ripeta.

### 2. La reimpostazione della password

`https://github.com/password_reset`, mettendo **l'indirizzo email**, non il nome
utente. L'account è stato aperto il **19 agosto 2026**, e in quella sessione
giravano due caselle: `giuseppepassarofoto@gmail.com` (personale, viva) e
`g.passaro@theoryholding.com` (lavoro). Vanno provate entrambe.

Le password salvate di Chrome non stanno nel Mac ma nell'account Google:
`https://passwords.google.com/?q=github`. È anche il posto dove si scopre con
quale indirizzo si era fatta l'iscrizione.

### 3. Account nuovo

Da fare senza rimpianti: l'account vecchio ha **zero repository pubblici** e
nessuna attività, è nato il 19 agosto solo per fare da magazzino a questo sito.
Non c'è niente da salvare lì dentro.

Serve soltanto poter entrare in **Cloudflare**, che è un account diverso e
probabilmente con un'altra email.

Procedura:

1. Account GitHub nuovo con la mail di lavoro, e repository vuoto (senza
   spuntare README, .gitignore o licenza).
2. Da qui: `git remote set-url origin <nuovo indirizzo>` e poi il doppio clic su
   «Pubblica su GitHub.command». La cronologia completa parte con tutto.
   In caso il Mac si fosse nel frattempo ripulito, c'è anche una copia
   autosufficiente di tutta la storia in
   `~/Downloads/passaro-sito-storia.bundle` (57 MB): si recupera con
   `git clone passaro-sito-storia.bundle passaro-astro`.
3. Su Cloudflare: cancellare il progetto Pages vecchio e crearne uno nuovo **con
   lo stesso nome**, collegato al repository nuovo. Così l'indirizzo
   `passaro-production.pages.dev` resta identico.
   Framework preset `Astro`, build command `npm run build`, output `dist`.
4. L'automa dei video riparte da solo: sta dentro il repository
   (`.github/workflows/`), non va riconfigurato.

### Ultima spiaggia: solo Cloudflare, senza GitHub

Si carica il sito a mano, trascinando una cartella. Pronta in
`~/Downloads/passaro-sito-da-caricare.zip` (96 MB, 368 file, il più pesante
2,7 MB: dentro i limiti di Cloudflare).

Funziona subito, ma **l'automa dei video si ferma** — gira su GitHub — e ogni
aggiornamento torna manuale. Da usare solo per non restare offline, non come
sistemazione definitiva.

## La regola che ha causato tutto, e che resta

Un token non va mai scritto in chat. In agosto ne era passato uno di lì ed è
stato revocato, giustamente. Il token si digita solo nel Terminale, dove resta
fra te e GitHub: è anche il motivo per cui questo passaggio non posso farlo io
al posto tuo, nemmeno quando mi dici di fare tutto da solo.
