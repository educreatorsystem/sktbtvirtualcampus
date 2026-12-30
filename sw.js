/* Service worker SKTBT Virtual Campus. Naikkan nombor VERSI setiap kali fail dikemas kini. */
const VERSI = 'sktbt-v4';
const FAIL = ['./', 'index.html', 'manifest.webmanifest', 'favicon.ico', 'css/style.css',
  'js/data.js', 'js/media.js', 'js/pautan.js', 'js/engine.js', 'js/model.js', 'js/people.js', 'js/map2d.js', 'js/app.js',
  'fonts/gemilang.woff', 'fonts/FiraSans-Regular.woff', 'fonts/FiraSans-Medium.woff', 'fonts/FiraSans-SemiBold.woff',
  'assets/logo-sktbt.png', 'assets/logo-kpm-jata.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-48.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSI).then(c => c.addAll(FAIL.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('sktbt-') && n !== VERSI).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  /* halaman: cuba rangkaian dahulu supaya kemas kini cepat sampai; fail lain: cache dahulu */
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).then(r => { const s = r.clone(); caches.open(VERSI).then(c => c.put('index.html', s)); return r; }).catch(() => caches.match('index.html'))); return; }
  if (e.request.headers.has('range')) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(h => h || fetch(e.request).then(r => { if (r.ok && r.status === 200) { const s = r.clone(); caches.open(VERSI).then(c => c.put(e.request, s)); } return r; })));
});
