/* Sul ponte – Praga 2026: libretto della vacanza invernale del Gruppo Giovani di Luino */
(() => {
  "use strict";

  const GIORNI = [
    { n: 27, nome: "Domenica", breve: "dom" },
    { n: 28, nome: "Lunedì", breve: "lun" },
    { n: 29, nome: "Martedì", breve: "mar" },
    { n: 30, nome: "Mercoledì", breve: "mer" },
    { n: 31, nome: "Giovedì", breve: "gio" },
  ];
  const VISITE = {
    28: { luogo: "Praga", titolo: "Città Vecchia e Quartiere ebraico" },
    29: { luogo: "Praga", titolo: "Castello, Malá Strana e Ponte Carlo" },
    30: { luogo: "Norimberga", titolo: "Castello e centro storico" },
  };
  const RIFLETTERE = {
    27: { titolo: "Partire", sotto: "la preghiera della partenza e lo stile della vacanza" },
    28: { titolo: "Contare i giorni", sotto: "Lodi, Messa, riflessione della sera e Compieta" },
    29: { titolo: "Ricordare e servire", sotto: "Lodi, Messa al Bambino di Praga, riflessione della sera e Compieta" },
    30: { titolo: "Custodire", sotto: "Lodi, Messa e, sul pullman, riflessione e Compieta" },
  };
  const COLORI = ["rosso", "blu", "verde", "viola", "grigio"];
  const CHIAVE_APPUNTI = "sulponte.appunti.v1";
  const CHIAVE_TEMA = "sulponte.tema";
  const CHIAVE_INSTALLA = "sulponte.installa-chiuso";

  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nomeGiorno = (n) => GIORNI.find((g) => g.n === n);

  /* ---------------- data di oggi (con ?oggi=2026-12-29T20:00 per le prove) ---------------- */
  function adesso() {
    const p = new URLSearchParams(location.search).get("oggi");
    if (p) {
      const d = new Date(p.includes("T") ? p : p + "T09:00:00");
      if (!isNaN(d)) return d;
    }
    return new Date();
  }
  function giornoDelViaggio(d = adesso()) {
    return d.getFullYear() === 2026 && d.getMonth() === 11 && d.getDate() >= 27 && d.getDate() <= 31 ? d.getDate() : null;
  }

  /* ---------------- memoria locale ---------------- */
  const memoria = {
    get(k, def = null) { try { const v = localStorage.getItem(k); return v === null ? def : v; } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* niente */ } },
  };
  const appunti = {
    tutti() { try { return JSON.parse(memoria.get(CHIAVE_APPUNTI, "{}")) || {}; } catch (e) { return {}; } },
    leggi(id) { return (this.tutti()[id] || {}).v || ""; },
    scrivi(id, valore, meta) {
      const tutti = this.tutti();
      if (valore.trim()) tutti[id] = Object.assign({}, meta, { v: valore, t: Date.now() });
      else delete tutti[id];
      const ok = memoria.set(CHIAVE_APPUNTI, JSON.stringify(tutti));
      if (ok && navigator.storage && navigator.storage.persist && !this._persist) { this._persist = true; navigator.storage.persist().catch(() => {}); }
      return ok;
    },
    cancellaTutto() { memoria.del(CHIAVE_APPUNTI); },
  };

  /* ---------------- tema ---------------- */
  function applicaTema(t) {
    document.documentElement.dataset.tema = t;
    const btn = $("#btn-tema");
    btn.innerHTML = t === "scuro"
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 14.5A8.5 8.5 0 0 1 9.5 3a8.5 8.5 0 1 0 11.5 11.5z"/></svg>';
    btn.setAttribute("aria-label", t === "scuro" ? "Passa al tema chiaro" : "Passa al tema scuro");
  }
  const temaSalvato = memoria.get(CHIAVE_TEMA);
  applicaTema(temaSalvato || (matchMedia("(prefers-color-scheme: dark)").matches ? "scuro" : "chiaro"));
  $("#btn-tema").addEventListener("click", () => {
    const t = document.documentElement.dataset.tema === "scuro" ? "chiaro" : "scuro";
    memoria.set(CHIAVE_TEMA, t); applicaTema(t);
  });

  /* ---------------- avvisi ---------------- */
  let timerAvviso;
  function avvisa(testo) {
    const el = $("#avviso");
    el.textContent = testo; el.classList.add("visibile");
    clearTimeout(timerAvviso); timerAvviso = setTimeout(() => el.classList.remove("visibile"), 2600);
  }

  /* ---------------- Markdown ---------------- */
  marked.use({ gfm: true, breaks: true });
  const cacheTesti = new Map();
  function scarica(url) {
    if (!cacheTesti.has(url)) {
      cacheTesti.set(url, fetch(url, { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(url); return r.text(); })
        .catch((e) => { cacheTesti.delete(url); throw e; }));
    }
    return cacheTesti.get(url);
  }
  // asterisco e croce dei salmi: segni di pausa, in colore tenue
  const conPause = (md) => md.replace(/ ?\\\*/g, '&nbsp;<span class="pausa">&#42;</span>').replace(/ ?†/g, '&nbsp;<span class="pausa">†</span>');
  async function componi(url) {
    const box = document.createElement("div");
    box.className = "testo-lettura";
    box.innerHTML = marked.parse(conPause(await scarica(url)));
    for (const inc of $$(".include", box)) {
      const tmp = document.createElement("div");
      tmp.innerHTML = marked.parse(conPause(await scarica(inc.dataset.src)));
      inc.replaceWith(...tmp.childNodes);
    }
    for (const h of $$("h1, h2, h3, h4", box)) {
      const m = h.innerHTML.match(/\s*\{([#.][^}]*)\}\s*$/);
      if (!m) continue;
      h.innerHTML = h.innerHTML.slice(0, m.index);
      for (const t of m[1].split(/\s+/)) {
        if (t.startsWith("#")) h.id = t.slice(1);
        else if (t.startsWith(".")) h.classList.add(t.slice(1));
      }
    }
    for (const a of $$("a[href^='http']", box)) { a.target = "_blank"; a.rel = "noopener"; }
    return box;
  }

  /* ---------------- campi per gli appunti ---------------- */
  let contatore = 0;
  function creaCampo({ id, etichetta, righe, meta, classe = "campo" }) {
    const wrap = document.createElement("div");
    wrap.className = classe;
    const uid = "c" + (++contatore);
    const una = righe === 1;
    wrap.innerHTML = `<label for="${uid}">${esc(etichetta)}</label>` +
      (una ? `<input type="text" id="${uid}" autocomplete="off">` : `<textarea id="${uid}" rows="3" placeholder="Scrivi qui…"></textarea>`) +
      `<div class="salvato" aria-live="polite"></div>`;
    const input = wrap.querySelector(una ? "input" : "textarea");
    const stato = wrap.querySelector(".salvato");
    input.value = appunti.leggi(id);
    const adatta = () => { if (!una) { input.style.height = "auto"; input.style.height = input.scrollHeight + 3 + "px"; } };
    let t;
    input.addEventListener("input", () => {
      adatta(); stato.textContent = "";
      clearTimeout(t);
      t = setTimeout(() => {
        const ok = appunti.scrivi(id, input.value, Object.assign({ l: etichetta }, meta));
        stato.textContent = ok ? "Salvato su questo telefono" : "Non riesco a salvare: controlla che il browser non sia in modalità privata";
      }, 450);
    });
    requestAnimationFrame(adatta);
    return wrap;
  }
  function attivaCampi(box, meta) {
    let h2 = "", h3 = "";
    for (const el of $$("h2, h3, .campo, .domande", box)) {
      if (el.tagName === "H2") { h2 = el.textContent.trim(); h3 = ""; continue; }
      if (el.tagName === "H3") { h3 = el.textContent.trim(); continue; }
      const sezione = [h2, h3].filter(Boolean).join(": ");
      const m = Object.assign({}, meta, { s: sezione });
      if (el.classList.contains("campo")) {
        el.replaceWith(creaCampo({ id: el.dataset.id, etichetta: el.dataset.label, righe: Number(el.dataset.righe) || 0, meta: m }));
      } else {
        $$("li", el).forEach((li, i) => {
          const domanda = li.textContent.trim();
          li.appendChild(creaCampo({ id: `${el.dataset.id}-${i + 1}`, etichetta: domanda, meta: m, classe: "domanda-campo" }));
        });
      }
    }
  }

  /* ---------------- copertina: il ponte dei giorni ---------------- */
  function ponteSvg(oggi, tutti = false) {
    const W = 360, x0 = 20, passo = 64, r = 24, imposta = 118, fondo = 150;
    let vani = "", arcate = "", statue = "";
    GIORNI.forEach((g, i) => {
      const cx = x0 + passo * i + passo / 2;
      vani += ` M${cx - r},${fondo} V${imposta} A${r},${r} 0 0 1 ${cx + r},${imposta} V${fondo} Z`;
      const stato = tutti ? "oggi" : oggi === null ? (adesso() < new Date(2026, 11, 27) ? "futuro" : "passato") : g.n < oggi ? "passato" : g.n === oggi ? "oggi" : "futuro";
      const riemp = stato === "oggi" ? "#e2ad3f" : "transparent";
      const colNum = stato === "oggi" ? "#13213f" : stato === "passato" ? "#7f90b6" : "#ffffff";
      arcate += `<g class="arco" tabindex="0" role="link" data-giorno="${g.n}" aria-label="${g.nome} ${g.n} dicembre">` +
        `<path class="vano" d="M${cx - r},${fondo} V${imposta} A${r},${r} 0 0 1 ${cx + r},${imposta} V${fondo} Z" fill="${riemp}" stroke="none"/>` +
        `<text x="${cx}" y="${imposta + 16}" text-anchor="middle" font-family="Unbounded, sans-serif" font-weight="700" font-size="19" fill="${colNum}">${g.n}</text>` +
        `<text x="${cx}" y="89" text-anchor="middle" font-family="Unbounded, sans-serif" font-weight="500" font-size="9.5" fill="${stato === "oggi" ? "#e2ad3f" : "#a9b8d8"}">${g.breve}</text></g>`;
    });
    for (let i = 0; i <= GIORNI.length; i++) {
      const x = x0 + passo * i;
      statue += `<rect x="${x - 1.6}" y="57" width="3.2" height="11" rx="1"/><circle cx="${x}" cy="54.5" r="2.6"/>`;
    }
    let stelle = "";
    for (let k = 0; k < 5; k++) {
      const a = Math.PI * (0.8 - 0.15 * k), sx = 180 + 46 * Math.cos(a), sy = 36 - 22 * Math.sin(a), R = 4.6;
      let pts = "";
      for (let j = 0; j < 10; j++) { const b = -Math.PI / 2 + j * Math.PI / 5, rr = j % 2 ? R * 0.42 : R; pts += `${(sx + rr * Math.cos(b)).toFixed(1)},${(sy + rr * Math.sin(b)).toFixed(1)} `; }
      stelle += `<polygon points="${pts}"/>`;
    }
    return `<svg class="ponte" viewBox="0 0 ${W} 172" role="group" aria-label="I giorni del viaggio">
      <g fill="#e2ad3f">${stelle}</g>
      <g fill="#2a3f6e">${statue}</g>
      <path fill="#2a3f6e" fill-rule="evenodd" d="M${x0 - 8},70 H${W - x0 + 8} V${fondo} H${x0 - 8} Z${vani}"/>
      <rect x="${x0 - 8}" y="68" width="${W - 2 * x0 + 16}" height="3" fill="#3d5791"/>
      <g stroke="#2f5fa7" stroke-width="1.4" stroke-linecap="round" opacity=".55">
        <path d="M30 158h40M110 158h60M200 158h30M262 158h60M70 166h30M150 166h56M240 166h40"/>
      </g>
      ${arcate}
    </svg>`;
  }

  function testoStato(oggi) {
    const d = adesso();
    if (oggi === null) {
      if (d < new Date(2026, 11, 27)) {
        const giorni = Math.ceil((new Date(2026, 11, 27) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
        return { html: `Si parte domenica 27 dicembre, la sera. ${giorni === 1 ? "Manca <em>1 giorno</em>" : `Mancano <em>${giorni} giorni</em>`}.`, giorno: 28, prima: true };
      }
      return { html: "Il viaggio è finito, ma i tuoi appunti restano qui: puoi rileggerli e scaricarli.", appunti: true };
    }
    if (oggi === 27) return { html: "Si parte <em>stasera</em>: buon viaggio!", giorno: 28, prima: true };
    if (oggi === 31) return { html: "<em>Bentornati a casa.</em> I tuoi appunti restano qui: puoi rileggerli e scaricarli.", appunti: true };
    const g = nomeGiorno(oggi);
    return { html: `Oggi è <em>${g.nome.toLowerCase()} ${oggi}</em>: ${VISITE[oggi].titolo.charAt(0).toLowerCase() + VISITE[oggi].titolo.slice(1)}.`, giorno: oggi };
  }

  /* ---------------- vista Programma ---------------- */
  let installaEvento = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installaEvento = e; });

  async function vistaProgramma(vista, ancora) {
    const oggi = giornoDelViaggio();
    const st = testoStato(oggi);
    let pulsanti = "";
    if (st.giorno) {
      pulsanti = `<a class="pulsante" href="#/visite/${st.giorno}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>Visita</a>` +
        `<a class="pulsante secondario" href="#/riflettere/${st.prima ? 27 : st.giorno}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 4.6L18.8 8l-3.7 3.2 1.1 4.8L12 13.5 7.8 16l1.1-4.8L5.2 8l4.9-.4z"/></svg>Prega</a>`;
    } else if (st.appunti) {
      pulsanti = `<a class="pulsante intero" href="#/appunti">I miei appunti</a>`;
    }
    vista.innerHTML = `
      <div class="copertina"><div class="copertina-int">
        <h1><span>Sul</span><span>ponte</span></h1>
        <p class="sotto"><b>Vacanza invernale a Praga e Norimberga</b><br>28–30 dicembre 2026, Gruppo Giovani della CP Madonna del Carmine, Luino</p>
        ${ponteSvg(oggi)}
        <p class="stato">${st.html}</p>
        <div class="scorciatoie">${pulsanti}</div>
        <a class="aiuto" href="#/viaggio/perso">
          <span class="aiuto-icona" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.6"/><path d="M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9"/></svg></span>
          <span><b>Se mi perdo</b><small>Cosa fare, l'indirizzo dell'ostello e i numeri utili</small></span>
        </a>
      </div></div>
      <div class="colonna" id="programma-corpo"><p class="caricamento">Carico il programma…</p></div>`;
    $$(".arco", vista).forEach((a) => {
      const vai = () => { const t = document.getElementById("g" + a.dataset.giorno); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); };
      a.addEventListener("click", vai);
      a.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); vai(); } });
    });

    const corpo = $("#programma-corpo", vista);
    const box = await componi("contenuti/programma.md");
    box.classList.add("sezione-programma");
    // ogni giorno diventa un blocco con la data a sinistra
    for (const h of $$("h2[id^='g']", box)) {
      const n = Number(h.id.slice(1));
      const g = nomeGiorno(n);
      if (!g) continue;
      const blocco = document.createElement("div");
      blocco.className = "giorno" + (n === oggi ? " oggi" : "");
      blocco.id = h.id; h.removeAttribute("id");
      blocco.innerHTML = `<div class="giorno-data" aria-hidden="true"><b>${n}</b><small>${g.breve}</small></div><div class="giorno-corpo"></div>`;
      const c = $(".giorno-corpo", blocco);
      h.replaceWith(blocco); c.appendChild(h);
      while (blocco.nextSibling && !(blocco.nextSibling.tagName === "H2")) c.appendChild(blocco.nextSibling);
      if (VISITE[n]) {
        c.insertAdjacentHTML("beforeend", `<div class="giorno-link"><a href="#/visite/${n}">Le visite del ${n}</a><a href="#/riflettere/${n}">Per riflettere</a></div>`);
      } else if (n === 27) {
        c.insertAdjacentHTML("beforeend", `<div class="giorno-link"><a href="#/riflettere/27">La preghiera della partenza</a></div>`);
      }
    }
    corpo.innerHTML = "";
    corpo.appendChild(installaBox());
    corpo.appendChild(box);
    const fonti = document.createElement("details");
    fonti.className = "fonti";
    fonti.innerHTML = "<summary>Fonti e note sui testi</summary>";
    fonti.appendChild(await componi("contenuti/fonti.md"));
    corpo.appendChild(fonti);
    if (ancora) { const t = document.getElementById(ancora); if (t) t.scrollIntoView({ block: "start" }); }
  }

  function installaBox() {
    const box = document.createElement("div");
    const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    if (standalone || memoria.get(CHIAVE_INSTALLA)) return box;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    box.className = "installa";
    box.innerHTML = `<h2>Mettila sulla schermata Home</h2>
      <p>Così l'app si apre come le altre, funziona anche senza rete e i tuoi appunti restano al sicuro.
      ${ios ? "In Safari tocca il pulsante Condividi, poi «Aggiungi alla schermata Home»." : "In Chrome apri il menu, poi «Installa app» o «Aggiungi a schermata Home»."}</p>
      <div class="riga">${installaEvento ? '<button class="pulsante" type="button" data-azione="installa">Installa l’app</button>' : ""}
      <button class="pulsante contorno" type="button" data-azione="chiudi">Ho capito</button></div>`;
    box.addEventListener("click", async (e) => {
      const az = e.target.closest("[data-azione]");
      if (!az) return;
      if (az.dataset.azione === "installa" && installaEvento) { installaEvento.prompt(); await installaEvento.userChoice; installaEvento = null; }
      memoria.set(CHIAVE_INSTALLA, "1"); box.remove();
    });
    return box;
  }

  /* ---------------- selettore dei giorni ---------------- */
  const GIORNI_SEZIONE = { visite: [28, 29, 30], riflettere: [27, 28, 29, 30] };
  function selettore(sezione, attivo) {
    const elenco = GIORNI_SEZIONE[sezione];
    const voci = elenco.map((n) => {
      const sotto = sezione === "visite" ? VISITE[n].luogo : nomeGiorno(n).nome;
      return `<a href="#/${sezione}/${n}" ${n === attivo ? 'aria-current="true"' : ""}><b>${n}</b><small>${sotto}</small></a>`;
    }).join("");
    return `<div class="giorni"><nav class="giorni-scelta" style="--n:${elenco.length}" aria-label="Scegli il giorno">${voci}</nav></div>`;
  }
  function giornoScelto(sezione, richiesto) {
    const elenco = GIORNI_SEZIONE[sezione];
    const n = Number(richiesto);
    if (elenco.includes(n)) { memoria.set("sulponte.giorno." + sezione, String(n)); return n; }
    const oggi = giornoDelViaggio();
    if (elenco.includes(oggi)) return oggi;
    if (oggi === 27) return elenco[0];
    const salvato = Number(memoria.get("sulponte.giorno." + sezione));
    return elenco.includes(salvato) ? salvato : elenco[0];
  }

  /* ---------------- vista Visite ---------------- */
  const tornaMappa = document.createElement("button");
  tornaMappa.type = "button";
  tornaMappa.className = "torna-mappa";
  tornaMappa.setAttribute("aria-label", "Torna alla mappa");
  tornaMappa.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  tornaMappa.tabIndex = -1;
  document.body.appendChild(tornaMappa);
  let osservaMappa = null;
  function mostraTornaMappa(si) {
    tornaMappa.classList.toggle("visibile", si);
    tornaMappa.tabIndex = si ? 0 : -1;
  }
  tornaMappa.addEventListener("click", () => {
    const m = $("#vista-visite .mappa");
    if (m) m.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  });
  function seguiMappa(vista) {
    if (osservaMappa) osservaMappa.disconnect();
    mostraTornaMappa(false);
    const m = $(".mappa", vista);
    if (!m || !("IntersectionObserver" in window)) return;
    osservaMappa = new IntersectionObserver(([e]) => mostraTornaMappa(!e.isIntersecting && e.boundingClientRect.top < 0));
    osservaMappa.observe(m);
  }
  function idTappa(chiave) {
    if (chiave === "★") return "tappa-nepomuceno";
    if (chiave === "+") return "tappa-messa";
    return "tappa-" + chiave;
  }
  function vaiAllaTappa(giorno, chiave) {
    location.hash = `#/visite/${giorno}/${idTappa(chiave)}`;
  }
  function evidenzia(id) {
    const t = document.getElementById(id);
    if (!t) return;
    t.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    t.classList.remove("evidenza"); void t.offsetWidth; t.classList.add("evidenza");
  }

  async function vistaVisite(vista, richiesto, ancora) {
    const n = giornoScelto("visite", richiesto);
    const g = nomeGiorno(n);
    vista.innerHTML = selettore("visite", n) +
      `<div class="titolo-pagina"><h1>${VISITE[n].titolo}</h1><p>${g.nome} ${n} dicembre, ${VISITE[n].luogo}</p></div>
       <div class="colonna" id="visite-corpo"><p class="caricamento">Carico le visite…</p></div>`;
    const box = await componi(`contenuti/visite-${n}.md`);
    let colore = "grigio";
    for (const el of $$("h2, h3", box)) {
      if (el.tagName === "H2") {
        const c = COLORI.find((k) => el.classList.contains(k));
        if (c) { colore = c; el.classList.add("gruppo"); }
        continue;
      }
      const m = el.textContent.match(/^\[([^\]]+)\]\s+/);
      if (!m) continue;
      const chiave = m[1];
      el.innerHTML = el.innerHTML.replace(/^\s*\[[^\]]+\]\s+/, "");
      el.id = idTappa(chiave);
      el.classList.add("tappa", "gruppo", colore);
      const extra = chiave === "★" ? " stella" : chiave === "P" ? " grigio" : "";
      el.innerHTML = `<span class="numero${extra}" aria-hidden="true">${esc(chiave)}</span><span>${el.innerHTML}</span>`;
    }
    for (const div of $$(".mappa", box)) await preparaMappa(div, n);
    for (const d of $$("div.sfida", box)) preparaSfida(d, n);
    attivaCampi(box, { g: n, p: `#/visite/${n}` });
    const corpo = $("#visite-corpo", vista);
    corpo.innerHTML = ""; corpo.appendChild(box);
    seguiMappa(vista);
    if (ancora) requestAnimationFrame(() => evidenzia(ancora));
  }

  async function preparaMappa(div, giorno) {
    try {
      div.innerHTML = await scarica(div.dataset.src);
    } catch (e) {
      div.innerHTML = '<p class="caricamento">Mappa non disponibile senza rete.</p>';
      return;
    }
    const svg = $("svg", div);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", div.dataset.alt || "Mappa");
    collegaTappe(svg, giorno, false);
    const comandi = document.createElement("div");
    comandi.className = "mappa-comandi";
    if (navigator.geolocation && svg.dataset.lon0) {
      const dove = document.createElement("button");
      dove.type = "button"; dove.className = "mappa-dove"; dove.textContent = "Dove sono"; dove.setAttribute("aria-pressed", "false");
      dove.addEventListener("click", cambiaPosizione);
      comandi.appendChild(dove);
    }
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "mappa-ingrandisci"; btn.textContent = "Ingrandisci";
    btn.addEventListener("click", () => apriZoom(svg, giorno, `Mappa del ${giorno} dicembre`));
    comandi.appendChild(btn);
    div.appendChild(comandi);
    if (guardaPos !== null) { disegnaPosizione(); bottoniPosizione(ultimaPos ? "acceso" : "cerco"); }
  }
  function collegaTappe(svg, giorno, chiudiZoom) {
    $$(".stop", svg).forEach((s) => {
      const vai = () => { if (chiudiZoom) chiudiLoZoom(); vaiAllaTappa(giorno, s.dataset.stop); };
      s.addEventListener("click", vai);
      s.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); vai(); } });
    });
  }
  function apriZoom(svg, giorno, titolo) {
    const area = $("#zoom-area");
    area.innerHTML = "";
    const copia = svg.cloneNode(true);
    area.appendChild(copia);
    collegaTappe(copia, giorno, true);
    $("#zoom-titolo").textContent = titolo || "Mappa";
    $("#zoom").hidden = false;
    document.body.style.overflow = "hidden";
    area.scrollLeft = (area.scrollWidth - area.clientWidth) / 2;
    area.scrollTop = (area.scrollHeight - area.clientHeight) / 2;
    const io = copia.querySelector(".io .punto");
    if (io && io.closest(".io").style.display !== "none") {
      const r = io.getBoundingClientRect(), ra = area.getBoundingClientRect();
      area.scrollLeft += r.left + r.width / 2 - (ra.left + ra.width / 2);
      area.scrollTop += r.top + r.height / 2 - (ra.top + ra.height / 2);
    }
    $("#zoom-chiudi").focus();
  }
  function chiudiLoZoom() { $("#zoom").hidden = true; document.body.style.overflow = ""; }
  $("#zoom-chiudi").addEventListener("click", chiudiLoZoom);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#zoom").hidden) chiudiLoZoom(); });

  /* ---------------- vista Per riflettere ---------------- */
  const SIMBOLI = {
    mattino: '<svg viewBox="0 0 24 24"><circle cx="12" cy="14" r="4"/><path d="M12 5v2M5.6 7.6l1.4 1.4M18.4 7.6 17 9M3 18h18M3 14h1.5M19.5 14H21"/></svg>',
    messa: '<svg viewBox="0 0 24 24"><path d="M12 3v18M7 8h10"/></svg>',
    partenza: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="13" rx="2.5"/><path d="M4 11h16M8 20v-3M16 20v-3M7.5 14h1M15.5 14h1"/></svg>',
    stile: '<svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2.5 19c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5M14 14.3c.8-.4 1.6-.6 2.5-.6 2.3 0 4.2 1.5 4.8 4.8"/></svg>',
    sera: '<svg viewBox="0 0 24 24"><path d="M19 15.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 10.5z"/><path d="M18 3.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/></svg>',
  };
  function momentoDiDefault(n) {
    const d = adesso();
    if (giornoDelViaggio(d) !== n) return null;
    const h = d.getHours();
    return h < 11 ? "mattino" : h < 17 ? "messa" : "sera";
  }

  async function vistaRiflettere(vista, richiesto, ancora) {
    const n = giornoScelto("riflettere", richiesto);
    const g = nomeGiorno(n);
    vista.innerHTML = selettore("riflettere", n) +
      `<div class="titolo-pagina"><h1>${RIFLETTERE[n].titolo}</h1><p>${g.nome} ${n} dicembre: ${RIFLETTERE[n].sotto}</p></div>
       <div class="colonna" id="riflettere-corpo"><p class="caricamento">Carico i testi…</p></div>`;
    const box = await componi(`contenuti/riflettere-${n}.md`);
    attivaCampi(box, { g: n, p: `#/riflettere/${n}` });
    nomePinkas(box);
    // ogni titolo di secondo livello diventa un momento che si apre e si chiude
    const aperto = ancora || momentoDiDefault(n) || (n === 27 ? "partenza" : null);
    const momenti = document.createElement("div");
    let corrente = null;
    for (const nodo of Array.from(box.childNodes)) {
      if (nodo.tagName === "H2") {
        const tipo = ["mattino", "messa", "sera", "partenza", "stile"].find((k) => nodo.classList.contains(k)) || "sera";
        const sez = document.createElement("section");
        sez.className = `momento ${tipo}`; sez.id = tipo;
        const sotto = { mattino: "Prima di uscire", messa: "", sera: "Riflessione e Compieta", partenza: "Ore 19.00, sul pullman alla partenza", stile: "Per tutti i giorni del viaggio" }[tipo];
        const corpoId = `corpo-${tipo}`;
        const h2 = document.createElement("h2");
        h2.innerHTML = `<button class="momento-apri" type="button" aria-expanded="false" aria-controls="${corpoId}">
          <span class="simbolo" aria-hidden="true">${SIMBOLI[tipo]}</span>
          <span>${nodo.innerHTML}<small>${sotto}</small></span>
          <svg class="freccia" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>`;
        const corpo = document.createElement("div");
        corpo.className = "momento-corpo testo-lettura"; corpo.id = corpoId; corpo.hidden = true;
        sez.append(h2, corpo);
        momenti.appendChild(sez);
        corrente = corpo;
        continue;
      }
      if (corrente) corrente.appendChild(nodo);
    }
    // sottotitolo della Messa: l'orario
    const sm = $("#messa small", momenti), or = $("#corpo-messa .orario", momenti);
    if (sm && or) sm.textContent = or.textContent.startsWith("Orario e luogo") ? "Orario e luogo da comunicare" : or.textContent.split(" – ")[0];
    $$(".momento", momenti).forEach((sez) => {
      const btn = $(".momento-apri", sez), corpo = $(".momento-corpo", sez);
      const imposta = (apri) => { corpo.hidden = !apri; btn.setAttribute("aria-expanded", String(apri)); sez.classList.toggle("aperto", apri); };
      btn.addEventListener("click", () => {
        const apri = corpo.hidden; imposta(apri);
        if (apri) $$("textarea", corpo).forEach((t) => { t.style.height = "auto"; t.style.height = t.scrollHeight + 3 + "px"; });
        else if (sez.getBoundingClientRect().top < 0) sez.scrollIntoView({ block: "start" });
      });
      if (sez.id === aperto) imposta(true);
    });
    const corpo = $("#riflettere-corpo", vista);
    corpo.innerHTML = ""; corpo.appendChild(momenti);
    if (aperto && ancora) requestAnimationFrame(() => { const t = document.getElementById(aperto); if (t) t.scrollIntoView({ block: "start" }); });
    requestAnimationFrame(() => $$("textarea", momenti).forEach((t) => { if (t.offsetParent) { t.style.height = "auto"; t.style.height = t.scrollHeight + 3 + "px"; } }));
  }

  function nomePinkas(box) {
    for (const el of $$(".nome-pinkas", box)) {
      const nome = appunti.leggi("pinkas-nome").trim(), data = appunti.leggi("pinkas-data").trim();
      el.innerHTML = nome
        ? `Il nome che hai scelto nella Sinagoga Pinkas:<b>${esc(nome)}</b>${data ? esc(data) : ""}`
        : `Non hai ancora scritto un nome. Puoi farlo nelle <a href="#/visite/28/tappa-14">visite del 28, alla Sinagoga Pinkas</a>.`;
    }
  }

  /* ---------------- vista Appunti ---------------- */
  function testoAppunti() {
    const tutti = appunti.tutti();
    const righe = ["Sul ponte – I miei appunti", "Vacanza invernale a Praga e Norimberga, 28–30 dicembre 2026", ""];
    for (const gr of gruppiAppunti(tutti)) {
      righe.push(`== ${gr.titolo} ==`, "");
      for (const a of gr.voci) righe.push(a.l, a.v.trim(), "");
    }
    return righe.join("\n");
  }
  function gruppiAppunti(tutti) {
    const voci = Object.entries(tutti).map(([id, a]) => Object.assign({ id }, a));
    const ordine = (a) => (a.g || 99) * 10 + (a.p && a.p.includes("visite") ? 0 : 1);
    voci.sort((a, b) => ordine(a) - ordine(b) || (a.t || 0) - (b.t || 0));
    const gruppi = [];
    for (const v of voci) {
      const g = nomeGiorno(v.g);
      const titolo = `${g ? `${g.nome} ${g.n} dicembre` : "Altro"}, ${v.p && v.p.includes("visite") ? "visite" : "per riflettere"}`;
      let gr = gruppi.find((x) => x.titolo === titolo);
      if (!gr) { gr = { titolo, voci: [] }; gruppi.push(gr); }
      gr.voci.push(v);
    }
    return gruppi;
  }
  function vistaAppunti(vista) {
    const tutti = appunti.tutti();
    const gruppi = gruppiAppunti(tutti);
    const condividi = navigator.share ? '<button class="pulsante" type="button" data-azione="condividi">Condividi</button>' : "";
    vista.innerHTML = `<div class="colonna">
      <div class="titolo-pagina"><h1>I miei appunti</h1>
      <p>Restano solo su questo telefono, in questo browser. Prima di cancellare i dati del browser o di cambiare telefono, scaricali.</p>
      <p style="margin-top:1rem"><a class="pulsante" href="#/diario">Apri il mio diario del viaggio</a></p></div>
      ${gruppi.length ? `<div class="appunti-azioni">${condividi}
        <button class="pulsante ${condividi ? "contorno" : ""}" type="button" data-azione="scarica">Scarica come testo</button>
        <button class="pulsante contorno" type="button" data-azione="copia">Copia</button></div>` : ""}
      <div id="appunti-lista"></div>
      ${gruppi.length ? '<p style="margin-top:2.4rem"><button class="pulsante pericolo" type="button" data-azione="cancella">Cancella tutti gli appunti</button></p>' : ""}
    </div>`;
    const lista = $("#appunti-lista", vista);
    if (!gruppi.length) {
      lista.innerHTML = `<div class="vuoto"><p>Non hai ancora scritto niente.</p>
        <p>Trovi gli spazi per scrivere in <a href="#/riflettere">Per riflettere</a>, sotto le domande di ogni sera, e nelle visite del 28, alla Sinagoga Pinkas.</p></div>`;
    }
    for (const gr of gruppi) {
      const sez = document.createElement("section");
      sez.className = "appunti-gruppo";
      sez.innerHTML = `<h2>${esc(gr.titolo)}</h2>` + gr.voci.map((a) =>
        `<article class="appunto"><h3>${esc(a.l)}</h3><p>${esc(a.v.trim())}</p>${a.p ? `<a href="${esc(a.p)}">Apri la pagina</a>` : ""}</article>`).join("");
      lista.appendChild(sez);
    }
    vista.onclick = async (e) => {
      const az = e.target.closest("[data-azione]");
      if (!az) return;
      const testo = testoAppunti();
      if (az.dataset.azione === "condividi") {
        try { await navigator.share({ title: "Sul ponte – I miei appunti", text: testo }); } catch (err) { /* annullato */ }
      } else if (az.dataset.azione === "scarica") {
        const url = URL.createObjectURL(new Blob([testo], { type: "text/plain;charset=utf-8" }));
        const a = document.createElement("a");
        a.href = url; a.download = "Sul ponte - i miei appunti.txt";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        avvisa("File scaricato");
      } else if (az.dataset.azione === "copia") {
        try { await navigator.clipboard.writeText(testo); avvisa("Appunti copiati"); } catch (err) { avvisa("Non riesco a copiare: usa «Scarica come testo»"); }
      } else if (az.dataset.azione === "cancella") {
        if (confirm("Vuoi cancellare tutti i tuoi appunti da questo telefono? Non si possono recuperare.")) {
          window.scrollTo(0, 0); appunti.cancellaTutto(); avvisa("Appunti cancellati"); vistaAppunti(vista);
        }
      }
    };
  }

  /* ---------------- sfide del giorno ---------------- */
  const CHIAVE_SFIDE = "sulponte.sfide.v1";
  const sfide = {
    tutte() { try { return JSON.parse(memoria.get(CHIAVE_SFIDE, "{}")) || {}; } catch (e) { return {}; } },
    segna(k, si, meta) {
      const t = this.tutte();
      if (si) t[k] = Object.assign({ t: Date.now() }, meta); else delete t[k];
      memoria.set(CHIAVE_SFIDE, JSON.stringify(t));
    },
    totali() { try { return JSON.parse(memoria.get(CHIAVE_SFIDE + ".totali", "{}")) || {}; } catch (e) { return {}; } },
    registraTotale(id, n) { const t = this.totali(); t[id] = n; memoria.set(CHIAVE_SFIDE + ".totali", JSON.stringify(t)); },
  };
  function preparaSfida(div, giorno) {
    const id = div.dataset.id;
    const voci = $$("li", div);
    const fatte = sfide.tutte();
    sfide.registraTotale(id, voci.length);
    const righe = voci.map((li, i) => {
      let html = li.innerHTML.trim(), link = "";
      const m = html.match(/\s*\{([^}]+)\}\s*$/);
      if (m) { html = html.slice(0, m.index); link = `<a class="sfida-scheda" href="#/visite/${giorno}/${idTappa(m[1].trim())}">scheda</a>`; }
      const k = `${id}-${i + 1}`;
      return `<li><label><input type="checkbox" data-k="${k}" ${fatte[k] ? "checked" : ""}><span class="sfida-testo">${html}</span></label>${link}</li>`;
    }).join("");
    const det = document.createElement("details");
    det.className = "sfida";
    det.innerHTML = `<summary><span class="sfida-titolo">La sfida del giorno</span><span class="sfida-conto"></span></summary>
      <p class="sfida-intro">Cerca questi dettagli durante le visite e spuntali quando li trovi.</p>
      <ul>${righe}</ul><p class="sfida-fine" hidden>Sfida completata: hai trovato tutto!</p>`;
    const aggiorna = () => {
      const n = $$("input:checked", det).length;
      $(".sfida-conto", det).textContent = `${n} su ${voci.length}`;
      $(".sfida-fine", det).hidden = n < voci.length;
      det.classList.toggle("completa", n === voci.length);
      return n;
    };
    det.addEventListener("change", (e) => {
      const c = e.target.closest("input[data-k]");
      if (!c) return;
      sfide.segna(c.dataset.k, c.checked, { g: giorno, l: c.parentElement.querySelector(".sfida-testo").textContent.trim() });
      if (aggiorna() === voci.length && c.checked) avvisa("Sfida completata!");
    });
    aggiorna();
    div.replaceWith(det);
  }

  /* ---------------- dove sono, sulle mappe ---------------- */
  const SVGNS = "http://www.w3.org/2000/svg";
  let guardaPos = null, ultimaPos = null, avvisatoFuori = false;
  function geoDi(svg) {
    const d = svg.dataset;
    return { lon0: +d.lon0, lat1: +d.lat1, s: +d.s, ox: +d.ox, oy: +d.oy, kx: +d.kx, ky: +d.ky };
  }
  function disegnaPosizione() {
    let fuori = null;
    for (const svg of $$("svg[data-lon0]")) {
      let io = svg.querySelector(".io");
      if (!ultimaPos) { if (io) io.remove(); continue; }
      const g = geoDi(svg), { latitude: la, longitude: lo, accuracy: acc } = ultimaPos.coords;
      const x = g.ox + (lo - g.lon0) * g.kx * g.s, y = g.oy + (g.lat1 - la) * g.ky * g.s;
      const vb = svg.viewBox.baseVal;
      const dentro = x >= vb.x && x <= vb.x + vb.width && y >= vb.y && y <= vb.y + vb.height;
      if (!io) {
        io = document.createElementNS(SVGNS, "g");
        io.setAttribute("class", "io");
        for (const c of ["alone", "punto"]) { const el = document.createElementNS(SVGNS, "circle"); el.setAttribute("class", c); io.appendChild(el); }
        svg.appendChild(io);
      }
      io.style.display = dentro ? "" : "none";
      const [alone, punto] = io.querySelectorAll("circle");
      alone.setAttribute("r", Math.min(Math.max(acc * g.s, 16), 420).toFixed(1));
      punto.setAttribute("r", "11");
      for (const c of [alone, punto]) { c.setAttribute("cx", x.toFixed(1)); c.setAttribute("cy", y.toFixed(1)); }
      if (!dentro && fuori === null) {
        const lonC = g.lon0 + (vb.x + vb.width / 2 - g.ox) / (g.kx * g.s), latC = g.lat1 - (vb.y + vb.height / 2 - g.oy) / (g.ky * g.s);
        fuori = Math.hypot((lo - lonC) * g.kx, (la - latC) * g.ky) / 1000;
      }
    }
    if (fuori !== null && !avvisatoFuori) {
      avvisatoFuori = true;
      avvisa(fuori < 10 ? `Sei fuori da questa mappa, a circa ${fuori.toFixed(1).replace(".", ",")} km dalla zona` : `Sei fuori da questa mappa, a circa ${Math.round(fuori)} km`);
    }
  }
  function bottoniPosizione(stato) {
    $$(".mappa-dove").forEach((b) => {
      b.classList.toggle("attivo", stato !== "spento");
      b.setAttribute("aria-pressed", String(stato !== "spento"));
      b.textContent = stato === "cerco" ? "Cerco…" : stato === "acceso" ? "Nascondi posizione" : "Dove sono";
    });
  }
  function fermaPosizione() {
    if (guardaPos !== null && navigator.geolocation) navigator.geolocation.clearWatch(guardaPos);
    guardaPos = null; ultimaPos = null;
    disegnaPosizione(); bottoniPosizione("spento");
  }
  function cambiaPosizione() {
    if (guardaPos !== null) { fermaPosizione(); return; }
    if (!navigator.geolocation) { avvisa("Questo telefono non permette di trovare la posizione"); return; }
    avvisatoFuori = false;
    bottoniPosizione("cerco");
    guardaPos = navigator.geolocation.watchPosition(
      (p) => { ultimaPos = p; bottoniPosizione("acceso"); disegnaPosizione(); },
      (err) => {
        if (err.code === 1) { fermaPosizione(); avvisa("Per vedere dove sei, consenti la posizione al browser nelle impostazioni del telefono"); return; }
        // segnale debole o in attesa: si continua a cercare, senza spegnere
        if (!ultimaPos) avvisa("Sto ancora cercando la posizione: all'aperto il segnale è migliore");
      },
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 30000 });
  }

  /* ---------------- in viaggio: se mi perdo, frasi utili, convertitore ---------------- */
  const CHIAVE_CAMBIO = "sulponte.cambio";
  let vociSintesi = [];
  const caricaVoci = () => { vociSintesi = window.speechSynthesis ? speechSynthesis.getVoices() : []; };
  if (window.speechSynthesis) {
    caricaVoci();
    if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", caricaVoci);
  }
  function parla(testo, codice, lingua, btn) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { avvisa("Questo browser non sa leggere ad alta voce: segui la pronuncia scritta"); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(testo);
    u.lang = codice; u.rate = 0.8;
    const cod = codice.toLowerCase(), pref = cod.slice(0, 2);
    const voce = vociSintesi.find((v) => v.lang.toLowerCase().replace("_", "-") === cod) || vociSintesi.find((v) => v.lang.toLowerCase().startsWith(pref));
    if (voce) u.voice = voce;
    else if (vociSintesi.length) avvisa(`Sul telefono manca una voce in ${lingua.toLowerCase()}: la pronuncia potrebbe non essere giusta`);
    $$(".parla.attivo").forEach((b) => b.classList.remove("attivo"));
    btn.classList.add("attivo");
    u.onend = u.onerror = () => btn.classList.remove("attivo");
    speechSynthesis.speak(u);
  }
  // audio registrati: si scaricano in anticipo, così suonano subito e anche senza rete
  const audioPronti = new Map();
  let audioCorrente = null;
  function preparaAudio(src) {
    if (audioPronti.has(src)) return;
    audioPronti.set(src, null);
    fetch(src).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => audioPronti.set(src, URL.createObjectURL(b))).catch(() => audioPronti.delete(src));
  }
  function suona(src, btn, ripiego) {
    if (audioCorrente) { audioCorrente.pause(); audioCorrente = null; }
    if (window.speechSynthesis) speechSynthesis.cancel();
    $$(".parla.attivo").forEach((b) => b.classList.remove("attivo"));
    const a = new Audio(audioPronti.get(src) || src);
    audioCorrente = a;
    btn.classList.add("attivo");
    const fine = () => btn.classList.remove("attivo");
    a.addEventListener("ended", fine); a.addEventListener("pause", fine);
    a.play().catch(() => { fine(); ripiego(); });
  }
  const numero = (s) => parseFloat(String(s).replace(/\s/g, "").replace(",", "."));
  const formato = (n, cifre = 2) => isFinite(n) ? n.toLocaleString("it-IT", { minimumFractionDigits: 0, maximumFractionDigits: cifre }) : "";
  const ALTOPARLANTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';

  async function vistaViaggio(vista) {
    const dati = JSON.parse(await scarica("contenuti/viaggio.json"));
    const menu = JSON.parse(await scarica("contenuti/menu-ufleku.json"));
    const gruppiMenu = [...new Set(menu.sezioni.map((s) => s.gruppo))].sort((x, y) => (x === "Cibo" ? -1 : y === "Cibo" ? 1 : 0));
    const menuHtml = menu.sezioni.map((s) => `
      <div class="menu-sez" data-gruppo="${esc(s.gruppo)}">
        <h3>${esc(s.titolo)}</h3>
        <ul>${s.voci.map((v) => `
          <li><span class="menu-q">${esc(v.q)}</span>
            <div class="menu-nome"><b>${esc(v.it)}</b><small lang="cs">${esc(v.cs)}</small>${v.nota ? `<small class="menu-nota">${esc(v.nota)}</small>` : ""}</div>
            <div class="menu-prezzo"><b>${v.kc} Kč</b><span class="eur" data-kc="${v.kc}"></span></div></li>`).join("")}
        </ul>
      </div>`).join("");
    const a = dati.alloggio, don = dati.don;
    const tel = (t) => "tel:" + t.replace(/[^+\d]/g, "");
    const frasi = dati.frasi.map((gr, gi) => `
      <div class="frasi-gruppo">
        <h3>${esc(gr.lingua)}<small>per ${esc(gr.dove)}</small></h3>
        ${gr.nota ? `<p class="frasi-nota">${esc(gr.nota)}</p>` : ""}
        <ul class="frasi">${gr.voci.map((v, vi) => `
          <li><button type="button" class="parla" data-g="${gi}" data-v="${vi}" aria-label="Ascolta: ${esc(v.testo)}">${ALTOPARLANTE}</button>
            <div><b lang="${esc(gr.codice)}">${esc(v.testo)}</b><span class="frase-it">${esc(v.it)}</span><span class="frase-pron">si legge: ${esc(v.pronuncia)}</span></div></li>`).join("")}
        </ul>
      </div>`).join("");
    vista.innerHTML = `<div class="colonna">
      <div class="titolo-pagina"><h1>In viaggio</h1><p>Le cose utili da avere sempre a portata di mano, anche senza rete.</p></div>

      <section class="perso" id="perso">
        <h2>Se mi perdo</h2>
        <ol class="passi">
          <li><b>Fermati e resta dove sei.</b> Ci si ritrova più facilmente se almeno uno sta fermo.</li>
          <li><b>Chiama il don.</b><a class="pulsante" href="${tel(don.telefono)}">Chiama ${esc(don.nome)}</a></li>
          <li><b>Se devi tornare all'ostello,</b> prendi un taxi e mostra l'indirizzo all'autista.<button type="button" class="pulsante contorno" data-azione="tassista">Mostra al tassista</button></li>
          <li><b>In caso di emergenza</b> chiama il <a href="tel:112">112</a>: vale in Repubblica Ceca e in Germania.
            Se qualcuno ti aiuta, mostragli questo messaggio con il numero del don:
            <span class="messaggio-lingue">${dati.messaggio.traduzioni.map((m, i) => `<button type="button" class="pulsante contorno" data-messaggio="${i}">${esc(m.lingua)}</button>`).join("")}</span></li>
        </ol>
        <div class="indirizzo">
          <b>${esc(a.nome)}</b><span>${esc(a.indirizzo)}</span><span>${esc(a.citta)}</span>
          <a href="${tel(a.telefono)}">Ostello: ${esc(a.telefono)}</a>
        </div>
      </section>

      <section class="strumento" id="frasi">
        <h2>Frasi utili</h2>
        <p class="strumento-intro">Tocca l'altoparlante per sentire la frase: gli audio funzionano anche senza rete.</p>
        ${frasi}
      </section>

      <section class="strumento" id="menu">
        <h2>Il menù di ${esc(menu.nome)}</h2>
        <p class="strumento-intro">La birreria della cena di martedì 29, con i piatti tradotti e i prezzi in corone e in euro. Il nome in ceco aiuta a ordinare.</p>
        <div class="menu-scelta">${gruppiMenu.map((g, i) => `<button type="button" data-gruppo="${esc(g)}" aria-pressed="${i === 0}">${esc(g)}</button>`).join("")}</div>
        <div class="menu-lista">${menuHtml}</div>
        <p class="cambio-nota">${esc(menu.note)}</p>
      </section>

      <section class="strumento" id="convertitore">
        <h2>Convertitore</h2>
        <div class="cambio-campi">
          <label>Corone<span class="valuta">Kč</span><input type="text" inputmode="decimal" id="czk" autocomplete="off" placeholder="0"></label>
          <label>Euro<span class="valuta">€</span><input type="text" inputmode="decimal" id="eur" autocomplete="off" placeholder="0"></label>
        </div>
        <div class="cambio-rapidi">${[50, 100, 200, 500, 1000].map((v) => `<button type="button" data-czk="${v}">${v} Kč</button>`).join("")}</div>
        <div class="cambio-tasso">
          <label for="tasso">Cambio: 1 € =</label><input type="text" inputmode="decimal" id="tasso" autocomplete="off"><span>Kč</span>
          <button type="button" class="testo-link" data-azione="tasso-originale">Ripristina</button>
        </div>
        <p class="cambio-nota">${esc(dati.cambio.nota)}</p>
      </section>
    </div>`;

    dati.frasi.forEach((gr) => gr.voci.forEach((v) => { if (v.audio) preparaAudio(v.audio); }));
    $$(".parla", vista).forEach((b) => b.addEventListener("click", () => {
      const gr = dati.frasi[+b.dataset.g], v = gr.voci[+b.dataset.v];
      const sintesi = () => parla(v.testo, gr.codice, gr.lingua, b);
      if (v.audio) suona(v.audio, b, sintesi); else sintesi();
    }));
    $('[data-azione="tassista"]', vista).addEventListener("click", () => mostraCartello(`
      <p class="cartello-sopra" lang="cs">Prosím, odvezte mě na tuto adresu:</p>
      <p class="cartello-nome">${esc(a.nome)}</p>
      <p class="cartello-ind">${esc(a.indirizzo)}<br>${esc(a.citta)}</p>
      <p class="cartello-it">Per favore, mi porti a questo indirizzo.</p>`));
    $$("[data-messaggio]", vista).forEach((b) => b.addEventListener("click", () => {
      const m = dati.messaggio, tr = m.traduzioni[+b.dataset.messaggio];
      mostraCartello(`
        <p class="cartello-lingua">${esc(tr.etichetta)}</p>
        <p class="cartello-testo" lang="${esc(tr.codice)}">${esc(tr.testo)}</p>
        <a class="cartello-tel" href="${tel(m.telefono)}">${esc(m.telefono)}</a>
        <p class="cartello-it">${esc(m.it)}</p>`);
    }));

    const czk = $("#czk", vista), eur = $("#eur", vista), tasso = $("#tasso", vista);
    const tassoBase = dati.cambio.corone_per_euro;
    const leggiTasso = () => { const t = numero(tasso.value); return t > 0 ? t : tassoBase; };
    tasso.value = formato(numero(memoria.get(CHIAVE_CAMBIO, "")) || tassoBase, 3);
    const daCorone = () => { const v = numero(czk.value); eur.value = isFinite(v) ? formato(v / leggiTasso()) : ""; };
    const daEuro = () => { const v = numero(eur.value); czk.value = isFinite(v) ? formato(v * leggiTasso(), 0) : ""; };
    const euroMenu = () => {
      const t = leggiTasso();
      $$(".eur[data-kc]", vista).forEach((el) => { el.textContent = "≈ " + (+el.dataset.kc / t).toLocaleString("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €"; });
    };
    const mostraGruppo = (g) => {
      $$(".menu-scelta button", vista).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.gruppo === g)));
      $$(".menu-sez", vista).forEach((s) => { s.hidden = s.dataset.gruppo !== g; });
    };
    $$(".menu-scelta button", vista).forEach((b) => b.addEventListener("click", () => mostraGruppo(b.dataset.gruppo)));
    mostraGruppo(gruppiMenu[0]);
    euroMenu();
    czk.addEventListener("input", daCorone);
    eur.addEventListener("input", daEuro);
    tasso.addEventListener("input", () => { if (numero(tasso.value) > 0) memoria.set(CHIAVE_CAMBIO, String(numero(tasso.value))); daCorone(); euroMenu(); });
    $$(".cambio-rapidi button", vista).forEach((b) => b.addEventListener("click", () => { czk.value = b.dataset.czk; daCorone(); }));
    $('[data-azione="tasso-originale"]', vista).addEventListener("click", () => { memoria.del(CHIAVE_CAMBIO); tasso.value = formato(tassoBase, 3); daCorone(); euroMenu(); });
  }
  function mostraCartello(html) {
    $("#cartello-int").innerHTML = html + '<button type="button" class="pulsante" id="cartello-chiudi">Chiudi</button>';
    $("#cartello").hidden = false; document.body.style.overflow = "hidden";
    $("#cartello-chiudi").addEventListener("click", chiudiCartello);
    $("#cartello-chiudi").focus();
  }
  function chiudiCartello() { $("#cartello").hidden = true; document.body.style.overflow = ""; }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#cartello").hidden) chiudiCartello(); });

  /* ---------------- il mio diario del viaggio ---------------- */
  const CHIAVE_NOME = "sulponte.nome";
  const PREGHIERA_FINALE = "Signore del tempo e della storia,<br>siamo sul ponte tra un anno che finisce e uno che comincia.<br>Grazie per i giorni che ci hai dato, anche quelli faticosi.<br>Perdona quello che abbiamo sprecato.<br>Ti affidiamo l’anno nuovo:<br>rendici servitori come Venceslao,<br>custodi come Giovanni,<br>liberi come Agnese.<br>Amen.";
  function vistaDiario(vista) {
    const tutti = Object.entries(appunti.tutti()).map(([id, a]) => Object.assign({ id }, a)).sort((x, y) => (x.t || 0) - (y.t || 0));
    const trovate = Object.values(sfide.tutte()), totali = sfide.totali();
    const giorni = [27, 28, 29, 30].map((n) => {
      const g = nomeGiorno(n);
      const voci = tutti.filter((a) => a.g === n);
      const sf = trovate.filter((s) => s.g === n);
      if (!voci.length && !sf.length) return "";
      const tema = RIFLETTERE[n] ? RIFLETTERE[n].titolo : "";
      const righe = voci.map((a) => `<div class="diario-voce"><h4>${esc(a.l)}</h4><p>${esc(a.v.trim())}</p></div>`).join("");
      const sfHtml = sf.length ? `<div class="diario-sfide"><h4>La sfida del giorno: ${sf.length} su ${totali[`sfida-${n}`] || sf.length}</h4><ul>${sf.map((s) => `<li>${esc(s.l)}</li>`).join("")}</ul></div>` : "";
      return `<section class="diario-giorno"><header><b>${n}</b><div><small>${g.nome} ${n} dicembre</small><h3>${esc(tema)}</h3></div></header>${righe}${sfHtml}</section>`;
    }).join("");
    const nome = memoria.get(CHIAVE_NOME, "");
    vista.innerHTML = `<div class="colonna diario">
      <div class="diario-testa">
        <p class="diario-sopra">Sul ponte – Praga e Norimberga, 27–31 dicembre 2026</p>
        <h1>Il diario di <span id="diario-nome-stampa">${esc(nome) || "…"}</span></h1>
        <label class="no-stampa diario-nome">Il tuo nome<input type="text" id="diario-nome" value="${esc(nome)}" autocomplete="given-name" placeholder="Scrivi il tuo nome"></label>
        ${ponteSvg(31, true)}
      </div>
      <div class="no-stampa appunti-azioni">
        <button class="pulsante" type="button" data-azione="stampa">Salva in PDF o stampa</button>
        <a class="pulsante contorno" href="#/appunti">Torna agli appunti</a>
      </div>
      ${giorni || `<div class="vuoto no-stampa"><p>Il diario si riempie con quello che scrivi nelle domande di ogni sera e con le sfide del giorno che completi.</p></div>`}
      <section class="diario-fine"><h3>Sul ponte tra due anni</h3><p>${PREGHIERA_FINALE}</p></section>
    </div>`;
    const campoNome = $("#diario-nome", vista);
    campoNome.addEventListener("input", () => { memoria.set(CHIAVE_NOME, campoNome.value.trim()); $("#diario-nome-stampa", vista).textContent = campoNome.value.trim() || "…"; });
    $('[data-azione="stampa"]', vista).addEventListener("click", () => window.print());
  }

  /* ---------------- navigazione ---------------- */
  let ultimaVista = null;
  async function naviga() {
    const parti = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    const nome = ["programma", "visite", "riflettere", "appunti", "viaggio", "diario"].includes(parti[0]) ? parti[0] : "programma";
    const chiave = parti.slice(0, 2).join("/");
    const cambioPagina = chiave !== ultimaVista;
    // si torna in cima prima di cambiare pagina, così una pagina corta non resta «sollevata»
    const inCima = cambioPagina && !parti[2] && !((nome === "programma" || nome === "viaggio") && parti[1]);
    if (inCima) window.scrollTo(0, 0);
    $$(".vista").forEach((v) => { v.hidden = v.dataset.vista !== nome; });
    $$(".barra a").forEach((a) => { if (a.dataset.tab === nome) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    const bApp = $(".bottone-appunti");
    if (nome === "appunti" || nome === "diario") bApp.setAttribute("aria-current", "page"); else bApp.removeAttribute("aria-current");
    if (nome !== "visite") { if (osservaMappa) osservaMappa.disconnect(); mostraTornaMappa(false); if (guardaPos !== null) fermaPosizione(); }
    const vista = $(`#vista-${nome}`);
    try {
      if (nome === "programma") await vistaProgramma(vista, parti[1]);
      else if (nome === "visite") await vistaVisite(vista, parti[1], parti[2]);
      else if (nome === "riflettere") await vistaRiflettere(vista, parti[1], parti[2]);
      else if (nome === "viaggio") { await vistaViaggio(vista); if (parti[1]) { const t = document.getElementById(parti[1]); if (t) t.scrollIntoView({ block: "start" }); } }
      else if (nome === "diario") vistaDiario(vista);
      else vistaAppunti(vista);
    } catch (e) {
      vista.innerHTML = `<div class="colonna"><div class="vuoto" style="margin-top:2rem"><p>Questa pagina non si è caricata. Se sei senza rete, aprila una volta con la connessione: poi resterà disponibile anche offline.</p></div></div>`;
      console.error(e);
    }
    if (inCima) window.scrollTo(0, 0);
    ultimaVista = chiave;
    document.title = { programma: "Sul ponte – Praga 2026", visite: "Visite – Sul ponte", riflettere: "Per riflettere – Sul ponte", appunti: "I miei appunti – Sul ponte", viaggio: "In viaggio – Sul ponte", diario: "Il mio diario – Sul ponte" }[nome];
  }
  window.addEventListener("hashchange", naviga);
  naviga();

  /* ---------------- funzionamento offline ---------------- */
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    const giaControllata = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!giaControllata) return;
      const el = $("#avviso");
      el.innerHTML = 'App aggiornata. <button type="button" class="pulsante" style="margin-left:.6rem;padding:.4rem .7rem">Ricarica</button>';
      el.classList.add("visibile"); el.style.pointerEvents = "auto";
      clearTimeout(timerAvviso);
      el.querySelector("button").addEventListener("click", () => location.reload());
    });
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {}));
  }
})();
