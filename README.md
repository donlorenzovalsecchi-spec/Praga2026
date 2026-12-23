# Sul ponte – Praga 2026

Web app della vacanza invernale a Praga e Norimberga del Gruppo Giovani della CP Madonna del Carmine di Luino (28–30 dicembre 2026). È il libretto del viaggio in formato telefono: programma, visite guidate con le mappe, preghiera del giorno e spazi per gli appunti.

## Pubblicazione

L'app è statica e non ha bisogno di compilazione. Per pubblicarla con GitHub Pages: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**. Dopo un minuto è online all'indirizzo `https://donlorenzovalsecchi-spec.github.io/Praga2026/`.

## Come modificare i contenuti

Tutti i testi sono nella cartella `contenuti/`, in Markdown, e si possono modificare direttamente da GitHub (icona della matita):

| File | Contenuto |
| --- | --- |
| `programma.md` | Benvenuto, giorni dal 27 al 31, Messe, informazioni pratiche |
| `visite-28.md`, `visite-29.md`, `visite-30.md` | Le visite guidate di ogni giornata |
| `riflettere-27.md` | Preghiera della partenza e stile della vacanza |
| `riflettere-28.md`, `riflettere-29.md`, `riflettere-30.md` | Lodi, Messa e sera di ogni giornata |
| `lodi-28.md`, `lodi-29.md`, `lodi-30.md` | Le Lodi di ogni giornata |
| `compieta.md` | La Compieta, uguale per le tre sere |
| `fonti.md` | Fonti e note sui testi |
| `menu-ufleku.json` | Il menù della birreria U Fleků tradotto, con i prezzi in corone (gli euro li calcola l'app) |
| `viaggio.json` | Sezione «In viaggio»: indirizzo dell'ostello, telefono del don, cambio corona–euro, frasi utili in ceco e tedesco |
| `../audio/` | Gli audio delle frasi utili (voci sintetiche Piper, CC0): se si cambia il testo di una frase, va rigenerato il suo file, altrimenti si può togliere il campo `audio` e l'app userà la voce del telefono |

Alcune convenzioni:

- `### [12] Titolo` crea una tappa numerata, collegata al numero 12 della mappa del giorno. `[★]` è la statua di Nepomuceno, `[+]` la Messa al Bambino di Praga, `[P]` la discesa dal pullman a Norimberga.
- `## Titolo {.rosso}` apre un gruppo di tappe con il colore del percorso sulla mappa (`rosso`, `blu`, `verde`, `viola`, `grigio`).
- Nelle pagine «Per riflettere» ogni titolo `##` diventa un momento della giornata (`{.mattino}`, `{.messa}`, `{.sera}`, e il 27 `{.partenza}` e `{.stile}`).
- Un elenco dentro `<div class="sfida" data-id="sfida-28">` diventa la sfida del giorno, con le caselle da spuntare; `{8}` alla fine di una riga collega la scheda della tappa 8 (`{★}` la statua di Nepomuceno).
- `<div class="campo" data-id="nome-univoco" data-label="Domanda"></div>` crea uno spazio per scrivere; un elenco dentro `<div class="domande" data-id="…">` aggiunge uno spazio sotto ogni domanda.

Dopo una modifica, i telefoni vedono i testi nuovi alla seconda apertura dell'app (la prima volta usano la copia salvata). Se si cambiano file diversi dai contenuti, conviene aumentare `VERSIONE` in `sw.js`.

## Appunti e funzionamento offline

Gli appunti restano solo sul telefono di ciascuno (memoria locale del browser) e non vengono inviati a nessuno. Dalla pagina «Appunti» si possono condividere, scaricare come testo o cancellare. L'app funziona anche senza rete, dopo averla aperta una volta con la connessione.

## Testi

Le letture della Messa sono quelle del Lezionario ambrosiano; le Lodi e la Compieta seguono la Liturgia delle Ore ambrosiana. Le citazioni bibliche brevi delle riflessioni sono dalla traduzione CEI 2008. Le mappe sono schemi indicativi.
