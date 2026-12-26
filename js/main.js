import { example, LANGS, UNITS, READERS, TWINS, courseOrder, letterOrder, ofKind, item, alphabet, customItem, lookup } from './course.js';
import { romanize, bare, aksharas } from './script.js';
import * as store from './store.js';
import { plan, langs, reached, counts, known, lettersKnown, showRom, upcoming, storyReady, tricky } from './plan.js';
import { picture, finished, friend } from './scene.js';
import { start } from './session.js';
import { say, canSay, voiceName, warm } from './voice.js';
import { pad, normalise, rank, fontsReady } from './ink.js';
import { drawBtn } from './draw.js';
import { paperTest } from './papertest.js';
import * as fx from './fx.js';
import { $, $$, esc, native, mixed, icon, soundBtns, shuffle, plural, toast } from './ui.js';

const view = $('#view'), S = () => store.state, dlg = $('#dlg'), TABS = ['home', 'play', 'library'], ALL = Object.keys(LANGS);
let sub = { lib: 'letters', reader: null }, cleanup = null;
const seg = (name, label, opts, cur) => `<fieldset class="seg"><legend>${label}</legend>${opts.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${String(v) === String(cur) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`;
const MINS = [[5, '5'], [10, '10'], [20, '20'], [30, '30']];
const chip = i => `<button type="button" class="chip" data-say="${esc(i.kind === 'C' ? i.ex : i.text)}" data-l="${i.lang}">${native(i.lang, i.text)}<small>${esc(i.rom)}</small></button>`;
const tabs = (name, opts, cur) => `<div class="tabs" role="tablist">${opts.map(([v, t]) => `<button type="button" role="tab" aria-selected="${v === cur}" data-${name}="${v}">${t}</button>`).join('')}</div>`;

// Safari and its Home Screen apps keep separate data, and Safari may clear a site after a week away.
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const install = () => ios && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches && !globalThis.claude ? '<p class="install">To keep your progress, tap Share, then Add to Home Screen, and practice there.</p>' : '';

// ---------- First visit: choose languages ----------
function welcome() {
  const picked = []; let mins = 10;
  document.body.dataset.tab = 'welcome';
  view.innerHTML = `<section class="pick"><h1>What do you want to learn?</h1><div class="doors">${ALL.map(l => `<button type="button" class="door" data-track="${l}" data-l="${l}" aria-pressed="false"><span class="tick">${icon('check')}</span><span class="dart">${picture(l, 18, { fresh: true })}${friend(l)}</span><b>${LANGS[l].name}</b>${native(l, LANGS[l].own)}</button>`).join('')}</div>
    <div class="pickbar">${install()}${seg('pm', 'Minutes a day', MINS, mins)}<button type="button" class="btn sun" id="go1" disabled>Choose one or both</button></div></section>`;
  $$('.door').forEach(b => { b.onclick = () => {
    const l = b.dataset.l, k = picked.indexOf(l); if (k < 0) { picked.push(l); say(l, l === 'te' ? 'నమస్కారం' : 'नमस्ते'); } else picked.splice(k, 1);
    $$('.door').forEach(d => { const on = picked.includes(d.dataset.l); d.setAttribute('aria-pressed', on); $('.friend', d).classList.toggle('happy', on); });
    const g = $('#go1'); g.disabled = !picked.length; g.textContent = picked.length ? 'Start' : 'Choose one or both';
  }; });
  $$('[name=pm]').forEach(r => { r.onchange = () => { mins = +r.value; }; });
  $('#go1').onclick = () => { for (const l of [...picked].reverse()) store.startTrack(l, mins); route(); };
}
function addTrack(l) {
  open(`<div class="add" data-track="${l}">${friend(l, 'happy')}<h2>${LANGS[l].name}</h2>${seg('am', 'Minutes a day', MINS, store.track().mins)}<button type="button" class="btn sun" id="ago">Start ${LANGS[l].name}</button></div>`);
  $('#ago').onclick = () => { store.startTrack(l, +$('[name=am]:checked').value); dlg.close(); location.hash = 'home'; route(); };
}

// ---------- Home ----------
const local = d => store.today(d.getTime());
function week() {
  const days = store.track().days, d = new Date(); d.setHours(12); d.setDate(d.getDate() - (d.getDay() + 6) % 7);
  return `<ol class="week" aria-label="This week">${[...'MTWTFSS'].map(c => { const k = local(d), on = days[k]?.done, now = k === store.today(); d.setDate(d.getDate() + 1); return `<li class="${on ? 'on' : ''}${now ? ' now' : ''}" aria-label="${k}${on ? ', done' : ''}">${on ? icon('check') : c}</li>`; }).join('')}</ol>`;
}
function home() {
  const l = S().set.active, done = store.track().days[store.today()]?.done, p = plan(done), n = store.daysDone(), shelf = finished(l, n);
  const words = ofKind(l, ['W']).filter(i => known(i.id)), hi = words.length ? words[Math.random() * words.length | 0] : item(l === 'te' ? 'te:W:నమస్కారం' : 'sa:W:नमस्ते');
  const soon = upcoming(l, 14).filter(i => 'LWSC'.includes(i.kind)).slice(0, 3), at = reached(l), hard = tricky(l);
  warm([...p.news, ...p.reviews.map(r => r.it), ...letterOrder[l]].map(i => [l, i.text]));
  view.innerHTML = `<section class="scene"><div class="pic">${picture(l, n)}</div>
    <div class="side"><div class="greet">${friend(l, done ? 'happy' : '')}<button type="button" class="bubble" id="hi">${native(l, hi.text)}<small hidden>${esc(hi.en)}</small></button></div>
      <h1>${done ? 'Done for today' : `Day ${n + 1}`}</h1>${week()}
      <button type="button" class="btn sun" id="start">${done ? 'Practice again' : 'Start'}<small>${p.mins} min</small></button>${install()}
      ${done && soon.length ? `<div class="soon"><span>Tomorrow</span>${soon.map(i => native(l, i.text)).join('')}</div>` : ''}</div></section>
  ${hard.length ? `<section class="band hard"><h2>Tricky for you</h2><div class="chips">${hard.slice(0, 8).map(r => `<button type="button" class="chip" ${r.it.kind === 'G' ? '' : `data-say="${esc(r.it.text)}" data-l="${l}"`}>${r.it.kind === 'G' ? esc(r.it.en) : native(l, r.it.text)}<small>${esc(r.it.kind === 'W' ? r.it.en : r.it.rom)}</small></button>`).join('')}</div><button type="button" class="btn" id="fix">Learn ${hard.length > 1 ? 'these' : 'it'} again</button></section>` : ''}
  ${shelf.length ? `<section class="band shelf" aria-label="Finished">${shelf.map(x => `<span>${x}</span>`).join('')}</section>` : ''}
  <section class="band alpha"><h2>Letters <small>${letterOrder[l].filter(i => known(i.id)).length} of ${letterOrder[l].length}</small></h2><div class="abc">${letterOrder[l].map(i => { const c = store.card(i.id); return `<button type="button" class="${c ? c.s >= 15 ? 'k3' : c.s >= 3 ? 'k2' : 'k1' : ''}" data-letter="${esc(i.id)}" aria-label="${esc(i.rom)}">${native(l, i.text)}</button>`; }).join('')}</div></section>
  <section class="band" aria-label="Units"><div class="units">${UNITS[l].map((U, i) => {
    const its = courseOrder[l].filter(x => x.unit === i + 1 && !'LSMC'.includes(x.kind)), k = its.filter(x => known(x.id)).length, face = { text: aksharas(U.words[0][0])[0] };
    return `<button type="button" class="unit${k === its.length ? ' full' : i + 1 === at ? ' now' : i + 1 > at ? ' far' : ''}" data-u="${i}"><i style="height:${100 * k / its.length}%"></i>${native(l, face.text)}<b>${esc(U.title)}</b></button>`;
  }).join('')}</div></section>`;
  $('#start').onclick = () => start($('#session'), route, done);
  if (hard.length) $('#fix').onclick = () => start($('#session'), route, true, hard);
  $('#hi').onclick = e => { say(l, hi.text); $('small', e.currentTarget).hidden = false; $('.greet .friend').classList.add('happy'); };
  $$('[data-letter]').forEach(b => { b.onclick = () => letterDialog(item(b.dataset.letter)); });
  $$('.unit').forEach(b => { b.onclick = () => unitDialog(l, +b.dataset.u); });
}
function unitDialog(l, i) {
  const U = UNITS[l][i];
  open(`<h2>${esc(U.title)}</h2><ul class="lines2">${U.sentences.map(([t, e]) => `<li><div>${native(l, t)}<small>${esc(romanize(t))}</small><span>${esc(e)}</span></div>${soundBtns(l, t)}</li>`).join('')}</ul><details><summary>${esc(U.grammar.t)}</summary><p>${mixed(U.grammar.b)}</p></details>`);
}

// ---------- Dialog, settings ----------
function open(html) { dlg.innerHTML = `<button type="button" class="ib dx" aria-label="Close">${icon('close')}</button>${html}`; $('.dx', dlg).onclick = () => dlg.close(); if (!dlg.open) dlg.showModal(); }
dlg.addEventListener('close', () => dlg.replaceChildren());
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
function settings() {
  const s = S().set, l = s.active, v = voiceName();
  open(`<h2>Settings</h2>${seg('sm', `${LANGS[l].name}, minutes a day`, MINS, store.track().mins)}${seg('sr', 'English spelling', [['auto', 'Until I know it'], ['always', 'Always'], ['never', 'Never']], s.rom)}${seg('sx', 'Sound effects', [['1', 'On'], ['', 'Off']], s.fx ? '1' : '')}
    ${v ? seg('sv', 'Voice', [['auto', 'Device'], ['bundled', 'Built-in']], s.voice) : '<p class="mean">Anything without a recording uses a computer voice. Adding Telugu in your device’s speech settings makes it sound better.</p>'}
    <p class="mean">Letters and most Telugu words are spoken by V Bhavya, Kasyap and other <a href="https://lingualibre.org" target="_blank" rel="noopener">Lingua Libre</a> volunteers.</p>
    <div class="row"><button type="button" class="btn quiet" id="copy">Copy backup</button><button type="button" class="btn quiet" id="paste">Restore</button></div><div class="row"><button type="button" class="btn quiet" id="reset">Reset ${LANGS[l].name} to Day 1</button><button type="button" class="btn quiet" id="resetall">Reset everything</button></div><div id="setx"></div>`);
  const on = (n, f) => $$(`[name=${n}]`, dlg).forEach(r => { r.onchange = () => { f(r.value); store.save(); if (n === 'sm') route(); }; }), x = $('#setx');
  on('sm', w => { store.track().mins = +w; }); on('sr', w => { s.rom = w; }); on('sx', w => { s.fx = !!w; fx.good(1); }); on('sv', w => { s.voice = w; say('te', 'నమస్కారం'); });
  $('#copy').onclick = async () => { const t = store.exportText(); try { await navigator.clipboard.writeText(t); x.innerHTML = '<p>Copied. Keep it in a note.</p>'; } catch { x.innerHTML = '<label for="bk">Copy all of this<textarea id="bk" readonly></textarea></label>'; $('#bk').value = t; $('#bk').select(); } };
  $('#paste').onclick = () => { x.innerHTML = '<label for="bk">Paste your backup<textarea id="bk"></textarea></label><button type="button" class="btn" id="bkgo">Restore</button><p class="verdict" id="bkv"></p>'; $('#bk').focus(); $('#bkgo').onclick = () => { try { store.importText($('#bk').value); dlg.close(); route(); toast('Restored.'); } catch { $('#bkv').textContent = 'That backup is not complete. Copy all of it and try again.'; } }; };
const sure = (say, go) => { x.innerHTML = `<p>${say} This cannot be undone.</p><div class="row"><button type="button" class="btn quiet" id="no">Keep it</button><button type="button" class="btn danger" id="yes">Reset</button></div>`; x.scrollIntoView({ block: 'end' }); $('#no').onclick = () => { x.innerHTML = ''; }; $('#yes').onclick = () => { go(); dlg.close(); location.hash = 'home'; route(); toast('Reset.'); }; };
  $('#reset').onclick = () => sure(`Clear ${plural(store.daysDone(l), 'day')} of ${LANGS[l].name} and start again from Day 1?`, () => store.resetTrack(l));
  $('#resetall').onclick = () => sure('Clear every language, score and setting, back to the welcome screen?', store.resetAll);
}

// ---------- Play ----------
function playView() {
  const l = langs()[0], both = ALL.every(x => S().tracks[x]), b = S().best['rush-' + l], big = ofKind(l, ['L']);
  view.innerHTML = `<section class="band top"><h1>Play</h1><div class="games">
    <button type="button" class="game slate" data-g="slate"><span class="demo">${native(l, big[0].text)}</span><b>Slate</b><span>Write a letter, see what it reads</span></button>
    <button type="button" class="game rush" data-g="rush"><span class="demo num">60</span><b>Sixty seconds</b><span>${b ? `Best: ${b}` : 'Beat the clock'}</span></button>
    <button type="button" class="game paper" data-g="paper"><span class="demo">${native(l, big[1].text)}${icon('camera')}</span><b>On paper</b><span>Hear it, write it on paper, snap a photo</span></button>
    ${both ? `<button type="button" class="game twins" data-g="twins"><span class="demo">${native('te', 'నది')}${native('sa', 'नदी')}</span><b>Twins</b><span>Match the shared words</span></button>` : ''}</div></section>`;
  $$('.game').forEach(g => { g.onclick = () => {
    cleanup?.(); cleanup = null;
    view.innerHTML = `<section class="band top"><button type="button" class="btn quiet" id="allg">${icon('back')}Play</button><div id="game"></div></section>`;
    $('#allg').onclick = route; GAMES[g.dataset.g]($('#game')); scrollTo(0, 0);
  }; });
}
const GAMES = {
  paper(el) { cleanup = paperTest(el); },
  slate(el) {
    let p; const l = langs()[0], list = () => [...ofKind(l, ['L']), ...ofKind(l, ['C'])];
    const draw = () => {
      el.innerHTML = `<div class="board slateb"><div class="padbox"></div><div class="reads" aria-live="polite"><p class="mean">Write one letter.</p></div><div class="row"><button type="button" class="btn quiet" id="su">Undo</button><button type="button" class="btn quiet" id="sc">Clear</button></div></div>`;
      p = pad($('.padbox', el), { lang: l, onInk: read });
      $('#sc', el).onclick = () => { p.clear(); read([]); }; $('#su', el).onclick = () => p.undo();
    };
    const read = st => {
      const ink = normalise(st), box = $('.reads', el); if (!ink) { box.innerHTML = '<p class="mean">Write one letter.</p>'; return; }
      const top = rank(ink, list().map(i => i.text), l).slice(0, 3), f = t => list().find(i => i.text === t);
      box.innerHTML = top[0].s < .55 ? '<p class="mean">Keep going…</p>' : top.map((t, k) => { const i = f(t.text); return `<button type="button" class="chip${k ? '' : ' first'}" data-say="${esc(i.kind === 'C' ? i.ex : i.text)}" data-l="${l}">${native(l, t.text)}<small>${esc(i.rom)}, ${Math.round(t.s * 100)}%</small></button>`; }).join('');
    }; fontsReady().then(draw);
  },
  rush(el) {
    const L = langs(), K = 'rush-' + L[0]; let pool = L.flatMap(l => ofKind(l, ['L', 'S']).filter(i => known(i.id))); if (pool.length < 8) pool = L.flatMap(l => letterOrder[l].slice(0, 8));
    let left = 60, n = 0, cur, timer, last; const missed = new Set();
    el.innerHTML = `<div class="board"><button type="button" class="btn" id="rg">Start</button></div>`;
    const end = () => { clearInterval(timer); const best = Math.max(n, S().best[K] || 0), rec = n > (S().best[K] || 0); S().best[K] = best; store.save(); el.innerHTML = `<div class="board"><p class="big">${plural(n, 'letter')}</p><p class="mean">${rec ? 'New best!' : `Best: ${best}`}</p><div class="chips">${[...missed].map(chip).join('')}</div><div class="row"><button type="button" class="btn" id="rg">Go again</button></div></div>`; $('#rg', el).onclick = go; };
    const ask = () => {
      do cur = pool[Math.random() * pool.length | 0]; while (cur === last && pool.length > 1); last = cur;
      const o = [cur]; for (const x of shuffle(pool.filter(x => x.lang === cur.lang))) if (o.length < 4 && !o.some(y => y.rom === x.rom)) o.push(x);
      $('.rq', el).innerHTML = `<div class="face giant">${native(cur.lang, cur.text)}</div><div class="opts">${shuffle(o).map((x, k) => `<button type="button" class="opt" data-r="${esc(x.rom)}"><kbd>${k + 1}</kbd><span>${esc(x.rom)}</span></button>`).join('')}</div>`;
    };
    const tick = () => { $('#rt', el).textContent = Math.max(0, left); $('#rs', el).textContent = n; };
    const go = () => {
      left = 60; n = 0; missed.clear(); clearInterval(timer); el.innerHTML = `<div class="board"><p class="clock"><span><b id="rt">60</b> seconds</span><span><b id="rs">0</b> read</span></p><div class="rq"></div></div>`; ask();
      timer = setInterval(() => { left--; tick(); if (left <= 0) end(); }, 1000);
      $('.rq', el).onclick = e => { const b = e.target.closest('.opt'); if (!b || b.disabled) return; if (b.dataset.r === cur.rom) { n++; fx.good(n % 9 || 9); tick(); ask(); } else { b.disabled = true; b.classList.add('bad'); fx.miss(); missed.add(cur); left -= 2; tick(); } };
    };
    const key = e => { const b = /^[1-4]$/.test(e.key) && $$('.rq .opt', el)[e.key - 1]; if (b && $('#session').hidden) b.click(); }; addEventListener('keydown', key);
    cleanup = () => { clearInterval(timer); removeEventListener('keydown', key); }; $('#rg', el).onclick = go;
  },
  twins(el) {
    const set = shuffle(TWINS).slice(0, 6), have = { te: lettersKnown('te'), sa: lettersKnown('sa') }; let pick = null, found = 0, slips = 0;
    const cell = (l, i) => { const t = set[i][l === 'te' ? 0 : 1]; return `<button type="button" class="tile" data-l2="${l}" data-i="${i}">${native(l, t)}${showRom({ lang: l, text: t }, have[l]) ? `<small>${esc(romanize(t))}</small>` : ''}</button>`; };
    el.innerHTML = `<div class="board"><div class="twin"><div>${shuffle([0, 1, 2, 3, 4, 5]).map(i => cell('te', i)).join('')}</div><div>${shuffle([0, 1, 2, 3, 4, 5]).map(i => cell('sa', i)).join('')}</div></div><div class="found" aria-live="polite"></div></div>`;
    $('.twin', el).onclick = e => {
      const b = e.target.closest('.tile'); if (!b || b.disabled) return; const l = b.dataset.l2, i = +b.dataset.i; if (canSay(l, set[i][l === 'te' ? 0 : 1])) say(l, set[i][l === 'te' ? 0 : 1]);
      if (!pick || pick.dataset.l2 === l) { pick?.classList.remove('on'); pick = b; b.classList.add('on'); return; }
      if (pick.dataset.i === b.dataset.i) { [pick, b].forEach(x => { x.disabled = true; x.classList.remove('on'); x.classList.add('good'); }); pick = null; found++; fx.good(found); const [a, c, en, why] = set[i]; $('.found', el).insertAdjacentHTML('afterbegin', `<p>${native('te', a)} ${native('sa', c)} <b>${esc(en)}</b>${why ? `. ${mixed(why)}` : ''}</p>`); if (found === 6) { $('.found', el).insertAdjacentHTML('afterbegin', `<div class="row"><b>${slips ? plural(slips, 'slip') : 'Perfect!'}</b><button type="button" class="btn" id="tg">Again</button></div>`); $('#tg', el).onclick = () => GAMES.twins(el); } }
      else { slips++; fx.miss(); pick.classList.remove('on'); b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 500); pick = null; }
    };
  },
};

// ---------- Library ----------
const ROWS = [['ka', 'kha', 'ga', 'gha', 'ṅa'], ['ca', 'cha', 'ja', 'jha', 'ña'], ['ṭa', 'ṭha', 'ḍa', 'ḍha', 'ṇa'], ['ta', 'tha', 'da', 'dha', 'na'], ['pa', 'pha', 'ba', 'bha', 'ma'], ['ya', 'ra', 'la', 'va', 'ḷa'], ['śa', 'ṣa', 'sa', 'ha']];
function libraryView() {
  const c = counts(langs()[0]), of = ([a, b]) => ` <small>${a}/${b}</small>`;
  view.innerHTML = `<section class="band top"><h1>Library</h1>${tabs('lib', [['letters', 'Letters' + of(c.letters)], ['words', 'Words' + of(c.words)], ['stories', 'Stories'], ['mine', 'Mine']], sub.lib)}<div id="lib"></div></section>`;
  $$('[data-lib]').forEach(b => { b.onclick = () => { sub.lib = b.dataset.lib; sub.reader = null; libraryView(); $(`[data-lib=${sub.lib}]`).focus({ preventScroll: true }); }; });
  LIB[sub.lib]($('#lib'), langs()[0]);
}
const LIB = {
  letters(el, l) {
    const cell = k => { const it = item(`${l}:L:${k}`); return it ? `<button type="button" class="cell${known(it.id) ? ' k' : ''}" data-k="${k}">${native(l, it.text)}<small>${esc(it.rom)}</small></button>` : '<span></span>'; };
    const left = ofKind(l, ['L', 'S', 'M', 'C']).filter(i => !known(i.id));
    el.innerHTML = `<div class="grid">${alphabet.VOWELS.filter(v => item(`${l}:L:${v[0]}`)).map(v => cell(v[0])).join('')}</div><div class="grid">${ROWS.flat().map(cell).join('')}</div>${left.length ? '<button type="button" class="btn quiet" id="allk">I can already read this script</button>' : ''}`;
    $$('.cell', el).forEach(b => { b.onclick = () => letterDialog(item(`${l}:L:${b.dataset.k}`)); });
    if (left.length) $('#allk', el).onclick = () => { left.forEach((i, k) => { store.grade(i.id, 4); store.card(i.id).due += (k % 10) * 864e5; }); store.save(); libraryView(); fx.cheer(); };
  },
  words(el, l) {
    const plain = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const draw = (f = '') => { const q = f.trim().toLowerCase(), list = ofKind(l, ['W']).filter(i => !q || i.en.toLowerCase().includes(q) || i.text.includes(q) || plain(i.rom).includes(plain(q))); $('#wl', el).innerHTML = list.map(i => `<li class="${known(i.id) ? 'k' : ''}"><div>${native(l, i.text)}<small>${esc(i.rom)}</small><span>${esc(i.en)}</span></div><span class="snd">${drawBtn(l, i.text)}${soundBtns(l, i.text)}</span></li>`).join('') || '<li>No match</li>'; };
    el.innerHTML = '<input id="wf" type="search" autocomplete="off" aria-label="Find a word" placeholder="Search"><ul class="lines2 wide" id="wl"></ul>'; draw(); $('#wf', el).oninput = e => draw(e.target.value);
  },
  stories(el, l) {
    const list = READERS[l], r = list.find(x => x.id === sub.reader); if (r) return reader(el, r);
    el.innerHTML = `<div class="stories">${list.map(x => `<button type="button" class="${S().read[x.id] ? 'done' : storyReady(x) ? 'ready' : ''}" data-r="${x.id}"><b>${native(l, x.title)}</b><span>${esc(x.en)}</span><small>${S().read[x.id] ? icon('check') : storyReady(x) ? 'New' : ''}</small></button>`).join('')}</div>`;
    $$('[data-r]', el).forEach(b => { b.onclick = () => { sub.reader = b.dataset.r; libraryView(); }; });
  },
  mine(el, l) {
    const mine = Object.values(store.own()).filter(i => i.lang === l).reverse();
    el.innerHTML = `<form id="mf"><label for="mt">Word<input id="mt" autocomplete="off" placeholder="${l === 'te' ? 'చిలుక' : 'शुकः'}"></label><label for="me">Meaning<input id="me" autocomplete="off" placeholder="parrot"></label><button class="btn">Add</button><p class="verdict" id="mv" aria-live="polite"></p></form><ul class="lines2 wide">${mine.map(i => `<li class="${known(i.id) ? 'k' : ''}"><div>${native(l, i.text)}<small>${esc(i.rom)}</small><span>${esc(i.en)}</span></div><button type="button" class="ib" data-del="${esc(i.id)}" aria-label="Remove ${esc(i.en)}">${icon('close')}</button></li>`).join('')}</ul>`;
    $('#mf').onsubmit = e => {
      e.preventDefault(); const t = $('#mt').value.trim(), en = $('#me').value.trim(), v = $('#mv');
      if (!t || !en) { v.textContent = 'Fill in both.'; return; }
      if (!(l === 'te' ? /[\u0C00-\u0C7F]/ : /[\u0900-\u097F]/).test(t)) { v.textContent = `Type the word in ${l === 'te' ? 'Telugu' : 'Devanagari'} script.`; return; }
      const it = customItem(l, t, en); S().own[it.id] = { lang: l, text: t, en }; store.save(); libraryView(); toast('Added to your next practice.');
    };
    $$('[data-del]', el).forEach(b => { b.onclick = () => { delete S().own[b.dataset.del]; delete S().cards[b.dataset.del]; store.save(); libraryView(); }; });
  },
};
function reader(el, r) {
  const l = r.id.slice(0, 2); let rom = false, en = false;
  el.innerHTML = `<button type="button" class="btn quiet backb" id="rb">${icon('back')}Stories</button><article class="read"><h2>${native(l, r.title)}</h2><p class="mean">${esc(r.en)}</p><div class="row"><button type="button" class="btn quiet" id="rr" aria-pressed="false">Aa</button><button type="button" class="btn quiet" id="re" aria-pressed="false">English</button><button type="button" class="btn quiet" id="ra">Listen</button></div><div class="lines">${r.lines.map(([t, e], k) => `<div class="ln" data-n="${k}"><p>${t.split(' ').map(w => `<button type="button" class="tap" data-w="${esc(w)}">${native(l, w)}</button>`).join(' ')}</p><p class="rom">${esc(romanize(t))}</p><p class="mean">${esc(e)}</p>${soundBtns(l, t)}</div>`).join('')}</div><div class="row end"><button type="button" class="btn" id="rd">Done</button></div></article>`;
  const A = $('.read', el); $('#rb').onclick = () => { sub.reader = null; libraryView(); };
  $('#rr').onclick = e => { rom = !rom; A.classList.toggle('rr', rom); e.currentTarget.setAttribute('aria-pressed', rom); }; $('#re').onclick = e => { en = !en; A.classList.toggle('re', en); e.currentTarget.setAttribute('aria-pressed', en); };
  $$('.tap', A).forEach(b => { b.onclick = () => { const g = lookup(l, b.dataset.w); b.dataset.g = g ? (g.form ? `from ${g.base}, “${g.en}”` : g.en) : romanize(bare(b.dataset.w)); b.classList.toggle('on'); }; });
  let live = false; $('#ra').onclick = async e => { if (live) { live = false; return; } live = true; const b = e.currentTarget; b.textContent = 'Stop'; for (const [k, [t]] of r.lines.entries()) { if (!live || !A.isConnected) break; $$('.ln', A).forEach((x, n) => x.classList.toggle('now', n === k)); await say(l, t); await new Promise(z => setTimeout(z, 500)); } live = false; $$('.ln', A).forEach(x => x.classList.remove('now')); b.textContent = 'Listen'; };
  cleanup = () => { live = false; };
  $('#rd').onclick = () => { S().read[r.id] = Date.now(); store.save(); sub.reader = null; libraryView(); fx.cheer(); };
}
function letterDialog(it) {
  const l = it.lang, twin = 'LS'.includes(it.kind) && item(it.id.replace(it.kind === 'L' ? ':L:' : ':S:', it.kind === 'L' ? ':S:' : ':L:')), ex = ofKind(l, ['W']).filter(w => w.text.includes(it.sign || it.text)).slice(0, 3);
  open(`<div class="dtop"><p class="rom">${esc(it.rom)}</p>${soundBtns(l, it.text, false, it.kind === 'C' ? example(it) : null)}${twin ? `<button type="button" class="chip" id="tw">${native(l, twin.text)}<small>${esc(twin.rom)}</small></button>` : ''}</div><p class="mean">${mixed(it.hint)}</p><div class="padbox"></div><div class="row end"><button type="button" class="ib" id="dc" aria-label="Clear">${icon('undo')}</button><button type="button" class="btn" id="dp">${icon('pen')}Show me</button></div>${ex.length ? `<div class="chips">${ex.map(chip).join('')}</div>` : ''}`);
  const p = pad($('.padbox', dlg), { lang: l, guide: it.text, dots: true }); $('#dc', dlg).onclick = () => p.clear(); $('#dp', dlg).onclick = () => p.play(); fontsReady().then(() => p.play());
  if (twin) $('#tw').onclick = () => letterDialog(twin);
}

// ---------- Shell ----------
function route() {
  cleanup?.(); cleanup = null;
  const l = S().set.active, root = document.documentElement;
  if (!l) { delete root.dataset.track; $('#tracks').innerHTML = ''; return welcome(); }
  root.dataset.track = l; $('meta[name=theme-color]').content = l === 'te' ? '#8c2a1f' : '#0b4f5c';
  const t = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home'; document.body.dataset.tab = t;
  $('#tracks').innerHTML = ALL.map(x => { const has = S().tracks[x]; return `<button type="button" data-t="${x}" aria-pressed="${x === l}" class="${has ? '' : 'new'}" aria-label="${has ? LANGS[x].name : `Add ${LANGS[x].name}`}">${native(x, x === 'te' ? 'అ' : 'अ')}<span>${LANGS[x].name}</span>${has ? '' : icon('plus')}</button>`; }).join('');
  $$('#tracks button').forEach(b => { b.onclick = () => { const x = b.dataset.t; if (!S().tracks[x]) return addTrack(x); if (x !== l) { S().set.active = x; sub.reader = null; store.save(); route(); } }; });
  $$('nav a').forEach(a => { if (a.hash === '#' + t) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  ({ home, play: playView, library: libraryView })[t]();
}
addEventListener('hashchange', () => { route(); scrollTo(0, 0); });
addEventListener('open-reader', e => { sub.lib = 'stories'; sub.reader = e.detail; if (location.hash === '#library') route(); else location.hash = 'library'; });
$('#gear').innerHTML = icon('gear'); $('#gear').onclick = settings;
$$('nav a').forEach(a => a.insertAdjacentHTML('afterbegin', icon({ home: 'home', play: 'play', library: 'book' }[a.hash.slice(1)])));
addEventListener('not-saved', () => toast('Progress can’t be saved here. Turn off Private Browsing.'));
await store.load(); store.onSync(() => { if ($('#session').hidden && !dlg.open) route(); }); route(); store.connectCloud();
if ('serviceWorker' in navigator && location.protocol === 'https:' && !globalThis.claude && !/claude/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
