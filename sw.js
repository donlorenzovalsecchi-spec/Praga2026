/* Sul ponte – service worker: tiene l'app disponibile anche senza rete */
const VERSIONE = "sulponte-v3";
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
  "contenuti/programma.md",
  "contenuti/riflettere-28.md",
  "contenuti/riflettere-29.md",
  "contenuti/riflettere-30.md",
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
  "icone/icona-maskable-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSIONE).then((c) => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((chiavi) => Promise.all(chiavi.filter((k) => k !== VERSIONE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Risponde subito con la copia salvata e intanto la aggiorna dalla rete,
// così le modifiche ai contenuti arrivano alla successiva apertura dell'app.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSIONE).then(async (cache) => {
    const chiave = req.mode === "navigate" ? "index.html" : req;
    const salvata = await cache.match(chiave, { ignoreSearch: true });
    const rete = fetch(req).then((r) => {
      if (r && r.ok) cache.put(chiave, r.clone());
      return r;
    }).catch(() => salvata);
    return salvata || rete;
  }));
});
