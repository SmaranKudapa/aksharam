// Checks the course content and the scheduler. Run with: npm test
import { readFileSync } from 'node:fs';
import { courseOrder, letterOrder, UNITS, READERS } from '../js/course.js';
import { ORDER } from '../content/letters.js';
import { aksharas, parts, romanize } from '../js/script.js';
import { review, interval } from '../js/fsrs.js';
let bad = 0; const fail = (...m) => { bad++; console.error('✗', ...m); };
const audio = JSON.parse(readFileSync(new URL('../audio/index.json', import.meta.url)));
for (const l of ['te', 'sa']) {
  const all = courseOrder[l], ids = new Set(all.map(i => i.id)), own = l === 'te' ? /[\u0900-\u0963]/ : /[\u0C00-\u0C7F]/;
  if (ids.size !== all.length) fail(l, 'has the same item twice');
  for (const i of all) {
    if (i.kind !== 'G' && own.test(i.text)) fail(i.id, 'mixes scripts');
    if (i.kind === 'W' && aksharas(i.text).join('') !== i.text.replace(/ /g, '')) fail(i.id, 'cannot be split into tiles');
    if (i.kind !== 'G' && !audio[l][i.kind === 'C' ? i.ex : i.text]) fail(i.id, 'has no audio. Run: npm run audio');
  }
  const seq = ORDER[l].split(' '), strokes = JSON.parse(readFileSync(new URL('../content/strokes.json', import.meta.url)))[l];
  if (new Set(seq).size !== seq.length || seq.length !== letterOrder[l].length || letterOrder[l].some(i => !seq.includes(i.text))) fail(l, 'ORDER in letters.js does not match the letters');
  for (const i of letterOrder[l]) if (i.kind !== 'C' && !strokes[i.text]?.s.length) fail(i.id, 'has no pen strokes');
  UNITS[l].forEach((u, n) => {
    for (const d of u.grammar.d) if (!d[0].includes('___') || d[2].length !== 2 || d[2].includes(d[1])) fail(l, 'unit', n + 1, 'drill is malformed:', d[0]);
    const have = new Set(all.filter(x => 'LSM'.includes(x.kind) && x.unit <= Math.max(10, n + 1)).flatMap(x => parts(x.text)));
    for (const [t] of [...u.words, ...u.sentences]) for (const p of parts(t)) if (!have.has(p)) fail(l, t, 'uses', p, 'which is never taught');
  });
  for (const r of READERS[l]) if (r.unit > UNITS[l].length) fail(r.id, 'points to a missing unit');
}
if (romanize('నమస్కారం') !== 'namaskāram' || romanize('संस्कृतम्') !== 'saṃskṛtam') fail('romanization changed');
let c = null, t = new Date(2026, 0, 1, 9); const gaps = [];
for (let k = 0; k < 5; k++) { c = review(c, 3, +t); gaps.push(interval(c.s)); t = new Date(c.due + 9 * 36e5); }
if (gaps.some((g, k) => k && g <= gaps[k - 1])) fail('intervals should grow after each correct answer', gaps);
console.log(bad ? `${bad} problems` : `All good. ${courseOrder.te.length} Telugu and ${courseOrder.sa.length} Sanskrit items. Gaps in days when always right: ${gaps.join(', ')}`);
process.exit(bad ? 1 : 0);
