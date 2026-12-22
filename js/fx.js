// Answer sounds. A run of right answers climbs Mohanam, a five-note raga; a miss is a soft low tap.
import { state } from './store.js';
let ctx; const NOTES = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2, 3];
function pluck(freq, at = 0, vol = .16, len = .7) {
  const t = ctx.currentTime + at;
  for (const [mult, v] of [[1, 1], [2, .35], [3, .14]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = freq * mult; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + len / mult); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len); }
}
const on = f => { if (!state.set.fx) return; try { ctx ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); ctx.resume(); f(); } catch { /* no audio here */ } };
export const good = run => { on(() => pluck(294 * NOTES[Math.min(run - 1, NOTES.length - 1)])); navigator.vibrate?.(12); };
export const miss = () => { on(() => pluck(147, 0, .12, .3)); navigator.vibrate?.([20, 40, 20]); };
export const cheer = () => on(() => [0, 1, 2, 3, 4, 5].forEach(i => pluck(294 * NOTES[i], i * .11, .15, 1.1)));
