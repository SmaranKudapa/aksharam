// Turns the content files into one ordered list of learnable items per language.
import { VOWELS, CONSONANTS, MARKS, CONJUNCTS, LOOKALIKES, ORDER } from '../content/letters.js';
import telugu from '../content/telugu.js';
import sanskrit from '../content/sanskrit.js';
import { READERS, TWINS } from '../content/readers.js';
import { romanize, bare } from './script.js';

export const LANGS = { te: { name: 'Telugu', own: 'తెలుగు', col: 1 }, sa: { name: 'Sanskrit', own: 'संस्कृतम्', col: 2 } };
export const UNITS = { te: telugu, sa: sanskrit };
export { READERS, TWINS, LOOKALIKES };

const items = {}, order = { te: [], sa: [] };
const add = it => (items[it.id] = it);

for (const lang of ['te', 'sa']) {
  const t = lang === 'te', K = t ? 'క' : 'क';
  const letters = u => { // ా is shown on మ, because that is the syllable we have a real recording of
    const out = [];
    for (const [key, tl, ts, dl, ds, hint, unit] of VOWELS) {
      if (unit !== u || !(t ? tl : dl)) continue;
      const rom = t ? key : key.replace('ē', 'e').replace('ō', 'o');
      out.push(add({ id: `${lang}:L:${key}`, lang, kind: 'L', unit, text: t ? tl : dl, rom, hint, vowel: true }));
      const sign = t ? ts : ds;
      if (sign) out.push(add({ id: `${lang}:S:${key}`, lang, kind: 'S', unit, sign, text: (key === 'ā' ? (t ? 'మ' : 'म') : K) + sign, rom: romanize((key === 'ā' ? (t ? 'మ' : 'म') : K) + sign), key: rom, hint: `${rom} after a consonant` }));
    }
    for (const [key, tl, dl, hint, unit] of CONSONANTS)
      if (unit === u && (t ? tl : dl)) out.push(add({ id: `${lang}:L:${key}`, lang, kind: 'L', unit, text: t ? tl : dl, rom: key, hint }));
    for (const [key, tl, dl, hint, unit] of MARKS)
      if (unit === u && !(t && key === 'aḥ')) out.push(add({ id: `${lang}:M:${key}`, lang, kind: 'M', unit, text: t ? tl : dl, rom: t ? 'am' : key, hint }));
    for (const [cl, rom, ex, en, unit] of CONJUNCTS[lang])
      if (unit === u) out.push(add({ id: `${lang}:C:${cl}`, lang, kind: 'C', unit, text: cl, rom, ex, en, hint: `as in ${romanize(ex)}, “${en}”` }));
    return out;
  };
  UNITS[lang].forEach((U, i) => {
    const unit = i + 1;
    const W = U.words.map(([text, en, note]) => add({ id: `${lang}:W:${text}`, lang, kind: 'W', unit, text, en, note, rom: romanize(text) }));
    const X = U.sentences.map(([text, en]) => add({ id: `${lang}:X:${text}`, lang, kind: 'X', unit, text, en, rom: romanize(text) }));
    const G = add({ id: `${lang}:G:${unit}`, lang, kind: 'G', unit, text: U.grammar.t, en: U.grammar.t, g: U.grammar, rom: '' });
    // two letters, one word, repeat. Then the rule, then whole sentences.
    const L = letters(unit), list = [];
    while (L.length || W.length > 4) { list.push(...L.splice(0, 2)); if (W.length) list.push(W.shift()); if (!L.length && W.length <= 4) break; }
    list.push(X.shift(), ...W.splice(0, 2), G, X.shift(), ...W.splice(0), ...X);
    order[lang].push(...list.filter(Boolean));
  });
}

// A word to hear after a letter, so the sound has somewhere to live: ka, then kalam.
const examples = {};
export function example(it) {
  if (it.kind === 'C') return it.ex;
  if (it.kind !== 'L' && it.kind !== 'S') return null;
  if (!(it.id in examples)) {
    const W = order[it.lang].filter(w => w.kind === 'W'), key = it.sign || it.text, vowelNext = /[\u0C3E-\u0C4D\u093E-\u094D]/;
    const plain = w => { const i = w.text.indexOf(key); return i >= 0 && (it.sign || it.vowel || !vowelNext.test(w.text[i + 1] || '')) ? i : -1; };
    const hits = W.filter(w => plain(w) >= 0).sort((a, b) => plain(a) - plain(b) || a.text.length - b.text.length);
    examples[it.id] = hits[0]?.text || null;
  }
  return examples[it.id];
}

export const item = (id, custom) => items[id] || custom?.[id];
export const courseOrder = order;
// Letters, signs, marks and joined letters in teaching order.
export const letterOrder = Object.fromEntries(['te', 'sa'].map(l => { const at = ORDER[l].split(' '); return [l, order[l].filter(i => 'LSMC'.includes(i.kind)).sort((a, b) => at.indexOf(a.text) - at.indexOf(b.text))]; }));
export const ofKind = (lang, kinds) => order[lang].filter(i => kinds.includes(i.kind));
export const alphabet = { VOWELS, CONSONANTS, MARKS };
export const customItem = (lang, text, en) => ({ id: `${lang}:U:${text}`, lang, kind: 'W', own: true, unit: 0, text, en, rom: romanize(text) });

// Word-by-word meanings for tap-to-gloss.
const gloss = { te: {}, sa: {} };
for (const it of Object.values(items)) if (it.kind === 'W') gloss[it.lang][bare(it.text)] = it.en;
export function lookup(lang, word) {
  const w = bare(word), g = gloss[lang];
  if (g[w]) return { en: g[w], base: w };
  if (lang === 'sa') { const m = w.replace(/ं$/, 'म्'); if (g[m]) return { en: g[m], base: m }; }
  // inflected form: longest dictionary word sharing at least three opening characters
  let best = null;
  for (const k in g) {
    let n = 0; while (n < k.length && k[n] === w[n]) n++;
    if (n >= 3 && n >= k.length - 2 && (!best || n > best.n)) best = { n, en: g[k], base: k, form: true };
  }
  return best;
}
