// The practice screen: one question at a time, immediate feedback, misses come back a few questions later.
import { example, LOOKALIKES, letterOrder, ofKind, lookup, item, READERS } from './course.js';
import { romanize, aksharas, bare } from './script.js';
import { state, card, grade, log, finishDay, save, daysDone, own, today, track } from './store.js';
import { plan, steps, lettersKnown, showRom, canRead, known, isLetter, storyReady, relearn, langs, upcoming } from './plan.js';
import { pad, normalise, judge, score, fontsReady } from './ink.js';
import { showDrawing, canDraw } from './draw.js';
import { say, sayWith, stop, canSay, check, canCheck, record, canRecord } from './voice.js';
import { picture, friend, stage } from './scene.js';
import * as fx from './fx.js';
import { $, $$, esc, native, mixed, icon, soundBtns, shuffle, toast } from './ui.js';

let host, q, i, t0, onExit, tally, answered, total, run, hop, wasDone, here, partial;
const QUICK = ['read', 'listen', 'mean', 'heard', 'choose', 'cloze', 'spot'];
const HIDES = ['listen', 'write', 'choose', 'spell', 'heard']; // looking at the letter gives these away

export function start(el, exit, extra, only) {
  host = el; onExit = exit; partial = !!only; q = steps(plan(extra, only)); i = 0; answered = run = 0; wasDone = !!track().days[today()]?.done; total = q.length; tally = {};
  if (!q.length) { toast('Nothing left for now.'); return false; }
  host.hidden = false; document.body.classList.add('busy');
  host.innerHTML = `<header class="sbar"><button type="button" class="ib" id="quit" aria-label="Stop practicing">${icon('close')}</button><div class="meter" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100"><i></i></div><span id="slang"></span><button type="button" class="ib" id="anim" aria-label="Show how to draw it">${icon('pen')}</button></header><main id="stage" tabindex="-1"></main><footer id="fb" aria-live="polite"></footer>`;
  $('#quit', host).onclick = quit;
  $('#anim', host).onclick = () => { // always one tap away: how is this drawn?
    const s = q[i]; if (!s) return; clearTimeout(hop); if (!s.over && HIDES.includes(s.type)) s.helped = true;
    if (here && !s.over) here(); else showDrawing(s.it.lang, s.it.text);
  }; fontsReady().then(show); return true;
}
// iPhones close background apps without warning, so bank the day as soon as the app is hidden.
document.addEventListener('visibilitychange', () => { if (document.hidden && host && !host.hidden && !partial && answered >= total / 2 && answered > 5) finishDay(); });
function quit() { stop(); clearTimeout(hop); if (!partial && answered >= total / 2 && answered > 5) finishDay(); close(); }
function close() { host.hidden = true; host.innerHTML = ''; document.body.classList.remove('busy'); onExit(); }

function show() {
  stop(); clearTimeout(hop); here = null;
  if (i >= q.length) return finish();
  const s = q[i], it = s.it;
  t0 = Date.now(); $('.meter i', host).style.width = `${100 * i / q.length}%`; $('.meter', host).setAttribute('aria-valuenow', Math.round(100 * i / q.length));
    $('#fb', host).className = ''; $('#fb', host).innerHTML = '';
  $('#anim', host).hidden = !(isLetter(it) || it.kind === 'W') || !canDraw(it.lang, it.text);
  const st = $('#stage', host); st.className = 'st-' + s.type; st.scrollTop = 0;
  (R[s.type] || R.mean)(st, it, s); st.focus({ preventScroll: true });
}
const next = () => { clearTimeout(hop); i++; show(); };

// g: 1 missed, 2 needed help, 3 right, 4 easy
function result(g, { note = '', title } = {}) {
  const s = q[i], it = s.it, sec = (Date.now() - t0) / 1000; answered++; s.over = true; if (s.helped && g > 2) g = 2;
  const T = tally[it.id] ||= { worst: 4, miss: 0 }; T.worst = Math.min(T.worst, g); T.miss += g === 1 ? 1 : g === 2 ? .5 : 0;
  const rep = s.rep || 0;
  const redo = !T.again && !s.redo && T.miss >= 2; // it is not sticking: stop testing and teach it again
  if (redo) {
    T.again = true; s.last = false; q = q.filter((x, k) => k <= i || x.it.id !== it.id);
    relearn(it, { mix: T.mix }, met).forEach((x, k) => q.splice(Math.min(q.length, i + 1 + Math.max(k, Math.round(x.at * 1.3))), 0, { ...x, isNew: s.isNew, redo: true }));
  } else if (g === 1 && rep < 3) { q.splice(Math.min(q.length, i + 4), 0, { ...s, rep: rep + 1, over: false, helped: false }); s.last = false; }
  if (s.last && !T.done) { T.done = true; s.isNew ? grade(it.id, T.miss < 2 ? 3 : T.miss < 4 ? 2 : 1, true, T.miss, T.mix) : grade(it.id, T.worst, false, T.miss, T.mix); }
  log(sec, s.isNew && s.last); save();
  if (g === 1) { run = 0; fx.miss(); } else fx.good(++run);
  $('#slang', host).textContent = run > 2 ? `${run} in a row` : '';
  const fb = $('#fb', host), swift = !redo && g > 2 && QUICK.includes(s.type); fb.className = 'on ' + (g === 1 ? 'no' : 'ok');
  fb.innerHTML = `${friend(it.lang, g === 1 ? '' : 'happy hop')}<div><b>${title || (redo ? 'Let’s learn it again' : g === 1 ? 'Not yet' : g === 2 ? 'Got there' : 'Right')}</b>${note ? `<p>${note}</p>` : ''}</div><button type="button" class="btn" id="go">Next</button>`;
  $('#go', fb).onclick = next; $('#go', fb).focus({ preventScroll: true });
  if (swift) hop = setTimeout(next, it.kind === 'X' || it.kind === 'G' ? 2600 : 1500);
}
const answerLine = it => `${native(it.lang, it.text)} <em>${esc(it.rom)}</em>${it.en && it.kind !== 'G' && it.kind !== 'C' ? ` ${esc(it.en)}` : ''}`;

const met = it => known(it.id) || q.slice(0, i + 1).some(s => s.it.id === it.id); // already introduced
const pool = it => {
  if (isLetter(it)) return (it.kind === 'C' ? ofKind(it.lang, ['C']).concat(letterOrder[it.lang]) : letterOrder[it.lang].filter(o => o.kind !== 'C')).filter(o => o.id !== it.id);
  const all = ofKind(it.lang, [it.kind]).concat(it.own ? ofKind(it.lang, ['W']) : []).filter(o => o.id !== it.id);
  const near = all.filter(o => known(o.id) || Math.abs(o.unit - (it.unit || 1)) < 2);
  return near.length > 5 ? near : all;
};
// Wrong answers for a letter: ones you have met, look-alikes first once there are more than two choices.
function rivals(it, n) {
  const twin = o => LOOKALIKES[it.lang].some(g => g.includes(it.text) && g.includes(o.text)) || (it.kind === 'S' && o.kind === 'S'), all = shuffle(pool(it)), mine = all.filter(met);
  return n < 3 ? [...mine.filter(o => !twin(o)), ...all.filter(o => !twin(o)), ...all] : [...mine.filter(twin), ...mine, ...all.filter(o => !twin(o)), ...all];
}
function options(it, field, n = q[i].n || 4) {
  const key = o => o[field], out = [it]; let cand = isLetter(it) ? rivals(it, n) : shuffle(pool(it));
  if (field === 'text' && it.kind === 'W') { const have = lettersKnown(it.lang), easy = cand.filter(o => canRead(o, have)); if (easy.length) cand = easy; } // only words you could read
  for (const o of cand) if (out.length < n && !out.some(x => key(x) === key(o))) out.push(o);
  return shuffle(out);
}
function choice(st, it, opts, face, onPick) {
  const g = document.createElement('div'); g.className = 'opts';
  g.innerHTML = opts.map((o, k) => `<button type="button" class="opt" data-k="${k}"><kbd>${k + 1}</kbd>${face(o)}</button>`).join('');
  st.append(g);
  g.onclick = e => {
    const b = e.target.closest('.opt'); if (!b || g.classList.contains('done')) return;
    g.classList.add('done'); const o = opts[b.dataset.k], good = o === it || o.right;
    b.classList.add(good ? 'good' : 'bad'); $$('.opt', g).forEach((x, k) => { if (opts[k] === it || opts[k].right) x.classList.add('good'); x.disabled = true; });
    if (!good && o.id) mixed_(it, o); onPick(good, o);
  };
}
const mixed_ = (it, o) => { (tally[it.id] ||= { worst: 4, miss: 0 }).mix = o.id; };
const ask = (st, html) => { st.innerHTML = html; };
const say1 = it => it.text, then1 = it => it.kind === 'C' ? example(it) : null;
const auto = it => { if (canSay(it.lang, say1(it))) sayWith(it.lang, say1(it), then1(it)); };
const KIND = { L: 'letter', S: 'vowel sign', M: 'mark', C: 'joined letter', W: 'word', X: 'sentence' };

const R = {
  // Meet a letter: watch it being drawn, hear it.
  learn(st, it, s) {
    const base = it.kind === 'S' ? `${native(it.lang, it.text[0])} + ${native(it.lang, '\u25CC' + it.sign)}` : '';
    ask(st, `<p class="q">${s.again ? 'Once more, from the start' : `New ${KIND[it.kind]}`}</p><p class="rom lead">${esc(it.rom)}</p><p class="mean">${base ? `${base}. ` : ''}${mixed(it.hint)}</p><div class="padbox"></div>${soundBtns(it.lang, say1(it), true, then1(it))}
      <div class="row end">${s.again ? '' : '<button type="button" class="btn quiet" id="have">I know this</button>'}<button type="button" class="btn" id="ok">Trace it</button></div>`);
    const p = pad($('.padbox', st), { lang: it.lang, guide: it.text, still: true }); here = () => p.play(it.text, { loop: true }); here();
    $('#ok', st).onclick = next; skip(st, it); if (canSay(it.lang, it.text)) sayWith(it.lang, it.text, then1(it) || it.text);
  },
  // Three times over: on the letter, on a faint letter, then on nothing.
  trace(st, it) {
    const ROUND = ['Trace it', 'Again, fainter', 'Now from memory']; let at = 0, slips = 0, all = 0;
    ask(st, `<p class="q"></p><p class="rom lead">${esc(it.rom)}</p><div class="pips"><i></i><i></i><i></i></div><div class="padbox"></div><p class="verdict" aria-live="polite"></p>
      <div class="row end"><button type="button" class="ib" id="un" aria-label="Undo">${icon('undo')}</button><button type="button" class="btn quiet" id="hint">${icon('pen')}Show me</button><button type="button" class="btn" id="chk">Done</button></div>`);
    const p = pad($('.padbox', st), { lang: it.lang }), v = $('.verdict', st), set = letterOrder[it.lang].filter(o => o.kind !== 'C').map(o => o.text);
    const round = () => { $('.q', st).textContent = ROUND[at]; $$('.pips i', st).forEach((x, k) => { x.className = k < at ? 'on' : k === at ? 'now' : ''; }); p.clear(); p.guide(at < 2 ? it.text : '', at ? .45 : 1, at < 1); if (canSay(it.lang, it.text)) say(it.lang, it.text); };
    here = () => p.play(it.text); $('#hint', st).onclick = here; $('#un', st).onclick = () => p.undo();
    $('#chk', st).onclick = () => {
      const ink = normalise(p.strokes); if (!ink) { v.textContent = 'Write it in the box.'; return; }
      const ok = at < 2 ? score(ink, it.text, it.lang) > .6 : judge(ink, it.text, it.lang, it.kind === 'C' ? null : set).ok;
      if (!ok && ++slips < 3) { all++; v.textContent = at < 2 ? 'Follow the line.' : 'Look again, then try once more.'; p.clear(); p.play(it.text).then(() => { if (at > 1) p.guide('', 1); }); return; }
      v.textContent = ''; slips = 0; at++; if (at < 3) { fx.good(at); return round(); }
      $$('.pips i', st).forEach(x => { x.className = 'on'; }); $$('.row button', st).forEach(b => { b.disabled = true; }); p.guide(it.text); result(all > 2 ? 2 : 3);
    }; round();
  },
  // The two you keep swapping, side by side, then four quick picks.
  compare(st, it, s) {
    const two = [it, s.mix], L = isLetter(it), name = o => (L ? o.rom : o.en), turns = shuffle([it, it, s.mix, s.mix]); let at = -1, bad = 0;
    ask(st, `<p class="q">Tell them apart</p><div class="duo">${two.map((o, k) => `<div>${L && canDraw(o.lang, o.text) ? `<div class="padbox" data-p="${k}"></div>` : `<div class="face">${native(o.lang, o.text)}</div>`}<p class="big">${esc(name(o))}</p>${soundBtns(o.lang, o.text)}</div>`).join('')}</div><div class="row end"><button type="button" class="btn" id="ok">Got it</button></div>`);
    $$('[data-p]', st).forEach(b => { const o = two[b.dataset.p]; pad(b, { lang: o.lang, guide: o.text, still: true }).play(o.text, { loop: true }); });
    const turn = () => {
      if (++at >= turns.length) return result(bad > 1 ? 1 : bad ? 2 : 3);
      const o = turns[at]; ask(st, `<p class="q">Which one is it?</p><p class="rom lead">${esc(name(o))}</p><div class="opts">${shuffle(two).map(x => `<button type="button" class="opt" data-id="${esc(x.id)}">${native(x.lang, x.text)}</button>`).join('')}</div>`);
      if (canSay(o.lang, o.text)) say(o.lang, o.text);
      $('.opts', st).onclick = e => { const b = e.target.closest('.opt'); if (!b || b.disabled) return; const ok = b.dataset.id === o.id; $$('.opt', st).forEach(x => { x.disabled = true; if (x.dataset.id === o.id) x.classList.add('good'); }); if (ok) fx.good(at + 1); else { b.classList.add('bad'); bad++; fx.miss(); } setTimeout(() => { if (q[i] === s && b.isConnected) turn(); }, ok ? 700 : 1700); };
    };
    $('#ok', st).onclick = turn;
  },
  // Pick the letter out of a crowd.
  spot(st, it) {
    const N = 3 + (Math.random() * 2 | 0), wrong = []; for (const o of rivals(it, 4)) if (wrong.length < 4 && !wrong.some(x => x.text === o.text || x.rom === it.rom)) wrong.push(o);
    const grid = shuffle([...Array(N).fill(it), ...Array.from({ length: 9 - N }, (_, k) => wrong[k % wrong.length])]); let left = N, bad = 0;
    ask(st, `<p class="q">Find them all</p><p class="rom lead">${esc(it.rom)}</p>${soundBtns(it.lang, say1(it), false, then1(it))}<div class="crowd">${grid.map((o, k) => `<button type="button" class="opt" data-k="${k}">${native(it.lang, o.text)}</button>`).join('')}</div>`); auto(it);
    $('.crowd', st).onclick = e => {
      const b = e.target.closest('.opt'); if (!b || b.disabled || !left) return; const o = grid[b.dataset.k]; b.disabled = true;
      if (o === it) { b.classList.add('good'); left--; if (!left) result(bad > 1 ? 1 : bad ? 2 : 3); else fx.good(N - left); }
      else { b.classList.add('bad'); bad++; mixed_(it, o); fx.miss(); b.insertAdjacentHTML('beforeend', `<small>${esc(o.rom)}</small>`); }
    };
  },
  // Words and sentences: you know every letter, so read it before you hear it.
  intro(st, it, s) {
    if (it.kind === 'G') return grammarIntro(st, it);
    const W = it.kind === 'X' ? it.text.split(' ') : aksharas(it.text), can = !s.again && canRead(it), stop_ = /[\u0C4D\u094D]$/.test(it.text);
    ask(st, `<p class="q">${s.again ? 'Once more, from the start' : `New ${KIND[it.kind]}`}</p><p class="mean" id="try">${can ? 'Read it aloud first.' : ''}</p>
      <div class="face ${it.kind === 'X' ? 'line' : ''}">${W.map(w => `<button type="button" class="tap" data-w="${esc(w)}">${native(it.lang, w)}</button>`).join(it.kind === 'X' ? ' ' : '')}</div>
      <div id="rest"${can ? ' hidden' : ''}><p class="rom lead">${esc(it.rom)}</p><p class="big">${esc(it.en)}</p>${soundBtns(it.lang, say1(it), true)}${it.note ? `<p class="note">${mixed(it.note)}</p>` : stop_ && it.kind === 'W' ? '<p class="note">The last sign cuts the vowel off.</p>' : ''}</div>
      <div class="row end">${s.again ? '' : '<button type="button" class="btn quiet" id="have">I know this</button>'}<button type="button" class="btn" id="ok">${can ? 'Show' : 'Next'}</button></div>`);
    $$('.tap', st).forEach(b => { b.onclick = () => { const g = it.kind === 'X' && lookup(it.lang, b.dataset.w); say(it.lang, bare(b.dataset.w)); b.classList.add('on'); b.dataset.g = g ? g.en : romanize(b.dataset.w); }; });
    let shut = can; $('#ok', st).onclick = () => { if (!shut) return next(); shut = false; $('#rest', st).hidden = false; $('#try', st).textContent = ''; $('#ok', st).textContent = 'Next'; auto(it); };
    skip(st, it); if (!can) auto(it);
  },
  read(st, it) {
    ask(st, `<p class="q">Which sound?</p><div class="face giant">${native(it.lang, it.text)}</div>`);
    choice(st, it, options(it, 'rom'), o => `<span>${esc(o.rom)}</span>`, (ok, o) => { auto(it); result(ok ? 3 : 1, { note: ok ? '' : `${native(it.lang, it.text)} <em>${esc(it.rom)}</em>, not ${native(it.lang, o.text)} <em>${esc(o.rom)}</em>` }); });
  },
  listen(st, it) {
    ask(st, `<p class="q">Find this letter</p>${soundBtns(it.lang, say1(it), true, then1(it))}<p class="rom">${it.kind === 'C' ? `${esc(it.rom)} in ${esc(romanize(it.ex))}` : esc(it.rom)}</p>`);
    choice(st, it, options(it, 'text'), o => native(it.lang, o.text), ok => result(ok ? 3 : 1, { note: ok ? '' : `${native(it.lang, it.text)} <em>${esc(it.rom)}</em>` })); auto(it);
  },
  mean(st, it) {
    const r = showRom(it, lettersKnown(it.lang));
    ask(st, `<p class="q">What does this mean?</p><div class="face">${native(it.lang, it.text)}</div>${r ? `<p class="rom">${esc(it.rom)}</p>` : ''}${soundBtns(it.lang, it.text)}`);
    choice(st, it, options(it, 'en'), o => `<span>${esc(o.en)}</span>`, ok => { auto(it); result(ok ? 3 : 1, { note: answerLine(it) }); });
  },
  heard(st, it) {
    if (!canSay(it.lang, it.text)) return R.mean(st, it);
    ask(st, `<p class="q">What did you hear?</p>${soundBtns(it.lang, it.text, true)}`);
    choice(st, it, options(it, 'en'), o => `<span>${esc(o.en)}</span>`, ok => result(ok ? 3 : 1, { note: answerLine(it) })); auto(it);
  },
  choose(st, it) {
    const have = lettersKnown(it.lang);
    ask(st, `<p class="q">Pick the word</p><p class="big">${esc(it.en)}</p>`);
    choice(st, it, options(it, 'text'), o => `${native(it.lang, o.text)}${showRom(o, have) ? `<small>${esc(o.rom)}</small>` : ''}`, ok => { auto(it); result(ok ? 3 : 1, { note: answerLine(it) }); });
  },
  spell(st, it) {
    const right = aksharas(it.text); if (right.length < 2) return R.choose(st, it);
    const have = lettersKnown(it.lang), extra = shuffle(pool(it).flatMap(o => aksharas(o.text))).filter(a => !right.includes(a) && canRead({ lang: it.lang, text: a }, have));
    tiles(st, it, `Build the word`, it.en, right, [...new Set(extra)].slice(0, 3), '');
  },
  order(st, it) {
    const right = bare(it.text).split(/\s+/), extra = shuffle(pool(it).flatMap(o => bare(o.text).split(/\s+/))).filter(w => !right.includes(w) && !right.includes(w.replace(/ं$/, 'म्')));
    tiles(st, it, `Build the sentence`, it.en, right, [...new Set(extra)].slice(0, 2), ' ');
  },
  dictate(st, it) {
    if (!canSay(it.lang, it.text)) return R.order(st, it);
    const right = bare(it.text).split(/\s+/), extra = shuffle(pool(it).flatMap(o => bare(o.text).split(/\s+/))).filter(w => !right.includes(w));
    tiles(st, it, 'Build what you hear', '', right, [...new Set(extra)].slice(0, 3), ' '); auto(it);
  },
  write(st, it) {
    const word = it.kind === 'W', cells = word ? aksharas(it.text) : [it.text]; if (cells.length > 4) return R.spell(st, it);
    let at = 0, tries = 0, worst = 4, helped = false; const set = 'LM'.includes(it.kind) ? ofKind(it.lang, ['L']).map(o => o.text) : null;
    ask(st, `<p class="q">${word ? `Write “${esc(it.en)}”` : 'Write it'}</p><p class="rom lead">${esc(it.rom)}${it.kind === 'C' ? ` <small>as in ${esc(romanize(it.ex))}</small>` : ''}</p>${soundBtns(it.lang, say1(it), false, then1(it))}
      ${word ? `<div class="cells">${cells.map(() => '<span></span>').join('')}</div>` : ''}<div class="padbox"></div><p class="verdict" aria-live="polite"></p>
      <div class="row end"><button type="button" class="ib" id="un" aria-label="Undo">${icon('undo')}</button><button type="button" class="btn quiet" id="hint">${icon('pen')}Show me</button><button type="button" class="btn" id="chk">Check</button></div><button type="button" class="btn quiet" id="mine" hidden>Mine was right</button>`);
    const p = pad($('.padbox', st), { lang: it.lang }), v = $('.verdict', st);
    const mark = () => $$('.cells span', st).forEach((c, k) => { c.className = k < at ? 'done' : k === at ? 'now' : ''; c.innerHTML = k < at ? native(it.lang, cells[k]) : ''; }); mark();
    $('#un', st).onclick = () => { if (tries) p.clear(); else p.undo(); v.textContent = ''; };
    here = () => { helped = true; worst = Math.min(worst, 2); v.textContent = ''; p.play(cells[at]).then(() => { if (!p.strokes.length) p.guide(''); }); }; $('#hint', st).onclick = here;
    $('#mine', st).onclick = () => $('#chk', st).onclick({ mine: true });
    $('#chk', st).onclick = e => {
      const ink = normalise(p.strokes); if (!ink) { v.textContent = 'Write it in the box first.'; return; }
      const { ok, s, best } = judge(ink, cells[at], it.lang, set);
      if (ok || e?.mine) {
        at++; tries = 0;
        if (at < cells.length) { mark(); p.guide(''); p.clear(); v.textContent = 'Good. Next one.'; return; }
        mark(); p.guide(cells[cells.length - 1]); $$('.row button, #mine', st).forEach(b => { b.disabled = true; }); auto(it);
        return result(worst < 2 ? 1 : worst === 2 ? 2 : 3, { note: e?.mine ? '' : `${Math.round(s * 100)}% match` });
      }
      tries++;
      const seems = best && best.text !== cells[at] && best.s > .74 ? ` That looks like ${native(it.lang, best.text)}.` : '';
      $('#mine', st).hidden = false;
      if (tries >= 2) { worst = helped && tries < 4 ? 2 : 1; helped = true; p.guide(cells[at], 1, true); v.innerHTML = `Watch, then trace.${seems}`; p.play(cells[at]); }
      else v.innerHTML = `Not quite.${seems} Try again.`;
      if (tries >= 4) { $$('.row button, #mine', st).forEach(b => { b.disabled = true; }); result(1, { note: answerLine(it) }); }
    };
    auto(it);
  },
  speak(st, it) {
    const r = showRom(it, lettersKnown(it.lang));
    ask(st, `<p class="q">Listen, then say it</p><div class="face ${it.kind === 'X' ? 'line' : ''}">${native(it.lang, it.text)}</div>${r ? `<p class="rom">${esc(it.rom)}</p>` : ''}<p class="mean">${esc(it.en)}</p>${soundBtns(it.lang, it.text, true)}
      <div class="mic"></div><p class="verdict" aria-live="polite"></p>
      <p class="q2">How close were you?</p><div class="row rate"><button type="button" class="btn quiet" data-g="1">Not close</button><button type="button" class="btn quiet" data-g="2">Almost</button><button type="button" class="btn" data-g="3">Close</button></div>`);
    mic($('.mic', st), $('.verdict', st), it); auto(it);
    $('.rate', st).onclick = e => { const g = +e.target.dataset?.g; if (g) { $$('.rate button', st).forEach(b => { b.disabled = true; }); result(g); } };
  },
  cloze(st, it) {
    const ds = it.g.d, d = ds[((card(it.id)?.n || 0) + (q[i].last ? 1 : 0) + (q[i].rep || 0)) % ds.length], full = d[0].replace('___', d[1]).replace(/ \([a-z’]+\)/g, '');
    const right = { text: d[1], right: true }, have = lettersKnown(it.lang), rom = t => state.set.rom !== 'never' && showRom({ lang: it.lang, text: bare(t.replace('___', '')) }, have);
    ask(st, `<p class="q">Fill the gap</p><div class="face line">${mixed(d[0]).replace('___', '<span class="gap"></span>')}</div>${rom(d[0]) ? `<p class="rom">${esc(romanize(d[0].replace('___', '…')))}</p>` : ''}<p class="mean">${esc(d[3])}</p>`);
    choice(st, right, shuffle([right, ...d[2].map(text => ({ text }))]), o => `${native(it.lang, o.text)}${rom(o.text) ? `<small>${esc(romanize(o.text))}</small>` : ''}`, ok => { $('.gap', st).innerHTML = native(it.lang, d[1]); $('.gap', st).classList.add('full'); if (canSay(it.lang, full)) say(it.lang, full); result(ok ? 3 : 1, { note: ok ? '' : esc(it.g.t) }); });
  },
};

function skip(st, it) { if ($('#have', st)) $('#have', st).onclick = () => { grade(it.id, 4); log(2, true); save(); q = q.filter((s, k) => k <= i || s.it.id !== it.id); next(); }; }

function grammarIntro(st, it) {
  const d = it.g.d[0], [, first, more] = it.g.b.match(/^(.*?[.:?]”?)(?:\s+(.*))?$/s) || [0, it.g.b, ''];
  ask(st, `<p class="q">Pattern</p><h2>${esc(it.g.t)}</h2><div class="eg">${mixed(d[0].replace('___', d[1]))}<p>${esc(d[3])}</p>${soundBtns(it.lang, d[0].replace('___', d[1]))}</div><p class="lesson">${mixed(first)}</p>${more ? `<details class="lesson"><summary>More</summary>${mixed(more)}</details>` : ''}<div class="row end"><button type="button" class="btn" id="ok">Try it</button></div>`);
  $('#ok', st).onclick = next;
}

function tiles(st, it, title, prompt, right, extra, glue) {
  const all = shuffle([...right, ...extra].map((t, k) => ({ t, k }))), have = lettersKnown(it.lang), picked = []; let tries = 0;
  ask(st, `<p class="q">${title}</p>${prompt ? `<p class="big">${esc(prompt)}</p>` : soundBtns(it.lang, it.text, true)}<div class="slot${glue ? ' words' : ''}" aria-label="Your answer"></div><div class="bank"></div><p class="verdict" aria-live="polite"></p><div class="row end"><button type="button" class="btn" id="chk">Check</button></div>`);
  const face = x => `${native(it.lang, x.t)}${glue && showRom({ lang: it.lang, text: x.t }, have) ? `<small>${esc(romanize(x.t))}</small>` : ''}`;
  const draw = () => {
    $('.slot', st).innerHTML = picked.map((x, n) => `<button type="button" class="tile" data-n="${n}">${face(x)}</button>`).join('');
    $('.bank', st).innerHTML = all.map(x => `<button type="button" class="tile" data-k="${x.k}"${picked.includes(x) ? ' disabled' : ''}>${face(x)}</button>`).join('');
  }; draw();
  $('.slot', st).onclick = e => { const b = e.target.closest('.tile'); if (b) { picked.splice(+b.dataset.n, 1); draw(); } };
  $('.bank', st).onclick = e => { const b = e.target.closest('.tile'); if (b && !b.disabled) { const x = all.find(y => y.k === +b.dataset.k); picked.push(x); draw(); if (!glue) say(it.lang, x.t); } };
  $('#chk', st).onclick = () => {
    const got = picked.map(x => x.t), same = got.join('|') === right.join('|');
    // Both languages allow free order before the verb, so accept any order that keeps the last word last.
    const free = glue && prompt && !same && got.length === right.length && got.at(-1) === right.at(-1) && [...got].sort().join() === [...right].sort().join();
    if (!picked.length) { $('.verdict', st).textContent = 'Tap the tiles.'; return; }
    if (!same && !free && !tries++) { const k = got.findIndex((g, n) => g !== right[n]); $('.verdict', st).textContent = k < 0 ? 'Good so far. Something is missing.' : k ? 'Right up to here. Keep going.' : 'Start again.'; picked.splice(Math.max(0, k < 0 ? got.length : k)); draw(); return; }
    $$('.tile, #chk', st).forEach(b => { b.disabled = true; }); auto(it);
    result(same || free ? (tries ? 2 : 3) : 1, { note: `${native(it.lang, it.text)} <em>${esc(it.rom)}</em>${free ? '. Your order works too.' : glue && !prompt ? `. “${esc(it.en)}”` : ''}` });
  };
}

function mic(box, v, it) {
  const c = canCheck(), r = canRecord();
  if (!c && !r) { v.textContent = 'Say it aloud.'; return; }
  box.innerHTML = `${c ? `<button type="button" class="btn quiet" id="mchk">${icon('mic')}Check me</button>` : ''}${r ? `<button type="button" class="btn quiet" id="mrec">${icon('mic')}Record</button>` : ''}`;
  const off = m => { v.textContent = m; };
  const why = e => /not-allowed|NotAllowed|service/.test(e.message + e.name) ? 'Microphone blocked. Say it aloud.' : /no-speech/.test(e.message) ? 'Didn’t catch that. Try louder.' : 'Not available here. Judge by ear.';
  const b1 = $('#mchk', box), b2 = $('#mrec', box);
  if (b1) b1.onclick = async () => {
    stop(); b1.classList.add('live'); off('Listening…');
    try { const { heard, score: s } = await check(it.text); v.innerHTML = `Heard ${native('te', heard)} <em>${esc(romanize(heard))}</em>. ${s > .8 ? 'Match!' : s > .55 ? 'Close.' : 'Try it slower.'}`; } catch (e) { off(why(e)); }
    b1.classList.remove('live');
  };
  let rec = null;
  if (b2) b2.onclick = async () => {
    if (rec) { b2.disabled = true; const blob = await rec.stop(); rec = null; b2.disabled = false; b2.classList.remove('live'); b2.innerHTML = `${icon('mic')}Record again`; off('Voice, then you.'); await say(it.lang, it.text); const a = new Audio(URL.createObjectURL(blob)); a.play().catch(() => off('Your browser blocked playback.')); return; }
    stop(); try { rec = await record(); b2.classList.add('live'); b2.innerHTML = 'Stop'; off('Recording…'); } catch (e) { rec = null; off(why(e)); }
  };
}

function finish() {
  const lang = langs()[0], first = !wasDone && !partial; if (!partial) finishDay(); $('.meter i', host).style.width = '100%'; fx.cheer();
  const ids = Object.keys(tally), fresh = ids.map(id => item(id, own())).filter(x => x && q.some(s => s.it.id === x.id && s.isNew) && x.kind !== 'G'), whole = first && stage(daysDone()).done === 0;
  const story = READERS[lang].find(r => !state.read[r.id] && storyReady(r)), soon = upcoming(lang, 12).filter(x => x.kind !== 'G' && x.kind !== 'X').slice(0, 3);
  const st = $('#stage', host); st.className = 'st-end'; $('#anim', host).hidden = true; $('#fb', host).className = ''; $('#fb', host).innerHTML = ''; $('#slang', host).textContent = '';
  st.innerHTML = `<div class="endart">${picture(lang, daysDone(), { fresh: first })}${friend(lang, 'happy hop')}</div><h2>${whole ? 'Finished!' : first ? `Day ${daysDone()} done` : 'Extra round done'}</h2>
    ${fresh.length ? `<div class="chips">${fresh.slice(0, 8).map(x => `<button type="button" class="chip" data-say="${esc(say1(x))}" data-l="${x.lang}">${native(x.lang, x.text)}<small>${esc(x.rom)}</small></button>`).join('')}</div>` : ''}
    ${soon.length ? `<div class="soon"><span>Tomorrow</span>${soon.map(x => native(lang, x.text)).join('')}</div>` : ''}
    <div class="row end">${story ? '<button type="button" class="btn quiet" id="story">Read a story</button>' : ''}<button type="button" class="btn quiet" id="more">Practice again</button><button type="button" class="btn" id="fin">Finish</button></div>`;
  $('#fin', st).onclick = close; $('#more', st).onclick = () => { if (!start(host, onExit, true)) close(); };
  if (story) $('#story', st).onclick = () => { close(); dispatchEvent(new CustomEvent('open-reader', { detail: story.id })); };
}

addEventListener('keydown', e => {
  if (!host || host.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^[1-4]$/.test(e.key)) { const b = $$('.opts:not(.done) .opt', host)[e.key - 1]; if (b) b.click(); }
  if (e.key === ' ' && !e.target.closest('button')) { const b = $('[data-say]', host); if (b) { e.preventDefault(); b.click(); } }
  if (e.key === 'Enter' && !e.target.closest('button,a')) { const b = $('#go', host) || $('#ok', host) || $('#chk', host); if (b) { e.preventDefault(); b.click(); } }
});
