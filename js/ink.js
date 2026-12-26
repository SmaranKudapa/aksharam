import { aksharas } from './script.js';
// Handwriting: a drawing pad, and a check that compares your ink with the letter's centre line.
export const FONT = { te: '"Tiro Telugu"', sa: '"Tiro Devanagari Sanskrit"' };
const G = 64, PAD = 5;
const cache = new Map();

// How each letter is drawn: outline, pen width and pen paths in a 560-unit box. Built from the font, routed by hand.
let STROKES = { te: {}, sa: {} };
const strokes_ = fetch('content/strokes.json').then(r => r.json()).then(j => { STROKES = j; }).catch(() => {});
export const strokesOf = (lang, text) => STROKES[lang][text];
// What to animate for a text: itself, or its syllables, or the letter and vowel sign inside each syllable.
export function drawable(lang, text) {
  if (STROKES[lang][text]) return [{ at: 0, text }];
  const K = lang === 'te' ? 'క' : 'क', M = lang === 'te' ? 'మ' : 'म';
  return aksharas(text).flatMap((a, at) => (STROKES[lang][a] ? [a] : [...a].flatMap(ch => [ch, K + ch, M + ch, (lang === 'te' ? 'అ' : 'अ') + ch].filter(t => STROKES[lang][t]).slice(0, 1))).map(t => ({ at, text: t })));
}

export const fontsReady = () => Promise.all([strokes_, ...Object.entries(FONT).map(([l, f]) => document.fonts.load(`400 100px ${f}`, l === 'te' ? 'క' : 'क'))]);

// Fit any shape to the same 64-pixel box, keeping its proportions.
function fit(x0, y0, x1, y1) {
  const s = (G - 2 * PAD) / Math.max(x1 - x0, y1 - y0, 1);
  return { s, ox: (G - (x1 - x0) * s) / 2 - x0 * s, oy: (G - (y1 - y0) * s) / 2 - y0 * s };
}

function glyphBitmap(text, lang) {
  const S = 220, c = document.createElement('canvas'); c.width = S * 3; c.height = S * 2;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.font = `400 ${S * .7}px ${FONT[lang]}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, c.width / 2, c.height / 2);
  const d = x.getImageData(0, 0, c.width, c.height).data;
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let i = 0, n = c.width * c.height; i < n; i++) if (d[i * 4 + 3] > 90) { const px = i % c.width, py = (i / c.width) | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
  if (x1 < 0) return null;
  const { s, ox, oy } = fit(x0, y0, x1, y1), g = new Uint8Array(G * G);
  const small = document.createElement('canvas'); small.width = small.height = G;
  const sx = small.getContext('2d', { willReadFrequently: true });
  sx.imageSmoothingQuality = 'high'; sx.setTransform(s, 0, 0, s, ox, oy); sx.drawImage(c, 0, 0);
  const e = sx.getImageData(0, 0, G, G).data;
  for (let i = 0; i < G * G; i++) g[i] = e[i * 4 + 3] > 110 ? 1 : 0;
  return g;
}

// Zhang-Suen thinning: reduce the letter to a one-pixel centre line.
function thin(g) {
  const at = (x, y) => (x < 0 || y < 0 || x >= G || y >= G ? 0 : g[y * G + x]);
  for (let change = true; change;) {
    change = false;
    for (let step = 0; step < 2; step++) {
      const kill = [];
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        if (!at(x, y)) continue;
        const p = [at(x, y - 1), at(x + 1, y - 1), at(x + 1, y), at(x + 1, y + 1), at(x, y + 1), at(x - 1, y + 1), at(x - 1, y), at(x - 1, y - 1)];
        const b = p.reduce((a, c) => a + c, 0); if (b < 2 || b > 6) continue;
        let a = 0; for (let i = 0; i < 8; i++) if (!p[i] && p[(i + 1) % 8]) a++;
        if (a !== 1) continue;
        if (step ? p[0] * p[2] * p[6] || p[0] * p[4] * p[6] : p[0] * p[2] * p[4] || p[2] * p[4] * p[6]) continue;
        kill.push(y * G + x);
      }
      for (const i of kill) g[i] = 0;
      if (kill.length) change = true;
    }
  }
  const pts = [];
  for (let i = 0; i < G * G; i++) if (g[i]) pts.push([i % G, (i / G) | 0]);
  return pts;
}

// Centre-line points plus the local direction of the line at each one.
function shape(pts) {
  const out = pts.map(([x, y]) => {
    let xx = 0, yy = 0, xy = 0;
    for (const [a, b] of pts) { const dx = a - x, dy = b - y; if (dx * dx + dy * dy <= 16) { xx += dx * dx; yy += dy * dy; xy += dx * dy; } }
    return [x, y, Math.atan2(2 * xy, xx - yy)]; // doubled angle, so opposite directions count as the same
  });
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
  return { pts: out, x0, y0, w: Math.max(6, Math.max(...xs) - x0), h: Math.max(6, Math.max(...ys) - y0) };
}

function template(text, lang) {
  const k = lang + text;
  if (!cache.has(k) && STROKES[lang][text]) cache.set(k, normalise(prepared(lang, text).lines.map(l => l.p))); // the pen paths are a cleaner centre line than the thinned letter
  if (!cache.has(k)) { const b = glyphBitmap(text, lang), pts = b ? thin(b) : []; cache.set(k, pts.length ? shape(pts) : null); }
  return cache.get(k);
}

// Turn raw pen strokes into the same kind of centre line.
export function normalise(strokes) {
  const all = strokes.flat(); if (all.length < 4) return null;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of all) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (Math.max(x1 - x0, y1 - y0) < 12) return null;
  const { s, ox, oy } = fit(x0, y0, x1, y1), g = new Uint8Array(G * G);
  const dab = (x, y) => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const a = Math.round(x) + i, b = Math.round(y) + j; if (i * i + j * j <= 4 && a >= 0 && b >= 0 && a < G && b < G) g[b * G + a] = 1; } };
  for (const st of strokes) for (let i = 0; i < st.length; i++) {
    const [x, y] = st[i], [px, py] = st[Math.max(0, i - 1)], n = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) * s));
    for (let k = 1; k <= n; k++) dab((px + (x - px) * k / n) * s + ox, (py + (y - py) * k / n) * s + oy);
  }
  const pts = thin(g); return pts.length > 5 ? shape(pts) : null;
}

// The same centre line from a picture of ink (for example a crop of a photo): 1 is ink, 0 is paper.
export function fromBitmap(bits, w, h) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (bits[y * w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0 || Math.max(x1 - x0, y1 - y0) < 6) return null;
  const { s, ox, oy } = fit(x0, y0, x1 + 1, y1 + 1), cov = new Float32Array(G * G), cnt = new Float32Array(G * G);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { // share of each small square that is ink
    const gx = Math.floor((x + .5) * s + ox), gy = Math.floor((y + .5) * s + oy); if (gx < 0 || gy < 0 || gx >= G || gy >= G) continue;
    const k = gy * G + gx; cnt[k]++; if (bits[y * w + x]) cov[k]++;
  }
  let g = new Uint8Array(G * G), on = 0;
  for (let i = 0; i < G * G; i++) if (cnt[i] && cov[i] / cnt[i] > (s > 1 ? .5 : .2)) { g[i] = 1; on++; }
  // A thin pen line can shrink to broken dots: thicken it by a pixel so the centre line stays joined.
  let edge = 0; for (let i = 0; i < G * G; i++) if (g[i] && (!g[i - 1] || !g[i + 1] || !g[i - G] || !g[i + G])) edge++;
  if (on && edge / on > .7) { const d = new Uint8Array(G * G); for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) if (g[y * G + x]) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = x + i, b = y + j; if (a >= 0 && b >= 0 && a < G && b < G) d[b * G + a] = 1; } g = d; }
  const pts = thin(g); return pts.length > 5 ? shape(pts) : null;
}

// Share of points in a that have a partner in b: close by, and running the same way.
const FREE = 1.5, TOL = 6, TURN = 3, CELL = 8;
function agree(a, b) {
  const cols = Math.ceil(80 / CELL) + 2, grid = new Map(); // b's points sorted into 8-pixel squares, so each point only looks nearby
  const cell = v => Math.min(cols - 1, Math.max(0, Math.floor(v / CELL) + 1));
  for (const p of b) { const k = cell(p[1]) * cols + cell(p[0]); let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(p); }
  let sum = 0;
  for (const [x, y, t] of a) {
    let m = 99; const gx = cell(x), gy = cell(y);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const l = grid.get((gy + j) * cols + gx + i); if (!l) continue;
      for (const [u, v, r] of l) { const dx = u - x, dy = v - y, q = dx * dx + dy * dy; if (q < 64) { const c = Math.sqrt(q) + TURN * (1 - Math.cos(t - r)) / 2; if (c < m) m = c; } }
    }
    sum += Math.max(0, 1 - Math.max(0, m - FREE) / TOL);
  }
  return sum / a.length;
}

// 0 to 1. Needs both: the letter's line is covered, and little ink strays from it.
// Writing a little wide or tall is fine: the ink may stretch by up to a third to fit.
// loose: also try the ink slanted or turned a little, as handwriting on paper often is.
const LOOSE = [[0, 0], [.18, 0], [-.18, 0], [0, .1], [0, -.1], [.3, 0], [-.3, 0], [.18, .08], [-.18, -.08], [0, .18], [0, -.18]];
function tilt(ink, sh, rot) {
  if (!sh && !rot) return ink;
  const c = Math.cos(rot), s = Math.sin(rot), ox = ink.x0 + ink.w / 2, oy = ink.y0 + ink.h / 2;
  const pts = ink.pts.map(([x, y, t]) => {
    const dx = x - ox + sh * (oy - y), dy = y - oy, a = t / 2, ux = Math.cos(a) - sh * Math.sin(a), uy = Math.sin(a);
    return [dx * c - dy * s, dx * s + dy * c, 2 * (Math.atan2(uy, ux) + rot)];
  });
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
  return { pts, x0, y0, w: Math.max(6, Math.max(...xs) - x0), h: Math.max(6, Math.max(...ys) - y0) };
}
export function score(ink, text, lang, loose = false) {
  const t = template(text, lang); if (!ink || !t) return 0;
  let best = 0;
  for (const [sh, rot] of loose ? LOOSE : LOOSE.slice(0, 1)) {
    const k = tilt(ink, sh, rot), lim = r => Math.min(1.34, Math.max(.75, r)), sx = lim(t.w / k.w), sy = lim(t.h / k.h);
    const cx = t.x0 + t.w / 2, cy = t.y0 + t.h / 2, ix = k.x0 + k.w / 2, iy = k.y0 + k.h / 2;
    const p = k.pts.map(([x, y, a]) => [(x - ix) * sx + cx, (y - iy) * sy + cy, a]);
    const cover = agree(t.pts, p), clean = agree(p, t.pts), f = 2 * cover * clean / (cover + clean || 1);
    if (f > best) best = f;
  }
  return best;
}
export const rank = (ink, list, lang, loose) => list.map(text => ({ text, s: score(ink, text, lang, loose) })).sort((a, b) => b.s - a.s);
// Right letter: best match, or a near tie with it. Joined letters have no rivals list, so only the score counts.
export function judge(ink, text, lang, rivals) {
  const s = score(ink, text, lang); if (!rivals) return { ok: s >= .7, s };
  const top = rank(ink, rivals, lang), best = top[0];
  return { s, best, ok: best.text === text ? s >= .64 : s >= .74 && best.s - s < .05 };
}
// The same question for a photo of paper, where the writing is freer and the picture rougher.
// nudge(text) can add or take a little from a candidate, for things the centre line misses (dots).
export function judgePaper(ink, text, lang, rivals, nudge = () => 0, gap = PAPER.gap) {
  const quick = rank(ink, [...new Set([text, ...rivals])], lang).slice(0, 8).map(r => r.text); // a quick look first, then a careful one at the closest few
  const top = rank(ink, [...new Set([text, ...quick])], lang, true).map(r => ({ ...r, s: r.s + nudge(r.text) })).sort((a, b) => b.s - a.s), mine = top.find(r => r.text === text), best = top[0];
  return { s: mine.s, best, top: top.slice(0, 3), ok: mine.s >= PAPER.min && best.s - mine.s < gap };
}
export const PAPER = { min: .55, gap: .05 };

// The pad: draws the guide, plays the pen animation, and takes ink.
const SPEED = 330, LIFT = 380, REST = 1300; // units per second along the line, then ms between strokes and before repeating
const shapes = new Map();
function prepared(lang, text) {
  const k = lang + text, d = STROKES[lang][text]; if (!d) return null;
  if (!shapes.has(k)) shapes.set(k, { w: d.w, path: new Path2D(d.o), lines: d.s.map(f => { const p = []; for (let i = 0; i < f.length; i += 3) p.push([f[i], f[i + 1], f[i + 2]]); let n = 0; const at = p.map((q, i) => (n += i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0)); return { p, at, len: n }; }) });
  return shapes.get(k);
}
export function pad(el, { lang, guide = '', dots = false, still = false, onInk } = {}) {
  const c = document.createElement('canvas'); c.className = 'pad'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', still ? 'Pen animation' : 'Drawing area. Write with a finger, pen or mouse.');
  el.replaceChildren(c);
  const x = c.getContext('2d'); let strokes = [], cur = null, g = guide, fade = 1, dot = dots, film = null, raf = 0;
  const css = n => { c.style.color = `var(${n})`; return getComputedStyle(c).color; }; // canvas needs a resolved colour
  const circle = (px, py, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); };
  function glyph(w, h, r, text, col) { // the letter as a filled shape, from the stroke data or else from the font
    const s = prepared(lang, text), k = Math.min(w, h) / 560;
    if (s) { x.setTransform(r * k, 0, 0, r * k, r * (w - 560 * k) / 2, r * (h - 560 * k) / 2); x.fillStyle = col; x.fill(s.path); return s; }
    let size = h * .62; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = col; x.font = `400 ${size}px ${FONT[lang]}`;
    let m = x.measureText(text); const tw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight; if (tw > w * .8) { size *= w * .8 / tw; x.font = `400 ${size}px ${FONT[lang]}`; m = x.measureText(text); }
    x.fillText(text, w / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    return null;
  }
  function number(l, n) { const [a, b] = l.p[0]; circle(a, b, 21, css('--act')); x.fillStyle = css('--on'); x.font = '700 28px "Anek Latin", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, a, b + 2); }
  function frame(s, t) { // the letter t milliseconds into being drawn; the pen is as wide as the letter is at each point
    x.save(); x.clip(s.path); x.strokeStyle = css('--ink'); x.lineCap = 'round';
    const seg = (a, b, w) => { x.lineWidth = w * 1.22; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); };
    let left = t, pen = null, n = 0;
    for (const l of s.lines) {
      const need = l.len / SPEED * 1000, d = Math.min(1, left / need) * l.len; n++; let q = l.p[0];
      for (let i = 1; i < l.p.length; i++) {
        const a = l.p[i - 1], b = l.p[i];
        if (l.at[i] <= d) { seg(a, b, b[2]); q = b; continue; }
        const f = (d - l.at[i - 1]) / (l.at[i] - l.at[i - 1] || 1); q = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; seg(a, q, a[2]); break;
      }
      pen = q; left -= need + LIFT; if (left <= 0) { if (left > -LIFT && n < s.lines.length) pen = s.lines[n].p[0]; break; }
    }
    x.restore();
    if (left > 0) { x.fillStyle = css('--ink'); x.fill(s.path); return; }
    number(s.lines[n - 1], n); circle(pen[0], pen[1], 21, css('--ink')); circle(pen[0], pen[1], 15, '#ffc02e');
  }
  const lasts = s => s.lines.reduce((a, l) => a + l.len / SPEED * 1000 + LIFT, 0);
  function draw() {
    const w = c.clientWidth, h = c.clientHeight, r = devicePixelRatio || 1; if (!w) return;
    if (c.width !== Math.round(w * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
    x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h);
    const shown = film ? film.list[film.k].text : g;
    if (shown) {
      x.globalAlpha = film ? 1 : fade; const s = glyph(w, h, r, shown, css('--guide')); x.globalAlpha = 1;
      if (s && film) frame(s, film.t); else if (s && dot) s.lines.forEach((l, i) => { if (!strokes.length || i >= strokes.length) number(l, i + 1); });
      x.setTransform(r, 0, 0, r, 0, 0);
    }
    if (film) return;
    x.strokeStyle = css('--ink'); x.lineWidth = Math.max(7, w * .026); x.lineCap = x.lineJoin = 'round';
    for (const s of strokes) { x.beginPath(); x.moveTo(...s[0]); for (let i = 1; i < s.length; i++) { const [a, b] = s[i - 1], [d, e] = s[i]; x.quadraticCurveTo(a, b, (a + d) / 2, (b + e) / 2); } x.lineTo(...s[s.length - 1]); x.stroke(); }
  }
  function halt() { if (!film) return; cancelAnimationFrame(raf); const f = film; film = null; draw(); f.done(); }
  function play(text = g, { loop = false, onStep } = {}) {
    halt(); const list = drawable(lang, text); if (!list.length) return Promise.resolve(false);
    strokes = [];
    return new Promise(done => {
      film = { list, k: 0, t: 0, done }; onStep?.(list[0]); let last = performance.now();
      const tick = now => {
        if (!film) return; if (!c.isConnected) { film = null; return done(); }
        film.t += Math.min(60, now - last); last = now;
        const s = prepared(lang, list[film.k].text), end = lasts(s);
        if (film.t > end + (film.k < list.length - 1 ? 500 : REST)) {
          if (film.k < list.length - 1) film.k++; else if (loop) film.k = 0; else return halt();
          film.t = 0; onStep?.(list[film.k]);
        }
        draw(); raf = requestAnimationFrame(tick);
      }; draw(); raf = requestAnimationFrame(tick);
    });
  }
  const pos = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  if (!still) {
    c.addEventListener('pointerdown', e => { e.preventDefault(); halt(); try { c.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ } cur = [pos(e)]; strokes.push(cur); draw(); });
    c.addEventListener('pointermove', e => { if (!cur) return; for (const v of (e.getCoalescedEvents?.() || [])) cur.push(pos(v)); cur.push(pos(e)); draw(); });
    const up = () => { if (cur) { cur = null; onInk?.(strokes); } };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  }
  const ro = new ResizeObserver(draw); ro.observe(c);
  return { play, halt, get playing() { return !!film; }, get strokes() { return strokes; }, clear() { halt(); strokes = []; draw(); }, undo() { halt(); strokes.pop(); draw(); onInk?.(strokes); }, guide(t, a = 1, d = false) { halt(); g = t; fade = a; dot = d; draw(); }, redraw: draw };
}
