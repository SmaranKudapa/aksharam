import { LANGS, UNITS, READERS, TWINS, courseOrder, ofKind, item, alphabet, customItem, lookup } from './course.js';
import { romanize, bare, aksharas } from './script.js';
import * as store from './store.js';
import { recall } from './fsrs.js';
import { plan, due, langs, reached, counts, known, lettersKnown, showRom } from './plan.js';
import { muggu, SIZE } from './muggu.js';
import { start } from './session.js';
import { say, canSay, voiceName, deviceVoice } from './voice.js';
import { pad, normalise, rank, fontsReady } from './ink.js';
import { $, $$, esc, native, mixed, icon, soundBtns, shuffle, plural, toast } from './ui.js';

const view = $('#view'), S = () => store.state;
const TABS = ['today', 'path', 'play', 'library'];
let sub = { lib: 'letters', lang: 'te', reader: null }, cleanup = null;

// ---------- Today ----------
function todayView() {
  const s = S(), p = plan(!!s.days[store.today()]?.done), n = store.daysDone(), m = muggu(n), done = s.days[store.today()]?.done, L = langs(), firstRun = !Object.keys(s.cards).length;
  const what = [p.reviews.length && plural(p.reviews.length, 'review'), ...L.map(l => p.each[l].length && `${p.each[l].length} new in ${LANGS[l].name}`)].filter(Boolean).join(', ');
  const seg = (name, label, opts, cur) => `<fieldset class="seg"><legend>${label}</legend>${opts.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${String(v) === String(cur) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`;
  view.innerHTML = `<section class="hero"><div class="in">
    <div class="say"><h1>${firstRun ? 'Read, write and speak Telugu and Sanskrit' : done ? 'Today’s dot is joined' : `Day ${n + 1}`}</h1>
      <p>${firstRun ? 'This drawing is a muggu, made with rice flour at the doorstep each morning. Every day you practice joins one more dot.' : done ? 'Come back tomorrow for the next one, or keep going now.' : m.done ? `${plural(SIZE - m.done, 'dot')} left in this muggu. A missed day never undoes it.` : 'A new muggu begins.'}</p>
      <div class="go"><button type="button" class="btn sun" id="start">${done ? 'Practice more' : firstRun ? 'Start day 1' : 'Start practice'}</button><span>${what ? `${what}<br>about ${plural(p.mins, 'minute')}` : 'Nothing is due right now'}</span></div>
      <div class="set">${seg('lang', 'Learn', [['both', 'Both'], ['te', 'Telugu'], ['sa', 'Sanskrit']], s.set.lang)}${seg('mins', 'Minutes a day', [[5, 5], [10, 10], [20, 20], [30, 30]], s.set.mins)}</div></div>
    <div class="art">${m.svg}</div></div></section>
  <section class="band"><h2>Coming up today</h2><div class="next">${L.map(l => `<div class="${l}"><h3>${LANGS[l].name}</h3><div class="chips">${p.each[l].map(chip).join('') || '<p class="mean">Reviews only. Finish those and new material returns.</p>'}</div></div>`).join('')}</div></section>
  <section class="band alt"><h2>Where you are</h2><div class="next">${L.map(progress).join('')}</div>${forecast()}</section>
  <section class="band"><h2>Why it is built this way</h2><div class="why">${WHY.map(([h, t, u, src]) => `<div><h3>${h}</h3><p>${t}</p><a href="${u}" target="_blank" rel="noopener">${src}</a></div>`).join('')}</div></section>
  <section class="band alt" id="settings"><h2>Settings</h2>${settings()}</section>`;
  $('#start').onclick = () => start($('#session'), route, done);
  $$('.hero input').forEach(r => { r.onchange = () => { s.set[r.name] = r.name === 'mins' ? +r.value : r.value; store.save(); const id = r.value, nm = r.name; todayView(); $(`.hero input[name=${nm}][value="${id}"]`).focus({ preventScroll: true }); }; });
  bindSettings();
}
const chip = i => i.kind === 'G' ? `<span class="chip rule">${esc(i.text)}<small>grammar</small></span>` : `<button type="button" class="chip" data-say="${esc(i.kind === 'C' ? i.ex : i.text)}" data-l="${i.lang}">${native(i.lang, i.text)}<small>${esc(i.rom)}${i.kind === 'W' || i.kind === 'X' ? `, ${esc(i.en)}` : ''}</small></button>`;

const WHY = [
  ['You write the letters by hand', 'In a study of adults learning Arabic letters, the group that wrote by hand learned fastest and scored highest on naming and spelling.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8641140', 'Wiley and Rapp, 2021'],
  ['Reviews arrive just before you forget', 'An open algorithm, FSRS-6, tracks each item’s memory strength and asks again when recall is predicted to reach 90%.', 'https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm', 'How FSRS works, Anki manual'],
  ['One sound, two scripts', 'Indic scripts have hundreds of letter blocks, built from a small set of parts. You learn the parts, and both scripts share the same sound order.', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4130305/', 'Nag, 2014'],
  ['You repeat out loud, right after the voice', 'A 2024 review of shadowing found support for better fluency and rhythm. Evidence for single sounds was inconclusive, so the letters get their own drills.', 'https://ora.ox.ac.uk/objects/uuid:3104cae1-3a6b-400a-b173-de44384238d2', 'Whitworth, 2024'],
];

function progress(l) {
  const c = counts(l), bar = (n, [a, b]) => `<div class="bar"><span>${n}</span><i><b style="width:${100 * a / b}%"></b></i><span>${a} of ${b}</span></div>`;
  return `<div class="${l}"><h3>${LANGS[l].name}</h3>${bar('Letters', c.letters)}${bar('Words', c.words)}${bar('Sentences', c.sentences)}<p class="mean">${c.seen ? `${c.solid} of the ${c.seen} items you have met should last three weeks or more without review.` : 'Nothing learned yet. Day 1 adds your first letters and words.'}</p></div>`;
}
function forecast() {
  const L = langs(), cards = Object.entries(S().cards).filter(([id]) => L.includes(id.slice(0, 2))); if (!cards.length) return '';
  const now = Date.now(), days = [...Array(7)].map((_, k) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + k); const e = new Date(d); e.setDate(e.getDate() + 1); return { name: k ? d.toLocaleDateString('en', { weekday: 'short' }) : 'Today', n: cards.filter(([, c]) => c.due < e && (k === 0 || c.due >= d)).length }; });
  const max = Math.max(...days.map(d => d.n), 1), avg = cards.reduce((a, [, c]) => a + recall((now - c.last) / 864e5, c.s), 0) / cards.length;
  return `<div class="fore"><h3>Reviews in the next seven days</h3><div class="cols">${days.map(d => `<div><b>${d.n}</b><i style="height:${Math.round(64 * d.n / max) + 2}px"></i><span>${d.name}</span></div>`).join('')}</div><p class="mean">If you were tested on everything right now, you would be expected to remember about ${Math.round(avg * 100)}%.</p></div>`;
}

function settings() {
  const s = S().set, v = voiceName();
  return `<div class="sets"><label for="rom">Romanization<select id="rom"><option value="auto">Hide it once I know the letters</option><option value="always">Always show</option><option value="never">Never show in questions</option></select></label>
  <label for="voice">Voice<select id="voice"><option value="auto">${v ? 'My device’s Telugu voice' : 'Best available'}</option><option value="bundled">Bundled computer voice</option></select></label></div>
  <p class="mean">${v ? `Your device has a Telugu voice (${esc(v)}). It reads Sanskrit too.` : 'This browser has no Telugu voice, so you hear a robotic bundled one. Sounds are right but the tone is flat. For a natural voice, add Telugu in your device’s speech settings, or open this page in Microsoft Edge.'}</p>
  <div class="row"><button type="button" class="btn quiet" id="copy">Copy a backup</button><button type="button" class="btn quiet" id="paste">Restore a backup</button><button type="button" class="btn quiet" id="wipe">Erase progress</button></div>
  <div id="setx"></div>`;
}
function bindSettings() {
  const s = S().set; $('#rom').value = s.rom; $('#voice').value = s.voice;
  $('#rom').onchange = e => { s.rom = e.target.value; store.save(); }; $('#voice').onchange = e => { s.voice = e.target.value; store.save(); say('te', 'నమస్కారం'); };
  const x = $('#setx');
  $('#copy').onclick = async () => { const t = store.exportText(); try { await navigator.clipboard.writeText(t); toast('Backup copied. Paste it into a note to keep it.'); } catch { x.innerHTML = '<label for="bk">Select all of this and copy it<textarea id="bk" readonly></textarea></label>'; $('#bk').value = t; $('#bk').select(); } };
  $('#paste').onclick = () => { x.innerHTML = '<label for="bk">Paste your backup here<textarea id="bk"></textarea></label><button type="button" class="btn" id="bkgo">Restore</button><p class="verdict" id="bkv"></p>'; $('#bk').focus(); $('#bkgo').onclick = () => { try { store.importText($('#bk').value); todayView(); toast('Backup restored and merged with this device.'); } catch { $('#bkv').textContent = 'That is not a complete backup. Copy the whole text and try again.'; } }; };
  $('#wipe').onclick = () => { x.innerHTML = `<p>This erases ${plural(Object.keys(S().cards).length, 'learned item')} and ${plural(store.daysDone(), 'practice day')}. Copy a backup first if you may want them back.</p><div class="row"><button type="button" class="btn quiet" id="no">Keep my progress</button><button type="button" class="btn danger" id="yes">Erase everything</button></div>`; $('#no').onclick = () => { x.innerHTML = ''; }; $('#yes').onclick = () => { store.reset(); todayView(); toast('Progress erased.'); }; };
}

// ---------- Path ----------
const tabs = (name, opts, cur) => `<div class="tabs" role="tablist">${opts.map(([v, t]) => `<button type="button" role="tab" aria-selected="${v === cur}" data-${name}="${v}">${t}</button>`).join('')}</div>`;
function pathView() {
  const L = langs(); if (!L.includes(sub.lang)) sub.lang = L[0]; const l = sub.lang, at = reached(l);
  const perDay = Math.max(1, S().set.mins * .58 / L.length), left = courseOrder[l].filter(i => !known(i.id)).length;
  view.innerHTML = `<section class="band top"><h1>${LANGS[l].name} path</h1>${L.length > 1 ? tabs('lang', L.map(x => [x, LANGS[x].name]), l) : ''}<p class="mean">Twenty units, from your first letter to joined-up sentences. ${left ? `At ${S().set.mins} minutes a day, expect to have met it all in about ${plural(Math.ceil(left / perDay / 7), 'week')}.` : 'You have met everything here.'}</p>
  <ol class="path ${l}">${UNITS[l].map((U, i) => {
    const u = i + 1, its = courseOrder[l].filter(x => x.unit === u), n = its.filter(x => known(x.id)).length, ls = its.filter(x => 'LSMC'.includes(x.kind));
    return `<li class="${n === its.length ? 'full' : u === at ? 'now' : ''}"><details${u === at ? ' open' : ''}><summary><span class="dot"></span><b>${esc(U.title)}</b><span class="of">${n} of ${its.length}</span></summary><div class="unit">
      ${ls.length ? `<p class="glyphs">${ls.map(x => native(l, x.text, known(x.id) ? 'k' : '')).join(' ')}</p>` : ''}<p><b>${esc(U.grammar.t)}.</b> ${mixed(U.grammar.b)}</p>
      <ul>${U.sentences.map(([t, e]) => `<li>${native(l, t)}<small>${esc(romanize(t))}</small><span>${esc(e)}</span>${soundBtns(l, t)}</li>`).join('')}</ul></div></details></li>`;
  }).join('')}</ol></section>
  <section class="band alt"><h2>After unit 20</h2><p class="lead">You will be able to sound out ${l === 'te' ? 'any Telugu text, hold a simple conversation at home or in a shop' : 'any Devanagari text, speak simple Sanskrit'}, and use about 200 core words. That is a solid beginner level, not fluency. Fluency takes thousands of words and real people. ${l === 'te' ? 'Talk to family in Telugu for ten minutes a day, and add each word you had to ask for to My words.' : 'Join a spoken Sanskrit group such as Samskrita Bharati, read simple stories, and add each new word to My words.'} It will enter the same review schedule.</p><a class="btn quiet" href="#library" id="tomine">Add my own words</a></section>`;
  $$('[data-lang]').forEach(b => { b.onclick = () => { sub.lang = b.dataset.lang; pathView(); }; });
  $('#tomine').onclick = () => { sub.lib = 'mine'; };
}

// ---------- Play ----------
function playView() {
  const b = S().best;
  view.innerHTML = `<section class="band top"><h1>Play</h1><p class="mean">Short games for speed. They never change your review schedule.</p><div class="games">
    <button type="button" class="game slate" data-g="slate"><b>Slate</b><span>Write any letter. The slate reads it back.</span><span class="demo">${native('te', 'అ')}${native('sa', 'अ')}</span></button>
    <button type="button" class="game rush" data-g="rush"><b>Sixty seconds</b><span>Read letters as fast as you can.</span><span class="demo">${b.rush ? `Best: ${b.rush}` : 'No best score yet'}</span></button>
    <button type="button" class="game twins" data-g="twins"><b>Twins</b><span>Match Telugu words to their Sanskrit sisters.</span><span class="demo">${native('te', 'నది')}${native('sa', 'नदी')}</span></button></div><div id="game"></div></section>`;
  $$('.game').forEach(g => { g.onclick = () => {
    cleanup?.(); cleanup = null;
    view.innerHTML = `<section class="band top"><button type="button" class="btn quiet" id="allg">${icon('back')}All games</button><div id="game"></div></section>`;
    $('#allg').onclick = route; GAMES[g.dataset.g]($('#game')); scrollTo(0, 0);
  }; });
}
const GAMES = {
  slate(el) {
    let l = langs()[0], p; const list = () => [...ofKind(l, ['L']), ...ofKind(l, ['C'])];
    const draw = () => {
      el.innerHTML = `<div class="board slateb">${tabs('sl', [['te', 'Telugu'], ['sa', 'Sanskrit']], l)}<div class="padbox"></div><div class="reads" aria-live="polite"><p class="mean">Write one letter. I will tell you what I see.</p></div><div class="row"><button type="button" class="btn quiet" id="su">Undo</button><button type="button" class="btn quiet" id="sc">Clear</button></div></div>`;
      p = pad($('.padbox', el), { lang: l, onInk: read }); $$('[data-sl]', el).forEach(b => { b.onclick = () => { l = b.dataset.sl; draw(); }; });
      $('#sc', el).onclick = () => { p.clear(); read([]); }; $('#su', el).onclick = () => p.undo();
    };
    const read = st => {
      const ink = normalise(st), box = $('.reads', el); if (!ink) { box.innerHTML = '<p class="mean">Write one letter. I will tell you what I see.</p>'; return; }
      const top = rank(ink, list().map(i => i.text), l).slice(0, 3), f = t => list().find(i => i.text === t);
      box.innerHTML = top[0].s < .55 ? '<p class="mean">Keep going. I cannot tell yet.</p>' : top.map((t, k) => { const i = f(t.text); return `<button type="button" class="chip${k ? '' : ' first'}" data-say="${esc(i.kind === 'C' ? i.ex : i.text)}" data-l="${l}">${native(l, t.text)}<small>${esc(i.rom)}, ${Math.round(t.s * 100)}%</small></button>`; }).join('');
    }; fontsReady().then(draw);
  },
  rush(el) {
    const L = langs(); let pool = L.flatMap(l => ofKind(l, ['L', 'S']).filter(i => known(i.id))); if (pool.length < 8) pool = L.flatMap(l => ofKind(l, ['L', 'S']).slice(0, 10));
    let left = 60, n = 0, cur, timer, last; const missed = new Set();
    el.innerHTML = `<div class="board"><p class="mean">${pool.length} letters you are learning. Pick the right sound. A miss costs two seconds.</p><button type="button" class="btn" id="rg">Start the clock</button></div>`;
    const end = () => { clearInterval(timer); const best = Math.max(n, S().best.rush || 0), rec = n > (S().best.rush || 0); S().best.rush = best; store.save(); el.innerHTML = `<div class="board"><p class="big">${plural(n, 'letter')} in a minute</p><p class="mean">${rec ? 'Your new best.' : `Your best is ${best}.`}${missed.size ? ' These slowed you down:' : ''}</p><div class="chips">${[...missed].map(chip).join('')}</div><div class="row"><button type="button" class="btn" id="rg">Go again</button></div></div>`; $('#rg', el).onclick = go; };
    const ask = () => {
      do cur = pool[Math.random() * pool.length | 0]; while (cur === last && pool.length > 1); last = cur;
      const o = [cur]; for (const x of shuffle(pool.filter(x => x.lang === cur.lang))) if (o.length < 4 && !o.some(y => y.rom === x.rom)) o.push(x);
      $('.rq', el).innerHTML = `<div class="face giant">${native(cur.lang, cur.text)}</div><div class="opts">${shuffle(o).map((x, k) => `<button type="button" class="opt" data-r="${esc(x.rom)}"><kbd>${k + 1}</kbd><span>${esc(x.rom)}</span></button>`).join('')}</div>`;
    };
    const tick = () => { $('#rt', el).textContent = Math.max(0, left); $('#rs', el).textContent = n; };
    const go = () => {
      left = 60; n = 0; missed.clear(); clearInterval(timer); el.innerHTML = `<div class="board"><p class="clock"><span><b id="rt">60</b> seconds left</span><span><b id="rs">0</b> read</span></p><div class="rq"></div></div>`; ask();
      timer = setInterval(() => { left--; tick(); if (left <= 0) end(); }, 1000);
      $('.rq', el).onclick = e => { const b = e.target.closest('.opt'); if (!b || b.disabled) return; if (b.dataset.r === cur.rom) { n++; tick(); ask(); } else { b.disabled = true; b.classList.add('bad'); missed.add(cur); left -= 2; tick(); } };
    };
    const key = e => { const b = /^[1-4]$/.test(e.key) && $$('.rq .opt', el)[e.key - 1]; if (b && $('#session').hidden) b.click(); }; addEventListener('keydown', key);
    cleanup = () => { clearInterval(timer); removeEventListener('keydown', key); }; $('#rg', el).onclick = go;
  },
  twins(el) {
    const set = shuffle(TWINS).slice(0, 6), have = { te: lettersKnown('te'), sa: lettersKnown('sa') }; let pick = null, found = 0, slips = 0;
    const cell = (l, i) => { const t = set[i][l === 'te' ? 0 : 1]; return `<button type="button" class="tile" data-l2="${l}" data-i="${i}">${native(l, t)}${showRom({ lang: l, text: t }, have[l]) ? `<small>${esc(romanize(t))}</small>` : ''}</button>`; };
    el.innerHTML = `<div class="board"><p class="mean">Telugu borrowed thousands of Sanskrit words. Tap a Telugu word, then its sister.</p><div class="twin"><div>${shuffle([0, 1, 2, 3, 4, 5]).map(i => cell('te', i)).join('')}</div><div>${shuffle([0, 1, 2, 3, 4, 5]).map(i => cell('sa', i)).join('')}</div></div><div class="found" aria-live="polite"></div></div>`;
    $('.twin', el).onclick = e => {
      const b = e.target.closest('.tile'); if (!b || b.disabled) return; const l = b.dataset.l2, i = +b.dataset.i; if (canSay(l, set[i][l === 'te' ? 0 : 1])) say(l, set[i][l === 'te' ? 0 : 1]);
      if (!pick || pick.dataset.l2 === l) { pick?.classList.remove('on'); pick = b; b.classList.add('on'); return; }
      if (pick.dataset.i === b.dataset.i) { [pick, b].forEach(x => { x.disabled = true; x.classList.remove('on'); x.classList.add('good'); }); pick = null; found++; const [a, c, en, why] = set[i]; $('.found', el).insertAdjacentHTML('afterbegin', `<p>${native('te', a)} ${native('sa', c)} <b>${esc(en)}</b>${why ? `. ${mixed(why)}` : ''}</p>`); if (found === 6) { $('.found', el).insertAdjacentHTML('afterbegin', `<div class="row"><b>All six${slips ? `, with ${plural(slips, 'slip')}` : ', no slips'}.</b><button type="button" class="btn" id="tg">Six more</button></div>`); $('#tg', el).onclick = () => GAMES.twins(el); } }
      else { slips++; pick.classList.remove('on'); b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 500); pick = null; }
    };
  },
};

// ---------- Library ----------
function libraryView() {
  const L = langs(), opts = [['letters', 'Letters'], ['words', 'Words'], ['stories', 'Stories'], ['mine', 'My words']]; if (!L.includes(sub.lang)) sub.lang = L[0];
  view.innerHTML = `<section class="band top"><h1>Library</h1>${tabs('lib', opts, sub.lib)}<div id="lib"></div></section>`;
  $$('[data-lib]').forEach(b => { b.onclick = () => { sub.lib = b.dataset.lib; sub.reader = null; libraryView(); $(`[data-lib=${sub.lib}]`).focus({ preventScroll: true }); }; });
  LIB[sub.lib]($('#lib'));
}
const langTabs = f => { const L = langs(); setTimeout(() => $$('[data-ll]').forEach(b => { b.onclick = () => { sub.lang = b.dataset.ll; sub.reader = null; f(); }; })); return L.length > 1 ? tabs('ll', L.map(x => [x, LANGS[x].name]), sub.lang) : ''; };
const ROWS = [['Throat', ['ka', 'kha', 'ga', 'gha', 'ṅa']], ['Palate', ['ca', 'cha', 'ja', 'jha', 'ña']], ['Roof, tongue curled', ['ṭa', 'ṭha', 'ḍa', 'ḍha', 'ṇa']], ['Teeth', ['ta', 'tha', 'da', 'dha', 'na']], ['Lips', ['pa', 'pha', 'ba', 'bha', 'ma']], ['Glides', ['ya', 'ra', 'la', 'va', 'ḷa']], ['Breath', ['śa', 'ṣa', 'sa', 'ha']]];
const LIB = {
  letters(el) {
    const L = langs(), cell = (k, t, d) => `<button type="button" class="cell" data-k="${k}">${L.includes('te') && t ? native('te', t, known('te:L:' + k) ? 'k' : '') : ''}${L.includes('sa') && d ? native('sa', d, known('sa:L:' + k) ? 'k' : '') : ''}<small>${k}</small></button>`;
    const C = Object.fromEntries(alphabet.CONSONANTS.map(c => [c[0], c]));
    el.innerHTML = `<p class="mean">Both scripts share one chart, ordered by where in the mouth the sound is made. Across a row: plain, puffed, voiced, voiced and breathy, nasal. Letters you have met are filled in. Tap one to hear and trace it.</p>
      <h3>Vowels</h3><div class="grid vow">${alphabet.VOWELS.filter(v => L.includes('te') || v[3]).map(v => cell(v[0], v[1], v[3])).join('')}</div>
      <h3>Consonants</h3>${ROWS.map(([n, ks]) => `<div class="mrow"><span>${n}</span><div class="grid">${ks.filter(k => C[k] && (L.includes('te') || C[k][2])).map(k => cell(k, C[k][1], C[k][2])).join('')}</div></div>`).join('')}
      <div class="row">${L.map(l => `<button type="button" class="btn quiet" data-all="${l}">I can already read ${LANGS[l].name} script</button>`).join('')}</div>`;
    $$('.cell', el).forEach(b => { b.onclick = () => letterDialog(b.dataset.k); });
    $$('[data-all]', el).forEach(b => { b.onclick = () => { const x = ofKind(b.dataset.all, ['L', 'S', 'M', 'C']).filter(i => !known(i.id)); x.forEach((i, k) => { store.grade(i.id, 4); const c = store.card(i.id); c.due += (k % 10) * 864e5; }); store.save(); libraryView(); toast(`${plural(x.length, 'letter')} marked as known. A few will be checked in the coming days.`); }; });
  },
  words(el) {
    const draw = (f = '') => { const l = sub.lang, q = f.trim().toLowerCase(), plain = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); const list = ofKind(l, ['W']).filter(i => !q || i.en.toLowerCase().includes(q) || i.text.includes(q) || plain(i.rom).includes(plain(q))); $('#wl', el).innerHTML = list.map(i => `<li class="${known(i.id) ? 'k' : ''}">${native(l, i.text)}<small>${esc(i.rom)}</small><span>${esc(i.en)}</span>${soundBtns(l, i.text)}</li>`).join('') || '<li><span>No word matches. Try English or romanized letters without marks.</span></li>'; };
    el.innerHTML = `${langTabs(libraryView)}<label class="find" for="wf">Find a word<input id="wf" type="search" autocomplete="off" placeholder="water, nillu, jalam"></label><ul class="wlist" id="wl"></ul>`; draw(); $('#wf', el).oninput = e => draw(e.target.value);
  },
  stories(el) {
    const l = sub.lang, at = reached(l), list = READERS[l], r = list.find(x => x.id === sub.reader);
    if (r) return reader(el, r);
    el.innerHTML = `${langTabs(libraryView)}<p class="mean">Short readings built from words you have met. You can open any of them early.</p><ul class="stories">${list.map(x => `<li><button type="button" data-r="${x.id}"><b>${native(l, x.title)}</b><span>${esc(x.en)}</span><small>${S().read[x.id] ? 'Read' : x.unit < at ? 'Ready for you' : `Fits after unit ${x.unit}`}</small></button></li>`).join('')}</ul>`;
    $$('[data-r]', el).forEach(b => { b.onclick = () => { sub.reader = b.dataset.r; libraryView(); }; });
  },
  mine(el) {
    const mine = Object.values(store.own()).filter(i => langs().includes(i.lang)).reverse();
    el.innerHTML = `<p class="mean">Heard a word at home, in a film or in class? Add it in its own script. It comes up as a new item in your next practice and is reviewed like the rest.</p><form id="mf"><fieldset class="seg"><legend>Language</legend>${['te', 'sa'].map(l => `<label><input type="radio" name="ml" value="${l}"${l === sub.lang ? ' checked' : ''}><span>${LANGS[l].name}</span></label>`).join('')}</fieldset><label for="mt">Word or phrase<input id="mt" autocomplete="off" placeholder="చిలుక"></label><label for="me">Meaning in English<input id="me" autocomplete="off" placeholder="parrot"></label><button class="btn">Add word</button><p class="verdict" id="mv" aria-live="polite"></p></form><ul class="wlist">${mine.map(i => `<li class="${known(i.id) ? 'k' : ''}">${native(i.lang, i.text)}<small>${esc(i.rom)}</small><span>${esc(i.en)}</span><button type="button" class="ib" data-del="${esc(i.id)}" aria-label="Remove ${esc(i.en)}">${icon('close')}</button></li>`).join('')}</ul>`;
    $('#mf').onsubmit = e => {
      e.preventDefault(); const l = $('[name=ml]:checked').value, t = $('#mt').value.trim(), en = $('#me').value.trim(), v = $('#mv');
      if (!t || !en) { v.textContent = 'Fill in both the word and its meaning.'; return; }
      if (!(l === 'te' ? /[\u0C00-\u0C7F]/ : /[\u0900-\u097F]/).test(t)) { v.textContent = `Type the word in ${l === 'te' ? 'Telugu' : 'Devanagari'} script. Your phone’s keyboard settings let you add ${l === 'te' ? 'Telugu' : 'Sanskrit or Hindi'}.`; return; }
      const it = customItem(l, t, en); S().own[it.id] = { lang: l, text: t, en }; store.save(); sub.lang = l; libraryView(); toast(`Added “${en}”.`);
    };
    $$('[data-del]', el).forEach(b => { b.onclick = () => { delete S().own[b.dataset.del]; delete S().cards[b.dataset.del]; store.save(); libraryView(); }; });
  },
};
function reader(el, r) {
  const l = r.id.slice(0, 2); let rom = false, en = false;
  el.innerHTML = `<button type="button" class="btn quiet backb" id="rb">${icon('back')}All stories</button><article class="read"><h2>${native(l, r.title)}</h2><p class="mean">${esc(r.en)}. Tap a word for its meaning.</p><div class="row"><button type="button" class="btn quiet" id="rr" aria-pressed="false">Romanization</button><button type="button" class="btn quiet" id="re" aria-pressed="false">English</button><button type="button" class="btn quiet" id="ra">Read it to me</button></div><div class="lines">${r.lines.map(([t, e], k) => `<div class="ln" data-n="${k}"><p>${t.split(' ').map(w => `<button type="button" class="tap" data-w="${esc(w)}">${native(l, w)}</button>`).join(' ')}</p><p class="rom">${esc(romanize(t))}</p><p class="mean">${esc(e)}</p>${soundBtns(l, t)}</div>`).join('')}</div><div class="row end"><button type="button" class="btn" id="rd">I read it aloud</button></div></article>`;
  const A = $('.read', el); $('#rb').onclick = () => { sub.reader = null; libraryView(); };
  $('#rr').onclick = e => { rom = !rom; A.classList.toggle('rr', rom); e.currentTarget.setAttribute('aria-pressed', rom); }; $('#re').onclick = e => { en = !en; A.classList.toggle('re', en); e.currentTarget.setAttribute('aria-pressed', en); };
  $$('.tap', A).forEach(b => { b.onclick = () => { const g = lookup(l, b.dataset.w); b.dataset.g = g ? (g.form ? `from ${g.base}, “${g.en}”` : g.en) : romanize(bare(b.dataset.w)); b.classList.toggle('on'); }; });
  let live = false; $('#ra').onclick = async e => { if (live) { live = false; return; } live = true; const b = e.currentTarget; b.textContent = 'Stop'; for (const [k, [t]] of r.lines.entries()) { if (!live || !A.isConnected) break; $$('.ln', A).forEach((x, n) => x.classList.toggle('now', n === k)); await say(l, t); await new Promise(z => setTimeout(z, 500)); } live = false; $$('.ln', A).forEach(x => x.classList.remove('now')); b.textContent = 'Read it to me'; };
  cleanup = () => { live = false; };
  $('#rd').onclick = () => { S().read[r.id] = Date.now(); store.save(); sub.reader = null; libraryView(); toast(`“${r.en}” read.`); };
}
function letterDialog(k) {
  const d = $('#dlg'), L = langs().filter(l => item(`${l}:L:${k}`)); let l = L[0];
  const draw = () => {
    const it = item(`${l}:L:${k}`), sg = item(`${l}:S:${k}`), ex = ofKind(l, ['W']).filter(w => w.text.includes(sg ? sg.sign : it.text)).slice(0, 3);
    d.innerHTML = `<div class="dh">${L.length > 1 ? tabs('dl', L.map(x => [x, LANGS[x].name]), l) : `<b>${LANGS[l].name}</b>`}<button type="button" class="ib" id="dx" aria-label="Close">${icon('close')}</button></div><div class="dtop"><span class="face giant">${native(l, it.text)}</span><div><p class="rom">${esc(it.rom)}</p>${soundBtns(l, it.text)}</div></div><p>${mixed(it.hint)}.${sg ? ` After a consonant it is written ${native(l, sg.text)}.` : ''}</p><div class="padbox"></div><div class="row"><button type="button" class="btn quiet" id="dc">Clear</button></div>${ex.length ? `<p class="mean">Found in ${ex.map(w => `${native(l, w.text)} (${esc(w.en)})`).join(', ')}.</p>` : ''}`;
    const p = pad($('.padbox', d), { lang: l, guide: it.text }); $('#dc', d).onclick = () => p.clear(); $('#dx', d).onclick = () => d.close(); $$('[data-dl]', d).forEach(b => { b.onclick = () => { l = b.dataset.dl; draw(); }; });
  }; if (!d.open) d.showModal(); draw();
}
$('#dlg').addEventListener('close', e => { e.currentTarget.replaceChildren(); });
$('#dlg').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); });

// ---------- Shell ----------
function route() {
  cleanup?.(); cleanup = null;
  const t = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'today';
  $$('nav a').forEach(a => { if (a.hash === '#' + t) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.body.dataset.tab = t; ({ today: todayView, path: pathView, play: playView, library: libraryView })[t]();
}
addEventListener('hashchange', () => { route(); scrollTo(0, 0); });
addEventListener('open-reader', e => { sub.lib = 'stories'; sub.lang = e.detail.slice(0, 2); sub.reader = e.detail; if (location.hash === '#library') route(); else location.hash = 'library'; });
store.load(); store.onSync(() => { if ($('#session').hidden) route(); });
$$('nav a').forEach(a => a.insertAdjacentHTML('afterbegin', icon({ today: 'today', path: 'path', play: 'play', library: 'book' }[a.hash.slice(1)])));
route(); store.connectCloud();
globalThis.speechSynthesis?.addEventListener?.('voiceschanged', () => { const s = $('#settings'); if (s && $('#session').hidden && !s.contains(document.activeElement)) { s.innerHTML = '<h2>Settings</h2>' + settings(); bindSettings(); } });
if ('serviceWorker' in navigator && location.protocol === 'https:' && !globalThis.claude && !/claude/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
