// Rangkaian dahulu supaya pembetulan soalan sampai segera; cache digunakan apabila luar talian.
const CACHE = 'spmsejarah-15';
const FAIL = ['./', 'index.html', 'gaya.css', 'gambar/laut.webp', 'gambar/ikon-180.png', 'gambar/bab/t4-b01.webp', 'gambar/bab/t4-b02.webp', 'gambar/bab/t4-b03.webp', 'gambar/bab/t4-b04.webp', 'gambar/bab/t4-b05.webp', 'gambar/bab/t4-b06.webp', 'gambar/bab/t4-b07.webp', 'gambar/bab/t4-b08.webp', 'gambar/bab/t4-b09.webp', 'gambar/bab/t4-b10.webp', 'gambar/bab/t5-b01.webp', 'gambar/bab/t5-b02.webp', 'gambar/bab/t5-b03.webp', 'gambar/bab/t5-b04.webp', 'gambar/bab/t5-b05.webp', 'gambar/bab/t5-b06.webp', 'gambar/bab/t5-b07.webp', 'gambar/bab/t5-b08.webp', 'gambar/bab/t5-b09.webp', 'gambar/bab/t5-b10.webp', 'gambar/ikon-512.png', 'manifest.json', 'src/app.js', 'src/cadangan.js', 'src/enjin.js', 'src/gambar.js', 'src/hafal.js', 'src/storan.js', 'data/bab.json', 'data/format.json', 'data/hafal.json', 'data/t4-b01.json', 'data/t4-b02.json', 'data/t4-b03.json', 'data/t4-b04.json', 'data/t4-b05.json', 'data/t4-b06.json', 'data/t4-b07.json', 'data/t4-b08.json', 'data/t4-b09.json', 'data/t4-b10.json', 'data/t5-b01.json', 'data/t5-b02.json', 'data/t5-b03.json', 'data/t5-b04.json', 'data/t5-b05.json', 'data/t5-b06.json', 'data/t5-b07.json', 'data/t5-b08.json', 'data/t5-b09.json', 'data/t5-b10.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FAIL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('spmsejarah-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const salin = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, salin))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r ?? Response.error())));
});
