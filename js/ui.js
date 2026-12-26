import { say, sayWith, canSay } from './voice.js';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const native = (lang, t, cls = '') => `<span class="n ${lang} ${cls}" lang="${lang}">${esc(t)}</span>`;
// Any Indic run inside an English sentence gets the right font and language tag.
export const mixed = t => esc(t).replace(/[\u0C00-\u0C7F\u200c-]*[\u0C00-\u0C7F][\u0C00-\u0C7F\u200c]*/g, m => `<span class="n te" lang="te">${m}</span>`).replace(/[\u0900-\u097F-]*[\u0900-\u097F][\u0900-\u097F]*/g, m => `<span class="n sa" lang="sa">${m}</span>`);
const I = {
  camera: '<path d="M4 8.500h3.500L9 6h6l1.500 2.500H20V19H4z"/><circle cx="12" cy="13.500" r="3.200"/>',
  pen: '<path d="M4 20l1.200-5L16 4.200a2 2 0 0 1 2.800 0l1 1a2 2 0 0 1 0 2.800L9 18.800z"/><path d="M14 6.200l3.800 3.800"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>', plus: '<path d="M12 6v12M6 12h12"/>', home: '<path d="M4 11l8-7 8 7v8.500H4z"/><path d="M10 19.500v-5.500h4v5.500"/>',
  sound: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>',
  slow: '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 1.500M9.500 2.500h5"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M14.500 5.500L8 12l6.500 6.500"/>',
  mic: '<rect x="9" y="3.500" width="6" height="10.500" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>', undo: '<path d="M8 5L4 9l4 4"/><path d="M4 9h10a5.500 5.500 0 0 1 0 11h-3"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  today: '<circle cx="12" cy="12" r="1.200" fill="currentColor"/><path d="M12 4c4 0 4 4 8 8-4 4-4 8-8 8s-4-4-8-8c4-4 4-8 8-8z"/>', path: '<path d="M6 20c0-5 12-4 12-9S9 8 9 4"/>', play: '<path d="M4 17l3.500-10h9L20 17"/><path d="M9 12h6"/>', book: '<path d="M12 6.500C9.500 4.800 6.500 4.500 4 5v13c2.500-.5 5.500-.2 8 1.500 2.500-1.700 5.500-2 8-1.500V5c-2.500-.5-5.500-.2-8 1.500zM12 6.500v13"/>', lock: '<rect x="6" y="11" width="12" height="8.500" rx="2"/><path d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>',
};
export const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
export const soundBtns = (lang, text, big, then) => canSay(lang, text) ? `<span class="snd${big ? ' big' : ''}"><button type="button" class="ib" data-say="${esc(text)}" data-l="${lang}"${then ? ` data-then="${esc(then)}"` : ''} aria-label="Listen">${icon('sound')}</button><button type="button" class="ib" data-say="${esc(text)}" data-l="${lang}" data-slow="1" aria-label="Listen slowly">${icon('slow')}</button></span>` : '';
document.addEventListener('click', e => { const b = e.target.closest?.('[data-say]'); if (b) { e.preventDefault(); b.dataset.then ? sayWith(b.dataset.l, b.dataset.say, b.dataset.then) : say(b.dataset.l, b.dataset.say, !!b.dataset.slow); } });
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const plural = (n, w, p = w + 's') => `${n} ${n === 1 ? w : p}`;
let t; export function toast(m) { let el = $('#toast'); el.textContent = m; el.classList.add('on'); clearTimeout(t); t = setTimeout(() => el.classList.remove('on'), 3200); }
