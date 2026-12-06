/* =========================================================
   Comportamento comune a tutte le pagine: altezza dell'header,
   nascondimento allo scorrimento e menu a tutto schermo.
   Ogni ricerca e' difensiva: la stessa logica gira su pagine
   che non hanno tutti gli elementi (per esempio la ricerca).
   ========================================================= */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const header = $('#siteHeader');

/* L'header e' fixed e cambia altezza (barra di ricerca, breakpoint mobile).
   --header-h deve seguire l'altezza reale, altrimenti i contenuti finiscono
   sotto l'header e gli ancoraggi interni si fermano nel punto sbagliato. */
export function syncHeaderH() {
  if (!header) return;
  document.documentElement.style.setProperty(
    '--header-h',
    header.getBoundingClientRect().height + 'px'
  );
}

if (header) {
  /* L'istanza va tenuta in una variabile: un ResizeObserver senza riferimenti
     puo' essere rimosso dal garbage collector e smettere di notificare. */
  const headerRO = new ResizeObserver(syncHeaderH);
  headerRO.observe(header);
  window.addEventListener('resize', syncHeaderH);

  /* Il ResizeObserver non sempre scatta quando a cambiare l'altezza
     dell'header e' una media query (per esempio ruotando il telefono):
     la variabile restava al valore vecchio e sotto la barra si apriva un
     vuoto. Qui ci si aggancia direttamente ai punti di rottura del CSS,
     che sono esattamente i momenti in cui l'altezza cambia. */
  [
    '(max-width:760px)',
    '(max-width:980px)',
    '(max-height:560px) and (orientation:landscape)',
  ].forEach((q) => {
    const mq = matchMedia(q);
    if (mq.addEventListener) mq.addEventListener('change', syncHeaderH);
    else mq.addListener(syncHeaderH);
  });

  window.addEventListener('orientationchange', () => {
    syncHeaderH();
    setTimeout(syncHeaderH, 250); // dopo che il browser ha finito di ruotare
  });

  syncHeaderH();
  /* I caratteri web cambiano l'altezza della barra quando finiscono di
     caricare: senza questo la misura resterebbe quella del fallback. */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncHeaderH);

  /* Lo scorrimento manda eventi a raffica, anche piu' di uno per
     fotogramma. Qui dentro si faceva una ricerca nel documento ogni volta
     (il $('#menuToggle')) e si riscrivevano le classi della barra anche
     quando non era cambiato niente: due modi per rallentare lo scorrimento
     di ogni pagina del sito.

     Adesso il bottone del menu si cerca una volta sola, il lavoro vero si
     fa al massimo una volta per fotogramma, e le classi si toccano solo se
     cambiano davvero. */
  const bottoneMenu = $('#menuToggle');
  let lastY = window.scrollY;
  let inAttesa = false;
  let eraFissa = null;
  let eraNascosta = null;

  function aggiornaBarra() {
    inAttesa = false;
    const y = window.scrollY;

    const fissa = y > 8;
    if (fissa !== eraFissa) {
      header.classList.toggle('is-stuck', fissa);
      eraFissa = fissa;
    }

    const menuAperto = bottoneMenu?.getAttribute('aria-expanded') === 'true';
    const nascosta = !menuAperto && y > 260 && y > lastY;
    if (nascosta !== eraNascosta) {
      header.classList.toggle('is-hidden', nascosta);
      eraNascosta = nascosta;
    }

    lastY = y;
  }

  window.addEventListener('scroll', () => {
    if (inAttesa) return;
    inAttesa = true;
    requestAnimationFrame(aggiornaBarra);
  }, { passive: true });
}

/* --------------------------------------------------- MENU */

const menuToggle = $('#menuToggle');
const menuOverlay = $('#menuOverlay');

if (menuToggle && menuOverlay) {
  /* Mentre il menu a tutto schermo e' aperto, main e footer diventano inert:
     il Tab non finisce su elementi invisibili sotto l'overlay e gli screen
     reader non leggono la pagina nascosta. */
  const sfondo = [$('main'), $('.site-footer')];
  let hideTimer = 0;

  function setMenu(open) {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    document.body.classList.toggle('menu-open', open);
    sfondo.forEach((el) => { if (el) el.inert = open; });

    /* La chiusura e' differita per lasciar finire la dissolvenza: va annullata
       se il menu viene riaperto prima, altrimenti nasconderebbe un menu gia'
       aperto lasciando la pagina bloccata. */
    clearTimeout(hideTimer);

    if (open) {
      menuOverlay.hidden = false;
      requestAnimationFrame(() => menuOverlay.classList.add('is-open'));
      $('a', menuOverlay)?.focus();
    } else {
      menuOverlay.classList.remove('is-open');
      hideTimer = setTimeout(() => {
        if (!menuOverlay.classList.contains('is-open')) menuOverlay.hidden = true;
      }, 400);
    }
  }

  menuToggle.addEventListener('click', () => {
    setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
  });

  $$('#menuOverlay a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuToggle.focus();
    }
  });
}
