// Works offline after the first visit. Pages and code: newest version first. Fonts and audio: saved copy first.
const C = 'aksharam-3';
const CORE = ['./', 'css/app.css', 'manifest.webmanifest', 'audio/index.json', ...['main', 'store', 'course', 'script', 'fsrs', 'plan', 'session', 'ink', 'voice', 'scene', 'fx', 'ui'].map(f => `js/${f}.js`), ...['letters', 'telugu', 'sanskrit', 'readers'].map(f => `content/${f}.js`), ...['telugu', 'devanagari', 'latin', 'latin-ext'].map(f => `fonts/${f}.woff2`), 'audio/te-letters.mp3', 'audio/sa-letters.mp3'];
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const keep = r => { if (r.status === 200) { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); } return r; };
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  e.respondWith(/\.(mp3|woff2|png)$/.test(u.pathname) ? saved().then(r => r || fetch(e.request).then(keep)) : fetch(e.request).then(keep).catch(() => saved().then(r => r || caches.match('./'))));
});
