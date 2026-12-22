// "Show me how it is drawn", for any letter or word, from anywhere in the app.
import { pad, drawable, fontsReady } from './ink.js';
import { aksharas } from './script.js';
import { $, $$, native, icon } from './ui.js';

export const canDraw = (lang, text) => drawable(lang, text).length > 0;
export function showDrawing(lang, text) {
  const d = document.createElement('dialog'), cells = aksharas(text); d.className = 'drawing'; d.setAttribute('aria-label', 'How to draw it');
  d.innerHTML = `<button type="button" class="ib dx" aria-label="Close">${icon('close')}</button>${cells.length > 1 ? `<div class="cells">${cells.map(a => `<span class="done">${native(lang, a)}</span>`).join('')}</div>` : ''}<div class="padbox"></div>`;
  document.body.append(d); d.addEventListener('close', () => d.remove()); d.onclick = e => { if (e.target === d) d.close(); }; $('.dx', d).onclick = () => d.close(); d.showModal();
  const p = pad($('.padbox', d), { lang, still: true });
  fontsReady().then(() => p.play(text, { loop: true, onStep: u => $$('.cells span', d).forEach((s, k) => s.classList.toggle('now', k === u.at)) }));
}
export const drawBtn = (lang, text) => `<button type="button" class="ib" data-draw="${text}" data-l="${lang}" aria-label="Show how to draw it">${icon('pen')}</button>`;
document.addEventListener('click', e => { const b = e.target.closest?.('[data-draw]'); if (b) showDrawing(b.dataset.l, b.dataset.draw); });
