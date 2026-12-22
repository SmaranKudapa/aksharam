// Lists every text the app can speak, as JSON: [[lang, clip file, text, text for the voice, isSentence], ...]
import { courseOrder, READERS, UNITS } from '../js/course.js';
import { toTelugu, bare } from '../js/script.js';
import { VOWELS, CONSONANTS } from '../content/letters.js';
const out = [], seen = new Set();
const put = (lang, file, text, long) => { const k = lang + text; if (seen.has(k) || !text) return; seen.add(k); out.push([lang, `${lang}-${file}.mp3`, text, lang === 'sa' ? toTelugu(text) : text, !!long]); };
for (const lang of ['te', 'sa']) {
  const t = lang === 'te', col = t ? 1 : 2;
  for (const i of courseOrder[lang]) if ('LMC'.includes(i.kind)) put(lang, 'letters', i.text);
  for (const c of CONSONANTS) if (c[col]) for (const v of VOWELS) if (v[t ? 2 : 4]) put(lang, 'letters', c[col] + v[t ? 2 : 4]);
  for (const i of courseOrder[lang]) {
    const u = String(i.unit).padStart(2, '0');
    if (i.kind === 'W') put(lang, u, i.text); if (i.kind === 'X') put(lang, u, i.text, true);
    if (i.kind === 'C') put(lang, u, i.ex);
    if (i.kind === 'G') for (const d of UNITS[lang][i.unit - 1].grammar.d) if (!d[0].includes('=')) put(lang, u, d[0].replace('___', d[1]).replace(/ \([a-z’]+\)/g, ''), true);
  }
  for (const r of READERS[lang]) for (const [l] of r.lines) put(lang, 'readers', l, true);
}
console.log(JSON.stringify(out));
