// Speaking and listening. Order of preference:
//   1. a real person: Lingua Libre recordings on Wikimedia Commons, listed in audio/people.json
//   2. the device's own Telugu voice (reads Sanskrit too, converted to Telugu script so every vowel sounds)
//   3. the bundled computer voice
import { toTelugu, romanize, bare } from './script.js';
import { state } from './store.js';

let index = {}, people = { te: {} }, voices = [], ctx = null, playing = null;
const buffers = new Map();
fetch('audio/index.json').then(r => r.json()).then(j => { index = j; }).catch(() => {});
const listed = fetch('audio/people.json').then(r => r.json()).then(j => { people = j; }).catch(() => {});
const synth = globalThis.speechSynthesis;

// Telugu and Sanskrit share these sounds, so a Telugu speaker's క also serves for क.
const spoken = (lang, t) => bare(lang === 'sa' ? toTelugu(t) : t);
const person = (lang, t) => people.te[spoken(lang, t)];
function personUrl(lang, t) {
  const [who, h, alt] = person(lang, t), n = encodeURIComponent(`LL-Q8097_(tel)-${people.speakers[who].replace(/ /g, '_')}-${alt || spoken(lang, t)}.wav`);
  return `https://upload.wikimedia.org/wikipedia/commons/transcoded/${h[0]}/${h}/${n}/${n}.mp3`;
}
export const byPerson = (lang, t) => !!person(lang, t);
const byWords = (lang, t) => { const w = bare(t).split(/\s+/); return lang === 'te' && w.length > 1 && w.every(x => people.te[x]) ? w : null; };

// Recordings come from many rooms: trim the silence and even out the volume.
async function personClip(lang, t) {
  const url = personUrl(lang, t), a = audio();
  if (!buffers.has(url)) buffers.set(url, fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => a.decodeAudioData(b)).then(buf => {
    const d = buf.getChannelData(0); let peak = 0; for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
    let s = 0, e = d.length - 1; const min = peak * .03; while (s < e && Math.abs(d[s]) < min) s++; while (e > s && Math.abs(d[e]) < min) e--;
    const pad = buf.sampleRate * .06; s = Math.max(0, s - pad); e = Math.min(d.length, e + pad);
    return { buf, at: s / buf.sampleRate, len: (e - s) / buf.sampleRate, gain: Math.min(6, .85 / (peak || 1)) };
  }).catch(e => { buffers.delete(url); throw e; }));
  return buffers.get(url);
}
function play({ buf, at, len, gain }, rate) {
  const a = audio(), src = a.createBufferSource(), g = a.createGain(); src.buffer = buf; src.playbackRate.value = rate; g.gain.value = gain; src.connect(g).connect(a.destination); playing = src; src.start(0, at, len);
  return new Promise(r => { src.onended = r; });
}
// Fetch ahead, so a letter plays the moment it is tapped (and offline later).
const warmed = new Set();
export async function warm(list) { await listed; for (const [lang, t] of list) if (byPerson(lang, t) && !warmed.has(personUrl(lang, t))) try { await fetch(personUrl(lang, t)); warmed.add(personUrl(lang, t)); } catch { return; } }
const refresh = () => { voices = synth?.getVoices() || []; };
if (synth) { refresh(); synth.addEventListener?.('voiceschanged', refresh); }

const find = p => voices.filter(v => v.lang.toLowerCase().replace('_', '-').startsWith(p)).sort((a, b) => /natural|premium|enhanced/i.test(b.name) - /natural|premium|enhanced/i.test(a.name))[0];
export const deviceVoice = lang => (lang === 'sa' && find('sa')) || find('te');
export const voiceName = () => { const v = deviceVoice('te'); return v ? v.name : ''; };

const audio = () => { ctx ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); return ctx; };
export function stop() { turn++; synth?.cancel(); try { playing?.stop(); } catch { /* already ended */ } playing = null; }

async function clip([file, start, dur], rate) {
  const a = audio();
  if (!buffers.has(file)) buffers.set(file, fetch('audio/' + file).then(r => r.arrayBuffer()).then(b => a.decodeAudioData(b)).catch(e => { buffers.delete(file); throw e; }));
  const src = a.createBufferSource(); src.buffer = await buffers.get(file); src.playbackRate.value = rate; src.connect(a.destination);
  playing = src; src.start(0, start, dur);
  return new Promise(r => { src.onended = r; });
}

const unlock = () => { try { audio(); if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* no audio here */ } }; // iPhone: must run inside the tap; also plays with the silent switch on
export const say = (lang, text, slow = false) => { unlock(); stop(); return speak(turn, lang, text, slow); };
async function speak(mine, lang, text, slow) {
  await listed;
  try {
    if (byPerson(lang, text)) { const p = await personClip(lang, text); if (mine === turn) await play(p, slow ? .8 : 1); return; }
    const words = byWords(lang, text);
    if (words && !deviceVoice(lang)) { const ps = await Promise.all(words.map(w => personClip(lang, w))); for (const p of ps) { if (mine !== turn) return; await play(p, slow ? .85 : 1); if (slow) await new Promise(r => setTimeout(r, 250)); } return; }
  } catch { /* offline or blocked: use another voice */ }
  if (mine !== turn) return;
  const c = index[lang]?.[text], v = deviceVoice(lang), pref = state.set.voice;
  if (c && (c[3] || !v || pref === 'bundled')) { try { return await clip(c, slow ? .8 : 1); } catch { /* fall through to the device voice */ } }
  const use = v || (lang === 'sa' && find('hi')); if (!use || !synth) return;
  return new Promise(done => {
    const te = use.lang.toLowerCase().startsWith('te');
    const u = new SpeechSynthesisUtterance(lang === 'sa' && te ? toTelugu(text) : text.replace(/[।॥]/g, '.'));
    u.voice = use; u.lang = use.lang; u.rate = slow ? .6 : .85; u.onend = u.onerror = done; synth.speak(u);
  });
}
// A letter, a short breath, then a word that uses it. Anything else that speaks meanwhile cancels the rest.
let turn = 0;
export async function sayWith(lang, text, word) {
  unlock(); stop(); const mine = turn; await listed;
  if (word && !byPerson(lang, text) && byPerson(lang, word)) return speak(mine, lang, word); // joined letters: just the word
  await speak(mine, lang, text); if (!word || mine !== turn || !(byPerson(lang, word) || deviceVoice(lang))) return;
  await new Promise(r => setTimeout(r, 250)); if (mine === turn) await speak(mine, lang, word);
}
export const canSay = (lang, text) => !!(byPerson(lang, text) || index[lang]?.[text] || deviceVoice(lang) || (lang === 'sa' && find('hi')));

// ---- Speech check -------------------------------------------------------
const Rec = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
export const canCheck = () => !!Rec;
const loose = s => romanize(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/([kgcjtdpb])h/g, '$1').replace(/[ṃḥ\s.,?!’“”]/g, '').replace(/(.)\1/g, '$1');
function dist(a, b) {
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; }
  return p[b.length];
}
export const similarity = (a, b) => { const x = loose(a), y = loose(b); return 1 - dist(x, y) / Math.max(x.length, y.length, 1); };

// Resolves { heard, score } or throws an Error whose message is a short reason code.
export function check(target) {
  return new Promise((ok, no) => {
    const r = new Rec(); r.lang = 'te-IN'; r.maxAlternatives = 5; r.interimResults = false;
    let settled = false; const end = f => v => { if (!settled) { settled = true; f(v); } };
    const good = end(ok), bad = end(no);
    r.onresult = e => { const alts = [...e.results[0]].map(a => ({ heard: a.transcript, score: similarity(a.transcript, bare(target)) })).sort((a, b) => b.score - a.score); good(alts[0]); };
    r.onerror = e => bad(new Error(e.error)); r.onend = () => bad(new Error('no-speech'));
    try { r.start(); } catch { bad(new Error('busy')); }
  });
}

// ---- Record and compare -------------------------------------------------
export const canRecord = () => !!(navigator.mediaDevices?.getUserMedia && globalThis.MediaRecorder);
export async function record() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const m = new MediaRecorder(stream), parts = []; m.ondataavailable = e => parts.push(e.data);
  const done = new Promise(r => { m.onstop = () => { stream.getTracks().forEach(t => t.stop()); r(new Blob(parts, { type: m.mimeType })); }; });
  m.start(); const t = setTimeout(() => m.state !== 'inactive' && m.stop(), 12000);
  return { done, stop: () => { clearTimeout(t); if (m.state !== 'inactive') m.stop(); return done; } };
}
