# Comprare il dominio e attaccarlo al sito

## ONLINE dal 6 dicembre 2026, 20:11

`https://passaroproduction.it` serve il sito. Certificato valido fino al
6 marzo 2027, `http` reindirizza a `https`, tutte le pagine rispondono.

**Quanto ci vuole davvero**, misurato:

- Dynadot -> archivio del registro `.it`: **un minuto** (salvato 19:02,
  archivio aggiornato 19:03:54).
- Archivio -> rubrica DNS pubblica: **66 minuti** (20:09). E' il pezzo lento:
  il `.it` rigenera la rubrica a scaglioni, non in tempo reale, e per un'ora
  tutti i server del mondo rispondono ancora col vecchio.
- Rubrica -> sito in piedi: **due minuti**.

Durante l'attesa non c'e' niente da riprovare. I due comandi per capire a che
punto si e', invece di fissare la pagina di Cloudflare:

    whois passaroproduction.it | sed -n '/Nameservers/,/^$/p'   # l'archivio
    dig +norecurse NS passaroproduction.it @194.0.16.215        # la rubrica

Il primo si aggiorna subito, il secondo e' quello che conta.

Riscritto il 6 dicembre 2026, dopo la domanda giusta: «si trova a un euro
l'anno?».

## COMPRATO — 6 dicembre 2026

`passaroproduction.it` da Dynadot. 6,01 € il primo anno, rinnovo 4,97 €,
scadenza 6 dicembre 2027.

### Le due trappole che sono costate due ore

Nessuna delle due veniva mai nominata dai messaggi d'errore, che parlavano
d'altro. Stanno **entrambe nella scheda contatto**, non nel modulo del `.it`:
`My Domains` → `Contact Records`.

1. **Provincia** (`State/Province/Region`): ci va il **codice di due lettere**,
   `MS`, non «Toscana» e non il nome della citta'. Con la provincia sbagliata
   il contatto non e' valido per i `.it`: la tendina dei contatti in
   `TLD Settings` → `IT Settings` resta **vuota**, il bottone «Select» resta
   **spento**, e il modulo con nazionalita' e codice fiscale **non compare
   affatto**. Si preme Submit su una cosa che non puo' funzionare.

2. **Nome del registrante**: deve combaciare col codice fiscale. Il Registro
   `.it` controlla: le prime tre lettere sono il cognome (`PSS` = Passaro), le
   seconde tre il nome (`GPP` = Giuseppe). Col nome «Giuseppe Peppe» il server
   rispondeva **500** anche mandando dati perfetti — verificato intercettando
   la richiesta: partivano `nationality: IT` e un codice fiscale valido, e
   veniva rifiutata lo stesso.

L'ordine inoltre non si sblocca dalla cassa: i dati vanno messi in
`TLD Settings` → `IT Settings`, e solo dopo il carrello passa.

### Se un domani serve un altro `.it`

Prima si sistema la scheda contatto (provincia a due lettere, nome come sui
documenti), poi `IT Settings`, poi si compra. In quest'ordine sono cinque
minuti.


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
| `.it` da Gandi | 5,99 $ | **39,98 $** |
| `.it` da Aruba | 0,99 € | 9,99 € |
| `.it` da OVHcloud | 2,99 € + IVA | 8,99 € + IVA |
| `.com` da Cloudflare | 11,17 $ | 11,17 $ |
| **`.it` da Dynadot** | 6,01 € | **4,97 €** |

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

## La strada che costa meno davvero: il `.it` da Dynadot

**4,97 € l'anno, per sempre.** Il primo anno 6,01 €, e dal secondo COSTA
MENO: il rinnovo e' piu' basso della registrazione, non piu' alto. Letto il
6 dicembre 2026 sul sito di Dynadot, che mostra i prezzi gia' in euro.

Dynadot e' un registrar americano del 2002, accreditato ICANN. Non fa il
gioco della promozione: il prezzo e' quello, scritto in chiaro in una
tabella da uno a dieci anni.

Attenzione a una cosa che ho sbagliato io prima: i 6,99 € di OVHcloud erano
un numero vecchio, preso da un confronto di aprile. Il sito di OVH oggi dice
**8,99 € + IVA di rinnovo**, cioe' quasi 11 € l'anno. Ecco i prezzi veri di
oggi, per lo stesso identico dominio `.it`:

| Dove | Primo anno | **Rinnovo, ogni anno** |
|---|---|---|
| **Dynadot** | 6,01 € | **4,97 €** |
| Internet.bs | ~6,60 $ | ~7,70 $ |
| OVHcloud | 2,99 € + IVA | 8,99 € + IVA |
| Aruba | 0,99 € | 9,99 € |
| Hostinger | 5,99 $ | **16,99 $** |
| Gandi | 5,99 $ | **39,98 $** |

Gli ultimi due sono il gioco in piena luce: ti entrano in casa a sei dollari
e ti chiedono quaranta l'anno dopo.

Il `.it` si puo' registrare solo avendo un indirizzo nello Spazio Economico
Europeo. Tu ce l'hai, non serve niente di speciale. E i dati di una persona
fisica il registro italiano li nasconde da solo dal registro pubblico.

### Quale nome

Controllati il 6 dicembre 2026, **sono tutti liberi**:

- **`passaro.it`** ← questo. Corto, e' il tuo cognome, e al telefono lo detti
  senza spiegare niente.
- `giuseppepassaro.it`
- `passaroproduction.it`

### 1. Comprare

1. `dynadot.com` → nella barra in alto cerca `passaro.it`
2. Mettilo nel carrello. Niente extra: niente hosting, niente email, niente
   protezione a pagamento.
3. Account nuovo con la mail di lavoro. **La password la scegli e la salvi
   tu**, come per GitHub: nel portachiavi, non su un foglietto.
4. Dati dell'intestatario: nome, cognome, indirizzo, telefono, email. Non
   sono facoltativi, li impone chi gestisce i domini nel mondo.
5. Carta e conferma. **Lascia acceso il rinnovo automatico** e tienici una
   carta valida: perdere un dominio perche' e' scaduta la carta e' peggio che
   perdere un account, perche' nel frattempo puo' comprarlo chiunque.

Al momento di pagare controlla il totale: al prezzo scritto si aggiunge
l'IVA, quindi conta sui 6 € il primo anno e sui 6 anche dopo.

### 2. Portare i server dei nomi su Cloudflare (gratis) — FATTO 6 dicembre 2026

Il dominio resta comprato da Dynadot; a dire dove sta il sito pensa
Cloudflare.

Su Dynadot si fa da: dominio → scheda **Settings** → riga **DNS Settings** →
nella tendina si passa da *Dynadot Parking* a **Name Servers** → si scrivono i
due indirizzi → **Save Name Server**. Messi questi:

- `mario.ns.cloudflare.com`
- `simone.ns.cloudflare.com`

DNSSEC deve restare spento (su Dynadot risulta «Not Set»): acceso, il
cambio di name server romperebbe il sito.

Poi, su Cloudflare, **Check nameservers**. Da li' ci vuole da venti minuti a
qualche ora: e' il giro del mondo che fa l'informazione, non un errore.
Cloudflare manda una mail quando e' pronto.

### 3. Attaccarlo al sito

10. **Workers & Pages** → progetto **passaro** → scheda **Custom domains**
11. **Set up a custom domain** → scrivi `passaro.it` → **Continue** →
    **Activate domain**
12. Ripeti per `www.passaro.it`, se vuoi che funzioni anche col www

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
