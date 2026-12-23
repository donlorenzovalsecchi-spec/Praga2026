/* Sul ponte – service worker: tiene l'app disponibile anche senza rete */
const VERSIONE = "sulponte-v18";
const FILE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "assets/app.css",
  "assets/app.js",
  "assets/marked.umd.js",
  "assets/fonts/literata-latin-ext-wght-italic.woff2",
  "assets/fonts/literata-latin-ext-wght-normal.woff2",
  "assets/fonts/literata-latin-wght-italic.woff2",
  "assets/fonts/literata-latin-wght-normal.woff2",
  "assets/fonts/unbounded-latin-ext-wght-normal.woff2",
  "assets/fonts/unbounded-latin-wght-normal.woff2",
  "contenuti/compieta.md",
  "contenuti/fonti.md",
  "contenuti/lodi-28.md",
  "contenuti/lodi-29.md",
  "contenuti/lodi-30.md",
  "contenuti/menu-ufleku.json",
  "contenuti/programma.md",
  "contenuti/riflettere-27.md",
  "contenuti/riflettere-28.md",
  "contenuti/riflettere-29.md",
  "contenuti/riflettere-30.md",
  "contenuti/viaggio.json",
  "contenuti/visite-28.md",
  "contenuti/visite-29.md",
  "contenuti/visite-30.md",
  "mappe/norimberga-30.svg",
  "mappe/praga-28.svg",
  "mappe/praga-29.svg",
  "icone/apple-touch-icon.png",
  "icone/favicon.png",
  "icone/icona-192.png",
  "icone/icona-512.png",
  "icone/icona-maskable-512.png",
  "audio/cs-01.mp3",
  "audio/cs-02.mp3",
  "audio/cs-03.mp3",
  "audio/cs-04.mp3",
  "audio/cs-05.mp3",
  "audio/cs-06.mp3",
  "audio/cs-07.mp3",
  "audio/cs-08.mp3",
  "audio/cs-09.mp3",
  "audio/cs-10.mp3",
  "audio/cs-11.mp3",
  "audio/cs-12.mp3",
  "audio/cs-13.mp3",
  "audio/cs-14.mp3",
  "audio/cs-15.mp3",
  "audio/cs-16.mp3",
  "audio/de-01.mp3",
  "audio/de-02.mp3",
  "audio/de-03.mp3",
  "audio/de-04.mp3",
  "audio/de-05.mp3",
  "audio/de-06.mp3",
  "audio/de-07.mp3",
  "audio/de-08.mp3",
  "audio/de-09.mp3",
  "audio/de-10.mp3",
  "audio/de-11.mp3"
];

// I testi (Markdown) e la pagina si chiedono prima alla rete, così le modifiche
// arrivano subito; senza rete, o se la rete è troppo lenta, si usa la copia salvata.
const PRIMA_LA_RETE = (url) => url.pathname.endsWith(".md") || url.pathname.endsWith(".json") || url.pathname.endsWith("/") || url.pathname.endsWith(".html");
const ATTESA_MAX = 3500;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSIONE)
    .then((c) => c.addAll(FILE.map((f) => new Request(f, { cache: "no-cache" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((chiavi) => Promise.all(chiavi.filter((k) => k !== VERSIONE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  // le richieste parziali dei file audio (Range) passano dalla rete: l'app li suona da una copia già scaricata
  if (req.headers.has("range")) return;
  const chiave = req.mode === "navigate" ? "index.html" : url.pathname.slice(self.registration.scope.length - location.origin.length) || "index.html";
  e.respondWith(caches.open(VERSIONE).then(async (cache) => {
    const salvata = await cache.match(chiave, { ignoreSearch: true }) || await cache.match(req, { ignoreSearch: true });
    const rete = fetch(req.url.split("?")[0], { cache: "no-cache" }).then((r) => {
      if (r && r.ok) cache.put(chiave, r.clone());
      return r;
    });
    if (PRIMA_LA_RETE(url) || req.mode === "navigate") {
      const limite = new Promise((ok) => setTimeout(() => ok(null), ATTESA_MAX));
      const prima = await Promise.race([rete.catch(() => null), limite]);
      return prima || salvata || rete;
    }
    rete.catch(() => {});
    return salvata || rete;
  }));
});
