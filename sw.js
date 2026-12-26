// Works offline after the first visit. Pages and code: newest version first. Fonts and audio: saved copy first.
const C = 'aksharam-10';
const CORE = ['./', 'css/app.css', 'manifest.webmanifest', 'audio/index.json', 'audio/people.json', 'content/strokes.json', ...['main', 'store', 'course', 'script', 'fsrs', 'plan', 'session', 'ink', 'draw', 'voice', 'scene', 'fx', 'ui', 'paper', 'papertest'].map(f => `js/${f}.js`), ...['letters', 'telugu', 'sanskrit', 'readers'].map(f => `content/${f}.js`), ...['tiro-telugu', 'tiro-devanagari-sanskrit', 'latin', 'latin-ext'].map(f => `fonts/${f}.woff2`), 'audio/te-letters.mp3', 'audio/sa-letters.mp3'];
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== 'voices').map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.hostname === 'upload.wikimedia.org') { // real voices: fetched once, then kept for offline use
    e.respondWith(caches.open('voices').then(async c => { const hit = await c.match(u.href); if (hit) return hit; const r = await fetch(u.href, { mode: 'cors' }); if (r.ok) c.put(u.href, r.clone()); return r; })); return;
  }
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const keep = r => { if (r.status === 200) { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); } return r; };
  const saved = () => caches.open(C).then(c => c.match(e.request, { ignoreSearch: true }));
  e.respondWith(/\.(mp3|woff2|png)$/.test(u.pathname) ? saved().then(r => r || fetch(e.request).then(keep)) : fetch(e.request).then(keep).catch(() => saved().then(r => r || caches.open(C).then(c => c.match('./')))));
});
