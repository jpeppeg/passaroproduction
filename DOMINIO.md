# Comprare il dominio e attaccarlo al sito

Riscritto il 6 dicembre 2026, dopo la domanda giusta: «si trova a un euro
l'anno?».

## La risposta corta

**No, un euro l'anno per sempre non esiste.** L'euro e' sempre e solo il
primo anno. Dal secondo si paga il prezzo vero, e quasi sempre e' fra i 10 e
i 40 euro. E' il mestiere di quasi tutti i rivenditori: ti prendono con la
promozione e si rifanno al rinnovo, quando spostare il sito e' una seccatura
e la maggior parte della gente paga e basta.

Qualche esempio reale, visto il 6 dicembre 2026:

| Estensione | Primo anno | Rinnovo, ogni anno dopo |
|---|---|---|
| `.online` da GoDaddy | 1,99 $ | **34,99 $** |
| `.xyz` | 1-3 $ | 13-25 $ |
| `.it` da Aruba | 0,99 € | 9,99 € |
| `.it` da OVHcloud | 3,59 € | **6,99 €** |
| `.com` da Cloudflare | 11,17 $ | **11,17 $** |

L'ultima colonna e' l'unica che conta. Un dominio non si tiene un anno: se
il sito va, quello e' il tuo indirizzo per dieci anni, e su dieci anni la
promozione del primo vale zero.

## Su Cloudflare, perche' non e' una fregatura

Cloudflare e' l'unico che vende **al costo**: paghi quello che costa a loro
dal registro mondiale, piu' 20 centesimi di tassa ICANN, e loro non ci
guadagnano niente. Infatti il rinnovo e' uguale alla registrazione: non c'e'
nessun prezzo civetta da recuperare dopo.

Gli 11,17 $ del `.com` sono il prezzo del `.com`, non il ricarico di
Cloudflare: il registro che lo gestisce ha alzato il prezzo all'ingrosso il
1 novembre 2026, e lo stesso `.com` da GoDaddy costa circa il doppio.

Se ti e' sembrato caro, quasi certamente stavi guardando un'estensione cara
di suo: `.io`, `.dev`, `.photography`, `.studio` costano 30-60 $ l'anno
ovunque, Cloudflare compreso.

## La strada che costa meno davvero: il `.it`

**6,99 € l'anno per sempre**, da OVHcloud. E' la meta' del `.com`, ed e'
l'estensione giusta per uno che lavora in Italia.

Cloudflare il `.it` non lo vende, quindi si compra altrove e si fa un
passaggio in piu'. E' quello dove di solito ci si incarta, percio' qui sotto
c'e' scritto per intero: sono cinque minuti e non si paga niente.

### Quale nome

Controllati oggi, **sono tutti liberi**:

- **`passaro.it`** ← questo. Corto, e' il tuo cognome, e in italiano si detta
  al telefono senza spiegare niente.
- `giuseppepassaro.it`
- `passaroproduction.it`
- `passaroproduction.com`, `giuseppepassaro.com`, `passaroproduction.net`

### 1. Comprare

1. `ovhcloud.com/it` → **Domini** → cerca `passaro.it`
2. Nel carrello togli tutti gli extra che propongono: hosting, email, pacchetti
   vari. Serve solo il dominio.
3. Dati dell'intestatario: nome, cognome, indirizzo, telefono, email. Non sono
   facoltativi, li impone chi gestisce i domini nel mondo. Per il `.it` di una
   persona fisica sono nascosti dal registro pubblico in automatico.
4. Carta e conferma. **Lascia acceso il rinnovo automatico** e tienici una
   carta valida: perdere un dominio perche' e' scaduta la carta e' molto
   peggio che perdere un account, perche' nel frattempo puo' comprarlo
   chiunque.

### 2. Portare i server dei nomi su Cloudflare (gratis)

Il dominio resta comprato da OVH; a dire dove sta il sito pensa Cloudflare.

5. `dash.cloudflare.com` → **Add a domain** → scrivi `passaro.it` → piano
   **Free**
6. Cloudflare ti da' **due indirizzi** tipo `gina.ns.cloudflare.com` e
   `rick.ns.cloudflare.com`. Copiali.
7. Su OVH: **Domini** → `passaro.it` → scheda **Server DNS** → *Modifica i
   server DNS* → cancella i due di OVH, incolla i due di Cloudflare → conferma.
8. Torna su Cloudflare e premi **Check nameservers**.

Da qui ci vuole da venti minuti a qualche ora: e' il giro del mondo che fa
l'informazione, non un errore. Cloudflare ti manda una mail quando e' pronto.

### 3. Attaccarlo al sito

9. **Workers & Pages** → progetto **passaro** → scheda **Custom domains**
10. **Set up a custom domain** → scrivi `passaro.it` → **Continue** →
    **Activate domain**
11. Ripeti per `www.passaro.it`, se vuoi che funzioni anche col www

Il certificato per il lucchetto arriva da solo: di solito un paio di minuti,
al massimo un quarto d'ora. Finche' non e' pronto il browser puo' dare un
avviso di sicurezza: e' normale e passa da solo, non toccare niente.

L'indirizzo `pages.dev` continua a funzionare lo stesso. Non va spento.

## La strada corta, se non vuoi passaggi

Tutto dentro Cloudflare, un quarto d'ora, nessun server dei nomi da spostare
perche' comprando li' sono gia' giusti dal primo minuto.

1. `dash.cloudflare.com` → **Domains** → **Registrations** → **Register
   Domains**
2. Cerca `passaroproduction`, scegli `.com`, **Purchase**
3. Poi i punti 9-11 qui sopra.

Costa 4 euro l'anno in piu' del `.it` e ti risparmia il passaggio 2. Scegli
tu: su dieci anni sono quaranta euro, su un pomeriggio sono dieci minuti.

## L'ultimo passo, che faccio io

Dentro `astro.config.mjs` c'e' una riga `site:` con l'indirizzo del sito.
Serve a costruire gli indirizzi assoluti: le anteprime quando condividi un
link su WhatsApp o sui social, e il feed del blog. Finche' resta il vecchio
indirizzo, quelle anteprime puntano al posto sbagliato.

Si cambia in un secondo. Dimmi il dominio appena e' attivo e lo aggiorno.

## Se un giorno cambi idea sul nome

Non si rinomina: si compra l'altro e si aggiunge come secondo dominio
personalizzato, poi si decide quale tenere come principale. Il sito e tutto
il resto non si toccano.

E il dominio e' **tuo, non del rivenditore**: con il codice authinfo lo
sposti da OVH a chiunque altro quando vuoi, senza perderlo e senza rifare
niente.
