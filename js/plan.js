// Decides what today's practice contains, and which kind of question each item gets.
// Letters come first and come slowly. A word appears only when every letter in it has been learned.
import { courseOrder, letterOrder, item, ofKind, lookup } from './course.js';
import { state, card, own, today, track, TRICKY } from './store.js';
import { parts, clusters, bare } from './script.js';

export const langs = () => [state.set.active];
export const known = id => !!state.cards[id];
export const isLetter = it => 'LSMC'.includes(it.kind);

// Everything the learner has been taught to read: letters, vowel signs, and joined letters.
export function lettersKnown(lang) {
  const s = new Set(); s.joined = 0;
  for (const i of letterOrder[lang]) if (known(i.id)) { if (i.kind === 'C') { s.add(i.text); s.joined++; } else parts(i.sign || i.text).forEach(p => s.add(p)); }
  return s;
}
const taught = Object.fromEntries(['te', 'sa'].map(l => [l, new Set(ofKind(l, ['C']).map(i => i.text))]));
// Rare joined letters have no lesson of their own; they are fair game after six others.
export function canRead(it, have = lettersKnown(it.lang)) { return parts(it.text).every(p => have.has(p)) && clusters(it.text).every(c => have.has(c) || (!taught[it.lang].has(c) && have.joined > 5)); }
export const showRom = (it, have) => state.set.rom === 'always' || (state.set.rom === 'auto' && !canRead(it, have));

const share = (list, f) => list.length ? list.filter(f).length / list.length : 1;
const unitWords = (lang, u) => share(courseOrder[lang].filter(i => i.kind === 'W' && i.unit === u), i => known(i.id));
const wordsIn = (lang, t) => share(bare(t).split(/\s+/), w => { const g = lookup(lang, w); return g && known(`${lang}:W:${g.base}`); });
function ready(it, have) {
  if (it.kind === 'W') return canRead(it, have);
  if (it.kind === 'G') return unitWords(it.lang, it.unit) >= .6;
  return canRead(it, have) && (wordsIn(it.lang, it.text) >= .6 || unitWords(it.lang, it.unit) >= .9);
}
export const storyReady = r => { const l = r.id.slice(0, 2), have = lettersKnown(l), t = r.lines.map(x => x[0]).join(' '); return canRead({ lang: l, text: t }, have) && wordsIn(l, t) >= .5; };
export const reached = lang => { for (let u = 1; u <= 20; u++) if (share(courseOrder[lang].filter(i => i.unit === u && !isLetter(i)), i => known(i.id)) < .7) return u; return 21; };

export function due(now = Date.now()) {
  const mine = own(), L = langs();
  return Object.entries(state.cards).filter(([, c]) => c.due <= now).map(([id, c]) => ({ it: item(id, mine), c })).filter(x => x.it && L.includes(x.it.lang))
    .sort((a, b) => (a.c.due - b.c.due) || (a.c.s - b.c.s));
}
const nextLetters = lang => letterOrder[lang].filter(i => !known(i.id));
function nextWords(lang) {
  const have = lettersKnown(lang), mine = Object.values(own()).filter(i => i.lang === lang && !known(i.id));
  return [...mine, ...courseOrder[lang].filter(i => !isLetter(i) && !known(i.id) && ready(i, have))];
}
export const upcoming = (lang, n) => [...nextLetters(lang).slice(0, Math.max(1, n - 1)), ...nextWords(lang).filter(i => i.kind === 'W')].slice(0, n);

// Things that keep going wrong. They get taught again from the start, a few at a time.
export const isTricky = c => (c?.slip || 0) >= TRICKY;
export const tricky = lang => { const mine = own(); return Object.entries(state.cards).filter(([id, c]) => id.startsWith(lang) && isTricky(c)).sort((a, b) => b[1].slip - a[1].slip).map(([id, c]) => ({ it: item(id, mine), c })).filter(r => r.it); };
const AGAIN_MAX = 3;
export function relearn(it, c, met = x => known(x.id)) {
  const mix = c?.mix && c.mix !== it.id && item(c.mix, own()), pair = mix && met(mix) && mix.kind !== 'G' && mix.kind !== 'X' ? [['compare', .2]] : [];
  return (isLetter(it) ? [['learn', 0], ['trace', .1], ...pair, ['listen', 2.4, 3], ['read', 5.2, 3], ['write', 9]]
    : it.kind === 'W' ? [['intro', 0], ...pair, ['mean', 2.2, 3], ['spell', 5], ['heard', 8.5]]
      : it.kind === 'X' ? [['intro', 0], ['order', .3], ['speak', 5]] : [['intro', 0], ['cloze', .1], ['cloze', 4]])
    .map(([type, at, n], k, all) => ({ it, type, at, n, mix: type === 'compare' ? mix : null, again: true, last: k === all.length - 1 }));
}

// New things per day. A new letter gets nine turns in its first session, so a few is plenty.
const LETTERS = { 5: 2, 10: 3, 20: 5, 30: 6 }, WORDS = { 5: 1, 10: 2, 20: 4, 30: 6 }, SHAKY = 3; // SHAKY: memory likely to fade within three days
const SEC = { letter: 95, word: 55, review: 10, shaky: 28, again: 75 };
const cost = it => isLetter(it) ? SEC.letter : SEC.word;
const shaky = ({ it, c }) => isLetter(it) && c.s < SHAKY;
export function plan(extra = false, only = null) { // only: go over just these again
  const { mins, days } = track(), T = mins * 60, lang = state.set.active, all = due(), sum = (l, f) => l.reduce((a, b) => a + f(b), 0), rev = r => r.again ? SEC.again : shaky(r) ? SEC.shaky : SEC.review;
  if (only) { const reviews = only.slice(0, 4).map(r => ({ ...r, again: true })); return { reviews, news: [], mins: Math.max(1, Math.round(sum(reviews, rev) / 60)) }; }
  all.filter(r => isTricky(r.c)).sort((a, b) => b.c.slip - a.c.slip).slice(0, AGAIN_MAX).forEach(r => { r.again = true; }); all.sort((a, b) => !!b.again - !!a.again);
  const again = all.filter(r => r.again).length;
  const reviews = []; let t = 0; for (const r of all) { if (t + rev(r) > T * .75 && reviews.length > 5) break; reviews.push(r); t += rev(r); }
  let news = [];
  if (extra && reviews.length < 8) { // another round: strengthen the weakest, add nothing new
    const have = new Set(reviews.map(r => r.it.id)), mine = own();
    reviews.push(...Object.entries(state.cards).filter(([id]) => id.startsWith(lang) && !have.has(id)).sort((a, b) => a[1].s - b[1].s).slice(0, 10 - reviews.length).map(([id, c]) => ({ it: item(id, mine), c })).filter(r => r.it)); t = sum(reviews, rev);
  } else if (!extra) {
    const L = nextLetters(lang), W = nextWords(lang), weak = letterOrder[lang].filter(i => (card(i.id)?.s ?? 99) < SHAKY).length;
    let n = Math.max(0, LETTERS[mins] - again - Math.max(0, weak - LETTERS[mins])); // letters that have not settled, or need teaching again, hold new ones back
    let w = L.length ? WORDS[mins] : WORDS[mins] * 2; if (W.length && n > 2) n = Math.ceil(n * .67);
    const fresh = days[today()]?.fresh || 0; n = Math.max(0, n - fresh); w = Math.max(0, w - Math.max(0, fresh - LETTERS[mins]) - (again > 1 ? 1 : 0));
    const talk = W.filter(i => 'XG'.includes(i.kind)).slice(0, Math.ceil(w / 2)), words = W.filter(i => i.kind === 'W').slice(0, w - Math.min(talk.length, Math.floor(w / 2)));
    news = [...L.slice(0, n), ...[...words, ...talk].slice(0, w)];
    while (news.length > 1 && t + sum(news, cost) > T * 1.1) news.pop();
    if (all.length > reviews.length) news = news.slice(0, 1);
  }
  return { reviews, news, mins: Math.max(1, Math.round((t + sum(news, cost)) / 60)) };
}

// Harder question types unlock as the memory gets stronger.
export function reviewType(it, c, have) {
  const s = c.s, k = c.n;
  if (it.kind === 'G') return 'cloze';
  if (isLetter(it)) return s < 15 ? ['write', 'listen', 'read'][k % 3] : ['write', 'listen'][k % 2];
  if (it.kind === 'X') return s < 6 ? ['order', 'speak'][k % 2] : ['dictate', 'speak', 'order'][k % 3];
  const w = canRead(it, have) ? 'spell' : 'choose';
  return s < 3 ? ['mean', w][k % 2] : s < 9 ? ['heard', w][k % 2] : ['spell', 'speak', 'heard', 'write'][k % 4];
}
// The gaps between turns grow, so each one is a small act of remembering.
const LESSON = {
  letter: [['learn', 0], ['trace', .1], ['listen', .6, 2], ['read', 2.3, 3], ['spot', 4.8], ['write', 7.4], ['listen', 11.2, 4], ['read', 15.1, 4], ['write', 19]],
  W: [['intro', 0], ['mean', 1.3], ['spell', 4.1], ['choose', 7.2], ['heard', 11.4]],
  X: [['intro', 0], ['order', 1.2], ['speak', 6.3]], G: [['intro', 0], ['cloze', .1], ['cloze', 5.2]],
};
export function steps(p) {
  const N = p.news, have = lettersKnown(state.set.active), out = []; let at = 0;
  const again = p.reviews.filter(r => r.again), weak = p.reviews.filter(r => !r.again && shaky(r)), rest = p.reviews.filter(r => !r.again && !shaky(r));
  // Warm up with the letters that are still settling: read each, then hear each, then write each.
  weak.forEach(({ it }, i) => ['read', 'listen', 'write'].forEach((type, k) => out.push({ it, type, last: k === 2, at: at + i * .8 + k * Math.max(2.5, weak.length * .8) * .9 })));
  if (weak.length) at = Math.min(7, weak.length * 1.6);
  for (const { it, c } of again) { relearn(it, c).forEach(s => out.push({ ...s, at: s.at + at })); at += 3.3; }
  for (const it of N) { const L = LESSON[isLetter(it) ? 'letter' : it.kind]; L.forEach(([type, d, n], k) => out.push({ it, type, n, isNew: true, last: k === L.length - 1, at: at + d })); at += isLetter(it) ? 4.4 : 2.7; }
  const end = Math.max(rest.length, ...out.map(s => s.at));
  rest.forEach(({ it, c }, i) => out.push({ it, type: reviewType(it, c, have), last: true, at: (i + .5) * end / rest.length }));
  return out.sort((a, b) => a.at - b.at);
}

export function counts(lang) {
  const c = { letters: [0, 0], words: [0, 0], sentences: [0, 0], solid: 0, seen: 0, all: courseOrder[lang].length };
  for (const i of courseOrder[lang]) {
    const k = isLetter(i) ? 'letters' : i.kind === 'W' ? 'words' : i.kind === 'X' ? 'sentences' : null, cd = card(i.id);
    if (k) { c[k][1]++; if (cd) c[k][0]++; }
    if (cd) { c.seen++; if (cd.s >= 21) c.solid++; }
  }
  return c;
}
