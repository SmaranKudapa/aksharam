// Speaking and listening. Order of preference:
//   1. a recorded clip marked "human" in audio/index.json
//   2. the device's own Telugu voice (reads Sanskrit too, converted to Telugu script so every vowel sounds)
//   3. the bundled computer voice
import { toTelugu, romanize, bare } from './script.js';
import { state } from './store.js';

let index = {}, voices = [], ctx = null, playing = null;
const buffers = new Map();
fetch('audio/index.json').then(r => r.json()).then(j => { index = j; }).catch(() => {});
const synth = globalThis.speechSynthesis;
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

export async function say(lang, text, slow = false) {
  const keep = turn; stop(); turn = keep;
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
  const mine = ++turn; await say(lang, text); if (!word || mine !== turn) return;
  await new Promise(r => setTimeout(r, 250)); if (mine === turn) { await say(lang, word); }
}
export const canSay = (lang, text) => !!(index[lang]?.[text] || deviceVoice(lang) || (lang === 'sa' && find('hi')));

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
