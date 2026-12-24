/* دليل صلاتك — service worker (3.37 web) */
const V = 'dalil-v337-1';
const CORE = [
  './', 'index.html', 'style.css', 'app.js', 'web.js', 'manifest.webmanifest',
  'adhan.umd.min.js', 'data.js', 'azkar.js', 'duas.js', 'names.js', 'events.js',
  'more.js', 'help.js', 'mushaf.js', 'pages.js', 'khatma.js', 'downloads.js', 'adhandua.js',
  'library.js', 'rare-data.js', 'rare.js', 'imgcards.js', 'cardlib.js', 'imglib.js',
  'advice.js', 'advlib.js', 'hadithbooks.js',
  'fonts/Cairo.ttf', 'fonts/Amiri-Regular.ttf', 'fonts/Amiri-Bold.ttf', 'fonts/AmiriQuran.ttf',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await Promise.all(CORE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

const CACHE_FIRST = /\.(woff2?|ttf|otf|png|jpg|jpeg|webp|svg|ico|mp3)$/i;

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const r = await fetch(req, { cache: 'no-store' });
        const c = await caches.open(V);
        c.put('index.html', r.clone());
        return r;
      } catch (err) {
        const c = await caches.open(V);
        return (await c.match('index.html')) || (await c.match('./')) || Response.error();
      }
    })());
    return;
  }

  if (CACHE_FIRST.test(url.pathname)) {
    e.respondWith((async () => {
      const c = await caches.open(V);
      const hit = await c.match(req);
      if (hit) { fetch(req).then(r => { if (r && r.status === 200) c.put(req, r.clone()); }).catch(() => {}); return hit; }
      const r = await fetch(req);
      if (r && r.status === 200 && r.type === 'basic') c.put(req, r.clone());
      return r;
    })());
    return;
  }

  e.respondWith((async () => {
    try {
      const r = await fetch(req, { cache: 'no-store' });
      if (r && r.status === 200 && r.type === 'basic') {
        const c = await caches.open(V);
        c.put(req, r.clone());
      }
      return r;
    } catch (err) {
      const c = await caches.open(V);
      return (await c.match(req)) || Response.error();
    }
  })());
});
