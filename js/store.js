// Progress lives in this browser. Inside Claude it also syncs to the viewer's private storage.
import { customItem } from './course.js';
import { review } from './fsrs.js';

const KEY = 'aksharam.v1';
const fresh = () => ({ v: 1, set: { lang: 'both', mins: 10, voice: 'auto', rom: 'auto', started: false }, cards: {}, days: {}, best: {}, own: {}, read: {}, at: 0 });
export let state = fresh();
let cloud = null, timer = 0;
const subs = new Set();
export const onSync = f => subs.add(f);

export const today = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function hydrate(o) {
  const f = fresh();
  return { ...f, ...o, set: { ...f.set, ...(o.set || {}) }, cards: o.cards || {}, days: o.days || {}, best: o.best || {}, own: o.own || {}, read: o.read || {} };
}

// Two devices: keep the latest review of each card and the fuller record of each day.
export function merge(a, b) {
  const [hi, lo] = (a.at || 0) >= (b.at || 0) ? [a, b] : [b, a];
  const out = hydrate({ ...lo, ...hi });
  for (const id in lo.cards) if (!hi.cards[id] || lo.cards[id].last > hi.cards[id].last) out.cards = { ...out.cards, [id]: lo.cards[id] };
  out.days = { ...lo.days, ...hi.days };
  for (const d in lo.days) if (hi.days[d]) { const x = lo.days[d], y = hi.days[d]; out.days[d] = { n: Math.max(x.n, y.n), sec: Math.max(x.sec, y.sec), fresh: Math.max(x.fresh || 0, y.fresh || 0), done: x.done || y.done }; }
  out.own = { ...lo.own, ...hi.own }; out.read = { ...lo.read, ...hi.read };
  for (const k in lo.best) out.best[k] = Math.max(lo.best[k], hi.best[k] || 0);
  return out;
}

export function load() {
  try { const s = localStorage.getItem(KEY); if (s) state = hydrate(JSON.parse(s)); } catch { /* private mode: progress lasts for this visit */ }
}
export function save() {
  state.at = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  if (cloud) { clearTimeout(timer); timer = setTimeout(push, 2500); }
}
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
    if (Object.keys(state.cards).length) push();
  } catch { /* offline or signed out */ }
}

export const exportText = () => JSON.stringify(state);
export function importText(t) {
  const o = JSON.parse(t);
  if (!o || typeof o !== 'object' || !o.cards) throw new Error('not a backup');
  state = merge(state, hydrate(o)); save();
}
export function reset() { state = fresh(); save(); }

export const card = id => state.cards[id];
export function grade(id, g) { state.cards[id] = review(state.cards[id], g); save(); }
export function log(sec, isNew) {
  const d = state.days[today()] ||= { n: 0, sec: 0, fresh: 0 };
  d.n++; d.sec += Math.min(60, Math.round(sec)); if (isNew) d.fresh++;
}
export function finishDay() { (state.days[today()] ||= { n: 0, sec: 0, fresh: 0 }).done = true; save(); }
export const daysDone = () => Object.values(state.days).filter(d => d.done).length;
export const own = () => Object.fromEntries(Object.values(state.own).map(o => { const i = customItem(o.lang, o.text, o.en); return [i.id, i]; }));
