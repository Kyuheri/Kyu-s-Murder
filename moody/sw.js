/* Moody Crow – offline support for the web app.
   Bump VERSION whenever files change so phones pick up the update. */
const VERSION = "moodycrow-v5";
const FILES = ["./", "index.html", "style.css", "data.js", "storage.js", "app.js", "manifest.webmanifest",
               "icons/icon-192.png", "icons/crow.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/icon-maskable-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("moodycrow-") && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
/* network first (so updates arrive), cache as fallback (so it works offline) */
self.addEventListener("fetch", e => {
  if(e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
