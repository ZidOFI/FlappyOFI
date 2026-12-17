/* Flappy OFI: dzialanie bez internetu. Po zmianie plikow gry podnies numer wersji (ofi-v1 -> ofi-v2). */
const V = 'ofi-v3';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'bird.webp', 'bird2.webp', 'sheep.jpg', 'logo.png',
  'favicon.ico', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {            // strona: najpierw internet (swieza wersja), bez internetu z pamieci
    e.respondWith(fetch(r).then(res => {      // swieza wersja: zapisz ja tez na pozniej (offline)
      if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put('index.html', copy)); }
      return res;
    }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => {   // reszta: z pamieci, a w tle odswiez
    const net = fetch(r).then(res => { if (res.ok) caches.open(V).then(c => c.put(r, res.clone())); return res; }).catch(() => hit);
    return hit || net;
  }));
});
