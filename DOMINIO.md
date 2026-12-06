# Comprare il dominio e attaccarlo al sito

Procedura scritta il 6 dicembre 2026, quando il sito stava su
`passaro-5d0.pages.dev` e serviva un indirizzo decente.

Tutto dentro Cloudflare, nello stesso account dove gira il sito. Si fa in un
quarto d'ora e non c'e' niente da configurare a mano: comprando il dominio li'
dentro, i server dei nomi sono gia' quelli giusti dal primo minuto.

Vale per i domini che Cloudflare vende: `.com`, `.net`, `.org`, `.dev`, `.io` e
compagnia. **Il `.it` non lo vende**: per quello serve un fornitore italiano e
poi lo spostamento dei server dei nomi, che e' la parte dove di solito ci si
incarta.

## 1. Comprare

1. `dash.cloudflare.com` → colonna di sinistra → **Domains** → **Registrations**
   → **Register Domains**
2. Cerca il nome senza estensione: `passaroproduction`
3. Scegli l'estensione dall'elenco e premi **Purchase**
4. Compila i dati dell'intestatario: nome, cognome, indirizzo, telefono, email.
   Non sono facoltativi, li impone chi gestisce i domini nel mondo. Cloudflare
   li tiene nascosti dal registro pubblico senza farteli pagare, quindi non
   finiscono online.
5. Carta e conferma.

Il prezzo e' quello di costo: Cloudflare non ci guadagna sopra, e non ti fa il
primo anno a un euro per poi triplicare al rinnovo, che e' il gioco di quasi
tutti gli altri.

**Il rinnovo e' automatico.** Tienici una carta valida: perdere un dominio
perche' e' scaduta la carta e' molto peggio che perdere un account, perche' nel
frattempo puo' comprarlo chiunque.

## 2. Attaccarlo al sito

6. **Workers & Pages** → progetto **passaro** → scheda **Custom domains**
7. **Set up a custom domain** → scrivi `passaroproduction.com` → **Continue**
8. Cloudflare si accorge che il dominio e' nello stesso account e si scrive da
   solo il record che serve. Premi **Activate domain**
9. Ripeti per `www.passaroproduction.com`, se vuoi che funzioni anche col www

Il certificato per il lucchetto arriva da solo: di solito un paio di minuti, al
massimo un quarto d'ora. Finche' non e' pronto il browser puo' dare un avviso
di sicurezza: e' normale e passa da solo, non toccare niente.

L'indirizzo `pages.dev` continua a funzionare lo stesso. Non va spento.

## 3. L'ultimo passo, che faccio io

Dentro `astro.config.mjs` c'e' una riga `site:` con l'indirizzo del sito. Serve
a costruire gli indirizzi assoluti: le anteprime quando condividi un link su
WhatsApp o sui social, e il feed del blog. Finche' resta il vecchio indirizzo,
quelle anteprime puntano al posto sbagliato.

Si cambia in un secondo. Dimmi il dominio appena e' attivo e lo aggiorno.

## Se un giorno cambi idea sul nome

Non si rinomina: si compra l'altro e si aggiunge come secondo dominio
personalizzato, poi si decide quale tenere come principale. Il sito e tutto il
resto non si toccano.
