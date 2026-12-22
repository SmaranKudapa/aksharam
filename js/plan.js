// Decides what today's practice contains, and which kind of question each item gets.
import { courseOrder, item, ofKind } from './course.js';
import { state, card, own, today } from './store.js';
import { parts } from './script.js';

export const langs = () => (state.set.lang === 'both' ? ['te', 'sa'] : [state.set.lang]);
export const known = id => !!state.cards[id];

// Which letters have been introduced. Romanization fades word by word as this fills up.
export function lettersKnown(lang) {
  const s = new Set();
  for (const i of ofKind(lang, ['L', 'S', 'M'])) if (known(i.id)) parts(i.sign || i.text).forEach(p => s.add(p));
  return s;
}
export function canRead(it, have = lettersKnown(it.lang)) { return parts(it.text).every(p => have.has(p)); }
export const showRom = (it, have) => state.set.rom === 'always' || (state.set.rom === 'auto' && !canRead(it, have));

export function due(now = Date.now()) {
  const mine = own(), L = langs();
  return Object.entries(state.cards).filter(([, c]) => c.due <= now).map(([id, c]) => ({ it: item(id, mine), c })).filter(x => x.it && L.includes(x.it.lang))
    .sort((a, b) => (a.c.due - b.c.due) || (a.c.s - b.c.s));
}
export function upcoming(lang, n) {
  const mine = Object.values(own()).filter(i => i.lang === lang && !known(i.id));
  return [...mine.slice(0, 2), ...courseOrder[lang].filter(i => !known(i.id))].slice(0, n);
}
export const reached = lang => { const next = courseOrder[lang].find(i => !known(i.id)); return next ? next.unit : 21; };

// Reviews first. New material shrinks when reviews pile up, so the day stays the length you chose.
const REVIEW = 12, NEW = 45; // seconds one item takes in a session, start to finish
export function plan(extra = false) {
  const T = state.set.mins * 60, all = due(), reviews = all.slice(0, Math.max(6, Math.floor(T * .75 / REVIEW)));
  const L = langs(), doneToday = extra ? 0 : (state.days[today()]?.fresh || 0);
  const room = Math.min(Math.round(state.set.mins * .8), Math.floor((T - reviews.length * REVIEW) / NEW));
  const fresh = Math.max(all.length > reviews.length ? 0 : L.length, room - doneToday);
  const each = L.map((l, i) => upcoming(l, Math.floor(fresh / L.length) + (i < fresh % L.length ? 1 : 0)));
  const news = each.flat();
  return { reviews, news, each: Object.fromEntries(L.map((l, i) => [l, each[i]])), mins: Math.max(1, Math.round((reviews.length * REVIEW + news.length * NEW) / 60)) };
}

// Harder question types unlock as the memory gets stronger.
export function reviewType(it, c, have) {
  const s = c.s, k = c.n;
  if (it.kind === 'G') return 'cloze';
  if ('LSMC'.includes(it.kind)) return s < 3 ? ['write', 'read'][k % 2] : s < 15 ? ['write', 'listen', 'read'][k % 3] : ['write', 'listen'][k % 2];
  if (it.kind === 'X') return s < 6 ? ['order', 'speak'][k % 2] : ['dictate', 'speak', 'order'][k % 3];
  const w = canRead(it, have) ? 'spell' : 'choose';
  return s < 3 ? ['mean', 'choose'][k % 2] : s < 9 ? ['heard', w][k % 2] : ['spell', 'speak', 'heard', 'write'][k % 4];
}
const newTypes = it => ({ L: ['read', 'write'], S: ['read', 'write'], M: ['read', 'write'], C: ['read', 'write'], W: ['mean', 'choose'], X: ['order', 'speak'], G: ['cloze', 'cloze'] })[it.kind];

export function steps(p) {
  const L = langs(), flip = Object.values(state.days).length % 2, out = [];
  L.forEach((lang, li) => {
    const base = (L.length > 1 && flip ? 1 - li : li) * 1e4, have = lettersKnown(lang);
    const N = p.news.filter(i => i.lang === lang), R = p.reviews.filter(r => r.it.lang === lang);
    N.forEach((it, i) => {
      const at = i * 3.2, [a, b] = newTypes(it);
      out.push({ it, type: 'intro', isNew: true, at: base + at }, { it, type: a, isNew: true, at: base + at + 4.1 }, { it, type: b, isNew: true, last: true, at: base + at + 9.3 });
    });
    const span = Math.max(R.length, N.length * 3.2 + 6);
    R.forEach(({ it, c }, i) => out.push({ it, type: reviewType(it, c, have), last: true, at: base + (i + .5) * span / R.length }));
  });
  return out.sort((a, b) => a.at - b.at);
}

export function counts(lang) {
  const c = { letters: [0, 0], words: [0, 0], sentences: [0, 0], solid: 0, seen: 0, all: courseOrder[lang].length };
  for (const i of courseOrder[lang]) {
    const k = 'LSMC'.includes(i.kind) ? 'letters' : i.kind === 'W' ? 'words' : i.kind === 'X' ? 'sentences' : null, cd = card(i.id);
    if (k) { c[k][1]++; if (cd) c[k][0]++; }
    if (cd) { c.seen++; if (cd.s >= 21) c.solid++; }
  }
  return c;
}
