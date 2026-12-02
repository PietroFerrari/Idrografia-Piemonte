// Idrografia del Piemonte: service worker. La versione nel nome della cache è letta anche dalla pagina.
const CACHE = "idro-pie-v0.18";
const FILES = ["./", "index.html", "dati.json", "leaflet.js", "leaflet.css", "manifest.webmanifest", "fonts/barlow-condensed-latin-500-normal.woff2", "fonts/barlow-condensed-latin-600-normal.woff2", "fonts/barlow-condensed-latin-700-normal.woff2", "fonts/barlow-latin-400-normal.woff2", "fonts/barlow-latin-500-normal.woff2", "fonts/barlow-latin-600-normal.woff2", "fonts/im-fell-english-latin-400-normal.woff2", "icone/icona-192.png", "icone/icona-512.png", "icone/icona-maskable-512.png", "icone/icona-180.png"];
self.addEventListener("install", e => {
  // si scaricano i file con ?v= e cache "reload", per non prendere copie vecchie dalla cache di GitHub Pages (10 minuti)
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => fetch(f + (f.includes("?") ? "&" : "?") + "v=0.18", { cache: "reload" })
    .then(r => { if (!r.ok) throw new Error(f); return c.put(f, r); })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("idro-pie-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.endsWith("/sw.js")) return;
  const path = "./" === u.pathname.slice(-1) ? "./" : u.pathname.split("/").pop();
  const key = FILES.find(f => f === path || u.pathname.endsWith("/" + f));
  if (!key) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(r => r || fetch(e.request)));
});
