// On paper: the app says a letter or word, you write it on real paper, then a photo of the page is checked.
import { letterOrder, ofKind, example } from './course.js';
import { state, card, grade, log, save } from './store.js';
import { known, lettersKnown, canRead } from './plan.js';
import { say, sayWith, canSay, stop } from './voice.js';
import { fontsReady } from './ink.js';
import { readPage, loadPhoto } from './paper.js';
import * as fx from './fx.js';
import { $, $$, esc, native, icon, shuffle, plural } from './ui.js';

const weakFirst = list => list.sort((a, b) => (card(a.id)?.s ?? 0) - (card(b.id)?.s ?? 0));
function pick(lang, kind, n) {
  if (kind === 'letters') {
    const all = letterOrder[lang].filter(i => i.kind !== 'C'), mine = all.filter(i => known(i.id));
    const base = mine.length >= n ? mine : [...mine, ...all.filter(i => !known(i.id))].slice(0, Math.max(n, mine.length));
    return shuffle(weakFirst([...base]).slice(0, Math.max(n, Math.ceil(base.length * .6)))).slice(0, n);
  }
  const have = lettersKnown(lang), words = ofKind(lang, ['W']).filter(i => !i.text.includes(' ') && canRead(i, have)), mine = words.filter(i => known(i.id));
  return shuffle(weakFirst([...(mine.length >= n ? mine : words)]).slice(0, n * 2)).slice(0, n);
}
const wordsReady = lang => pick(lang, 'words', 3).length >= 3;
const sayIt = it => { if (!canSay(it.lang, it.text)) return; it.kind === 'C' ? sayWith(it.lang, it.text, example(it)) : say(it.lang, it.text); };

export function paperTest(el) {
  const lang = state.set.active, set = letterOrder[lang].filter(o => o.kind !== 'C').map(o => o.text);
  let kind = 'letters', n = 6, list = [], at = 0, photo = null, res = null;

  function setup() {
    stop();
    const can = wordsReady(lang);
    el.innerHTML = `<div class="board paper"><p class="big">Hear it, write it on paper, show me the page.</p>
      <fieldset class="seg"><legend>Write</legend><label><input type="radio" name="pk" value="letters"${kind === 'letters' ? ' checked' : ''}><span>Letters</span></label><label><input type="radio" name="pk" value="words"${kind === 'words' ? ' checked' : ''}${can ? '' : ' disabled'}><span>Words</span></label></fieldset>
      <fieldset class="seg"><legend>How many</legend>${[4, 6, 10].map(k => `<label><input type="radio" name="pn" value="${k}"${k === n ? ' checked' : ''}><span>${k}</span></label>`).join('')}</fieldset>
      ${can ? '' : '<p class="tip">Words open up once you can read a few.</p>'}
      <p class="tip">${icon('pen')} Plain paper and a dark pen work best. Write big, with a gap after each letter. For words, one word per line.</p>
      <div class="row"><button type="button" class="btn sun" id="pgo">Start</button></div></div>`;
    $$('[name=pk]', el).forEach(r => { r.onchange = () => { kind = r.value; }; });
    $$('[name=pn]', el).forEach(r => { r.onchange = () => { n = +r.value; }; });
    $('#pgo', el).onclick = () => { list = pick(lang, kind, n); at = 0; photo = res = null; if (list.length) dictate(); };
  }

  function dictate() {
    const it = list[at], last = at === list.length - 1;
    el.innerHTML = `<div class="board paper"><div class="pips">${list.map((_, k) => `<i class="${k < at ? 'on' : k === at ? 'now' : ''}"></i>`).join('')}</div>
      <p class="face giant num">${at + 1}</p>
      <div class="row"><span class="snd big"><button type="button" class="ib" id="ps1" aria-label="Listen">${icon('sound')}</button><button type="button" class="ib" id="ps2" aria-label="Listen slowly">${icon('slow')}</button></span></div>
      <p class="tip" id="phint">${at ? '' : kind === 'letters' ? 'Write what you hear on your paper. Then tap Next.' : 'Write the word on its own line. Then tap Next.'}</p>
      <div class="row"><button type="button" class="btn quiet" id="pback"${at ? '' : ' disabled'}>${icon('back')}Back</button><button type="button" class="btn quiet" id="peek">Hint</button><button type="button" class="btn" id="pnext">${last ? 'Done writing' : 'Next'}</button></div></div>`;
    $('#ps1', el).onclick = () => sayIt(it); $('#ps2', el).onclick = () => canSay(it.lang, it.text) && say(it.lang, it.text, true);
    $('#peek', el).onclick = () => { $('#phint', el).innerHTML = `<em>${esc(it.rom)}</em>`; it.peeked = true; };
    $('#pback', el).onclick = () => { at--; dictate(); };
    $('#pnext', el).onclick = () => { if (last) shoot(); else { at++; dictate(); } };
    setTimeout(() => sayIt(it), 250);
  }

  function shoot(msg = '') {
    stop();
    el.innerHTML = `<div class="board paper"><p class="big">Now a photo of your page.</p>
      <p class="tip">Hold the phone flat above the paper, with all ${plural(list.length, kind === 'letters' ? 'letter' : 'word')} in view and good light. The photo stays on your phone.</p>
      ${msg ? `<p class="verdict">${msg}</p>` : ''}
      <label class="btn sun" id="pcam">${icon('camera')}Take a photo<input type="file" accept="image/*" capture="environment" hidden></label>
      <label class="btn quiet">Choose a photo<input type="file" accept="image/*" hidden></label>
      <div class="row"><button type="button" class="btn quiet" id="pself">Check it myself</button><button type="button" class="btn quiet" id="pagain">Hear them again</button></div></div>`;
    $$('input[type=file]', el).forEach(f => { f.onchange = () => f.files[0] && check(f.files[0]); });
    $('#pself', el).onclick = () => { res = list.map((it, i) => ({ i, text: it.text, status: 'unsure' })); photo = null; results(); };
    $('#pagain', el).onclick = () => { at = 0; dictate(); };
  }

  async function check(file) {
    el.innerHTML = '<div class="board paper"><p class="big">Reading your page…</p></div>';
    try {
      await fontsReady(); const p = await loadPhoto(file); await new Promise(r => setTimeout(r, 30)); // let "Reading" paint first
      const out = readPage(p.data, list.map(it => ({ text: it.text, lang })), { mode: kind, set, lang });
      if (out.note === 'none') return shoot('I could not find any writing in that photo. Try closer, with more light.');
      photo = p.canvas; res = out.results; results(out.count !== list.length ? `I found ${out.count} but expected ${list.length}. Check the boxes below.` : '');
    } catch (e) { console.error(e); shoot('That photo would not open. Try taking it again.'); }
  }

  function results(note = '') {
    const right = res.filter(r => r.status === 'right').length, unsure = res.some(r => r.status === 'unsure');
    el.innerHTML = `<div class="board paper"><p class="big">${unsure ? 'Tap each one you got right.' : `${right} of ${list.length} right`}</p>
      ${note ? `<p class="tip">${esc(note)}</p>` : ''}
      ${photo ? '<canvas class="shot" role="img" aria-label="Your page, with a box around each answer"></canvas>' : ''}
      <ol class="marks">${res.map((r, i) => row(r, i)).join('')}</ol>
      ${photo ? '<p class="tip">The photo check can be wrong. Tap a row to change its mark.</p>' : ''}
      <div class="row"><button type="button" class="btn quiet" id="pre">${photo ? 'Retake photo' : 'Use a photo'}</button><button type="button" class="btn" id="psave">Save</button></div></div>`;
    if (photo) drawShot();
    $('.marks', el).onclick = e => {
      const b = e.target.closest('[data-i]'); if (!b) return; const r = res[b.dataset.i];
      r.status = r.status === 'right' ? 'wrong' : 'right'; r.changed = true; results(note);
    };
    $('#pre', el).onclick = () => shoot();
    $('#psave', el).onclick = saveAll;
  }

  function row(r, i) {
    const it = list[i], st = r.status, mark = st === 'right' ? 'good' : st === 'unsure' ? '' : 'bad';
    const why = st === 'missing' ? 'Not found' : st === 'wrong' && r.marks ? r.marks.map(m => `<span class="${m.ok ? 'g' : 'b'}">${native(lang, m.text)}</span>`).join('') : st === 'wrong' && r.best && r.best !== it.text ? `Looks like ${native(lang, r.best)}` : st === 'wrong' ? 'Not quite' : '';
    return `<li><button type="button" class="mk ${mark}" data-i="${i}" aria-label="${i + 1}: ${esc(it.rom)}, ${st === 'right' ? 'right' : st === 'unsure' ? 'not marked' : 'wrong'}. Tap to change.">
      <b class="no">${i + 1}</b><span class="n ${lang} ans" lang="${lang}">${esc(it.text)}</span><em>${esc(it.rom)}</em><span class="why">${r.changed ? 'Changed by you' : why}</span><span class="tick">${st === 'right' ? icon('check') : st === 'unsure' ? '' : icon('close')}</span></button></li>`;
  }

  function drawShot() {
    const c = $('.shot', el), w = c.clientWidth || 600, k = w / photo.width, r = devicePixelRatio || 1;
    c.width = Math.round(w * r); c.height = Math.round(photo.height * k * r); c.style.height = `${photo.height * k}px`;
    const x = c.getContext('2d'); x.setTransform(r * k, 0, 0, r * k, 0, 0); x.drawImage(photo, 0, 0);
    const col = { right: '#2b9348', wrong: '#d62828', missing: '#888' }, lw = Math.max(3, 3 / k);
    res.forEach((q, i) => {
      if (!q.box) return; const b = q.box, pad = lw * 2;
      x.lineWidth = lw; x.strokeStyle = col[q.status] || col.missing; x.setLineDash(q.status === 'missing' ? [lw * 3, lw * 2] : []);
      x.strokeRect(b.x0 - pad, b.y0 - pad, b.x1 - b.x0 + 2 * pad, b.y1 - b.y0 + 2 * pad);
      for (const m of q.marks || []) if (m.box && !m.ok) { x.lineWidth = lw * .7; x.strokeStyle = col.wrong; x.strokeRect(m.box.x0, m.box.y0, m.box.x1 - m.box.x0, m.box.y1 - m.box.y0); }
      const fs = Math.max(18, 22 / k); x.font = `700 ${fs}px "Anek Latin", sans-serif`; x.fillStyle = col[q.status] || col.missing; x.setLineDash([]);
      x.fillText(String(i + 1), b.x0 - pad, b.y0 - pad - fs * .25);
    });
  }

  function saveAll() {
    let n = 0, ok = 0;
    res.forEach((r, i) => {
      const it = list[i]; if (r.status === 'unsure') return; const good = r.status === 'right', g = good ? (it.peeked ? 2 : 3) : 1; // a peek at the hint counts as help
      if (good) ok++;
      if (known(it.id)) { const mix = !good && r.best && letterOrder[lang].find(o => o.text === r.best)?.id; grade(it.id, g, false, good ? 0 : 1, mix || undefined); n++; }
      log(12, false);
    });
    save(); fx.good(Math.min(9, ok || 1));
    el.innerHTML = `<div class="board paper"><p class="big">${ok ? `${plural(ok, kind === 'letters' ? 'letter' : 'word')} right on paper` : 'Saved'}</p>
      <p class="tip">${n ? 'Your reviews now know how this went.' : 'These were new to you, so your reviews stay as they were.'}</p>
      <div class="chips">${list.filter((it, i) => res[i].status !== 'right').map(it => `<button type="button" class="chip" data-say="${esc(it.text)}" data-l="${lang}">${native(lang, it.text)}<small>${esc(it.rom)}</small></button>`).join('')}</div>
      <div class="row"><button type="button" class="btn sun" id="pmore">Another page</button></div></div>`;
    $('#pmore', el).onclick = setup;
  }

  fontsReady().then(setup);
  return () => stop();
}
