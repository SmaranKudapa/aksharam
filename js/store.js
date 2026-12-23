// Progress lives in this browser. Inside Claude it also syncs to the viewer's private storage.
import { customItem } from './course.js';
import { review } from './fsrs.js';

const KEY = 'aksharam.v1';
const fresh = () => ({ v: 2, set: { active: null, voice: 'auto', rom: 'auto', fx: true }, tracks: {}, cards: {}, best: {}, own: {}, read: {}, at: 0 });
export let state = fresh();
let cloud = null, timer = 0;
const subs = new Set();
export const onSync = f => subs.add(f);

export const today = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function hydrate(o) {
  const f = fresh(), out = { ...f, ...o, v: 2, set: { ...f.set, ...(o.set || {}) } };
  for (const k of ['tracks', 'cards', 'best', 'own', 'read']) out[k] = o[k] || {};
  if (!o.tracks && (Object.keys(out.cards).length || Object.keys(o.days || {}).length)) { // version 1 had one shared calendar
    const L = o.set?.lang === 'both' || !o.set?.lang ? ['te', 'sa'] : [o.set.lang];
    out.tracks = Object.fromEntries(L.map(l => [l, { mins: o.set?.mins || 10, days: structuredClone(o.days || {}), at: 1 }]));
    out.best = o.best?.rush ? Object.fromEntries(L.map(l => ['rush-' + l, o.best.rush])) : {};
  }
  delete out.days; delete out.set.lang; delete out.set.mins;
  if (!out.tracks[out.set.active]) out.set.active = Object.keys(out.tracks)[0] || null;
  return out;
}

// Two devices: keep the latest review of each card and the fuller record of each day.
export function merge(a, b) {
  const [hi, lo] = (a.at || 0) >= (b.at || 0) ? [a, b] : [b, a];
  const out = hydrate({ ...lo, ...hi, tracks: { ...lo.tracks, ...hi.tracks }, cards: { ...lo.cards, ...hi.cards } });
  for (const id in lo.cards) if (lo.cards[id].last > out.cards[id].last) out.cards[id] = lo.cards[id];
  for (const l in lo.tracks) if (hi.tracks[l]) {
    const x = lo.tracks[l].days, y = hi.tracks[l].days, days = { ...x, ...y };
    for (const d in x) if (y[d]) days[d] = { n: Math.max(x[d].n, y[d].n), sec: Math.max(x[d].sec, y[d].sec), fresh: Math.max(x[d].fresh || 0, y[d].fresh || 0), done: x[d].done || y[d].done };
    out.tracks[l] = { ...hi.tracks[l], days };
  }
  out.own = { ...lo.own, ...hi.own }; out.read = { ...lo.read, ...hi.read }; out.best = { ...lo.best, ...hi.best };
  for (const k in lo.best) out.best[k] = Math.max(lo.best[k], hi.best[k] || 0);
  if (!out.tracks[out.set.active]) out.set.active = Object.keys(out.tracks)[0] || null;
  return out;
}

export const track = (l = state.set.active) => state.tracks[l] || { mins: 10, days: {} };
export function startTrack(l, mins) { state.tracks[l] ||= { mins, days: {}, at: Date.now() }; state.tracks[l].mins = mins; state.set.active = l; save(); }
// Back to Day 1. The language and its minutes stay.
export function resetTrack(l) {
  state.tracks[l].days = {}; state.tracks[l].at = Date.now(); delete state.best['rush-' + l];
  for (const k of ['cards', 'own', 'read']) for (const id in state[k]) if (id.startsWith(l)) delete state[k][id];
  save();
}
export function resetAll() { state = fresh(); save(); }

// Saved twice: localStorage (instant) and IndexedDB (a spare copy if the first is ever lost or damaged).
const idb = (mode, f) => new Promise((ok, no) => {
  const o = indexedDB.open('aksharam', 1); o.onupgradeneeded = () => o.result.createObjectStore('kv'); o.onerror = () => no(o.error);
  o.onsuccess = () => { const t = o.result.transaction('kv', mode), r = f(t.objectStore('kv')); t.oncomplete = () => { ok(r.result); o.result.close(); }; t.onerror = t.onabort = () => { no(t.error); o.result.close(); }; };
});
export async function load() {
  let s = null; try { s = localStorage.getItem(KEY); if (s) state = hydrate(JSON.parse(s)); } catch { s = null; }
  if (!s) try { const spare = await Promise.race([idb('readonly', x => x.get(KEY)), new Promise(r => setTimeout(r, 1500))]); if (spare) { state = hydrate(JSON.parse(spare)); localStorage.setItem(KEY, spare); } } catch { /* no spare copy */ }
  navigator.storage?.persist?.().catch(() => {}); // ask the browser never to clear this site
}
let warned = false;
export function save() {
  state.at = Date.now(); const s = JSON.stringify(state); let kept = true;
  try { localStorage.setItem(KEY, s); } catch { kept = false; }
  try { idb('readwrite', x => x.put(s, KEY)).catch(() => { if (!kept) lost(); }); } catch { if (!kept) lost(); }
  if (cloud) { clearTimeout(timer); timer = setTimeout(push, 2500); }
}
function lost() { if (!warned) { warned = true; dispatchEvent(new Event('not-saved')); } }
async function push() { try { await cloud.set({ s: JSON.stringify(state), at: state.at }); } catch { /* stays local; next save retries */ } }

export async function connectCloud() {
  if (!globalThis.claude?.use) return;
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = user && await user.id();
    if (!db || !id) return;
    const doc = db.doc(`data/users/${id}/progress`);
    const snap = await doc.get();
    if (!snap.exists && snap.metadata?.fromCache) return; // not a trustworthy "empty"
    if (snap.exists) { state = merge(state, hydrate(JSON.parse(snap.data().s))); try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ } subs.forEach(f => f()); }
    cloud = doc;
    if (Object.keys(state.tracks).length) push();
  } catch { /* offline or signed out */ }
}

export const exportText = () => JSON.stringify(state);
export function importText(t) {
  const o = JSON.parse(t);
  if (!o || typeof o !== 'object' || !o.cards) throw new Error('not a backup');
  state = merge(state, hydrate(o)); save();
}

export const card = id => state.cards[id];
// soon: a brand-new item always comes back the next day, however well it went.
// miss: mistakes on it this session. They add up in `slip` and fade with each clean session, so items that keep going wrong stand out.
// mix: the item it was last mistaken for.
export const TRICKY = 3;
export function grade(id, g, soon, miss = 0, mix) {
  const old = state.cards[id], c = state.cards[id] = review(old, g), slip = g > 3 ? 0 : miss < 1 ? Math.max(0, (old?.slip || 0) - 2) : Math.min(5, (old?.slip || 0) + miss);
  if (slip) { c.slip = slip; if (mix || old?.mix) c.mix = mix || old.mix; }
  if (slip >= TRICKY) soon = true;
  if (soon) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 1); c.due = d.getTime(); } save(); }
const day = () => (track().days[today()] ||= { n: 0, sec: 0, fresh: 0 });
export function log(sec, isNew) { const d = day(); d.n++; d.sec += Math.min(60, Math.round(sec)); if (isNew) d.fresh++; }
export function finishDay() { day().done = true; save(); }
export const daysDone = (l = state.set.active) => Object.values(track(l).days).filter(d => d.done).length;
export const own = () => Object.fromEntries(Object.values(state.own).map(o => { const i = customItem(o.lang, o.text, o.en); return [i.id, i]; }));
