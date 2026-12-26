// Paper practice: find the handwriting in a photo of a page and check each answer against what was asked.
// Everything runs on the phone. The photo never leaves it.
// We know what should be on the page, so this only has to answer "is this the letter we asked for, or something else?"
import { fromBitmap, judgePaper, score } from './ink.js';
import { aksharas } from './script.js';
import { LOOKALIKES } from '../content/letters.js';

export const MAX_SIDE = 1600;

// ---------- 1. Ink: which pixels are pen, after evening out shadows and uneven light ----------
export function inkMask({ data, width: W, height: H }) {
  const N = W * H, g = new Float32Array(N);
  for (let i = 0; i < N; i++) g[i] = .299 * data[4 * i] + .587 * data[4 * i + 1] + .114 * data[4 * i + 2];
  // paper brightness, from the bright end of each block, smoothed: this is what the page would look like with no writing
  const B = Math.max(16, Math.round(Math.max(W, H) / 28)), bw = Math.ceil(W / B), bh = Math.ceil(H / B), bg = new Float32Array(bw * bh), hist = new Uint32Array(256);
  for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) {
    hist.fill(0); let n = 0;
    for (let y = by * B; y < Math.min(H, by * B + B); y++) for (let x = bx * B; x < Math.min(W, bx * B + B); x++) { hist[g[y * W + x] | 0]++; n++; }
    let k = 255, c = 0; while (k > 0 && (c += hist[k]) < n * .1) k--; bg[by * bw + bx] = Math.max(k, 40);
  }
  for (let pass = 0; pass < 2; pass++) { // a block full of ink would look dark: let its neighbours vote
    const c = bg.slice();
    for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) { let m = c[by * bw + bx]; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = bx + i, b = by + j; if (a >= 0 && b >= 0 && a < bw && b < bh) m = Math.max(m, c[b * bw + a] * .97); } bg[by * bw + bx] = m; }
  }
  const at = (x, y) => { // bilinear
    const fx = Math.min(bw - 1, Math.max(0, x / B - .5)), fy = Math.min(bh - 1, Math.max(0, y / B - .5)), x0 = fx | 0, y0 = fy | 0, x1 = Math.min(bw - 1, x0 + 1), y1 = Math.min(bh - 1, y0 + 1), u = fx - x0, v = fy - y0;
    return (bg[y0 * bw + x0] * (1 - u) + bg[y0 * bw + x1] * u) * (1 - v) + (bg[y1 * bw + x0] * (1 - u) + bg[y1 * bw + x1] * u) * v;
  };
  const r = new Float32Array(N), rh = new Uint32Array(128);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // light blur, then darkness relative to the paper
    let s = 0, n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = x + i, b = y + j; if (a >= 0 && b >= 0 && a < W && b < H) { s += g[b * W + a]; n++; } }
    const v = Math.min(1.27, s / n / at(x, y)); r[y * W + x] = v; rh[Math.min(127, v * 100 | 0)]++;
  }
  // Otsu's threshold on that darkness, kept in a sensible band so a blank page or a page full of ink still works
  let sum = 0, tot = 0; for (let k = 0; k < 128; k++) { sum += k * rh[k]; tot += rh[k]; }
  let wb = 0, sb = 0, best = 0, t = 70;
  for (let k = 0; k < 128; k++) { wb += rh[k]; if (!wb || wb === tot) continue; sb += k * rh[k]; const mb = sb / wb, mf = (sum - sb) / (tot - wb), v = wb * (tot - wb) * (mb - mf) ** 2; if (v > best) { best = v; t = k; } }
  const cut = Math.min(.84, Math.max(.6, t / 100)), m = new Uint8Array(N);
  for (let i = 0; i < N; i++) m[i] = r[i] < cut ? 1 : 0;
  unrule(m, W, H);
  return { m, W, H };
}

// Lines printed on notebook paper: long thin runs. Pen strokes that cross them stay.
function unrule(m, W, H) {
  for (const across of [true, false]) {
    const L = across ? W : H, S = across ? H : W, idx = (a, b) => across ? b * W + a : a * W + b, long = [];
    for (let b = 0; b < S; b++) { let start = -1; for (let a = 0; a <= L; a++) { const on = a < L && m[idx(a, b)]; if (on && start < 0) start = a; else if (!on && start >= 0) { if (a - start > L * .3) long.push([b, start, a]); start = -1; } } }
    if (!long.length) continue;
    const thick = (a, b) => { let n = 1; for (let k = b - 1; k >= 0 && m[idx(a, k)] && n < 30; k--) n++; for (let k = b + 1; k < S && m[idx(a, k)] && n < 30; k++) n++; return n; };
    const all = []; for (const [b, s, e] of long) for (let a = s; a < e; a += 7) all.push(thick(a, b)); all.sort((p, q) => p - q);
    const lim = all[all.length >> 1] + 1, kill = [];
    for (const [b, s, e] of long) for (let a = s; a < e; a++) if (thick(a, b) <= lim) kill.push(idx(a, b));
    for (const i of kill) m[i] = 0;
  }
}

// ---------- 2. Pieces of ink ----------
function pieces(m, W, H, box = { x0: 0, y0: 0, x1: W, y1: H }) {
  const lab = new Int32Array(W * H).fill(-1), out = [], st = [];
  for (let y = box.y0; y < box.y1; y++) for (let x = box.x0; x < box.x1; x++) {
    const i0 = y * W + x; if (!m[i0] || lab[i0] >= 0) continue;
    const p = { x0: x, y0: y, x1: x, y1: y, n: 0, id: out.length }; lab[i0] = p.id; st.push(i0);
    while (st.length) {
      const i = st.pop(), px = i % W, py = (i / W) | 0; p.n++;
      if (px < p.x0) p.x0 = px; if (px > p.x1) p.x1 = px; if (py < p.y0) p.y0 = py; if (py > p.y1) p.y1 = py;
      for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
        const a = px + k, b = py + j; if (a < box.x0 || b < box.y0 || a >= box.x1 || b >= box.y1) continue;
        const q = b * W + a; if (m[q] && lab[q] < 0) { lab[q] = p.id; st.push(q); }
      }
    }
    p.x1++; p.y1++; out.push(p);
  }
  return { list: out, lab };
}
const wid = p => p.x1 - p.x0, hei = p => p.y1 - p.y0, cy = p => (p.y0 + p.y1) / 2;
const join = (a, b) => ({ x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1), n: a.n + b.n, ids: [...(a.ids || [a.id]), ...(b.ids || [b.id])] });
const pct = (a, q) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * q))] : 0; };

// Keep real writing; drop specks, page edges and shadows.
function writing(list, W, H) {
  const min = Math.max(8, W * H * .000008), big = list.filter(p => p.n >= min);
  const edge = p => (p.x0 <= 1 || p.y0 <= 1 || p.x1 >= W - 1 || p.y1 >= H - 1) && (wid(p) > W * .3 || hei(p) > H * .3 || p.n > W * H * .02);
  const keep = big.filter(p => !edge(p) && !(wid(p) > W * .6 && hei(p) < W * .02));
  const h0 = pct(keep.filter(p => p.n >= min * 4).map(hei), .75) || 20;
  return { keep, h0 };
}

// Rows of writing, top to bottom. Small marks (dots, vowel signs) join the row they sit in.
function rows(keep, h0) {
  const main = keep.filter(p => hei(p) >= h0 * .4).sort((a, b) => cy(a) - cy(b)), out = [];
  for (const p of main) {
    const r = out.find(r => Math.abs(cy(p) - r.c) < h0 * .6 || (Math.min(p.y1, r.y1) - Math.max(p.y0, r.y0)) > .6 * Math.min(hei(p), r.y1 - r.y0));
    if (r) { r.ps.push(p); r.y0 = Math.min(r.y0, p.y0); r.y1 = Math.max(r.y1, p.y1); r.c = (r.c * (r.ps.length - 1) + cy(p)) / r.ps.length; } else out.push({ ps: [p], y0: p.y0, y1: p.y1, c: cy(p) });
  }
  for (const p of keep) if (hei(p) < h0 * .4) {
    let best = null, d = h0 * 1.1; for (const r of out) { const e = p.y1 < r.y0 ? r.y0 - p.y1 : p.y0 > r.y1 ? p.y0 - r.y1 : 0; if (e < d) { d = e; best = r; } }
    if (best) best.ps.push(p);
  }
  return out.sort((a, b) => a.c - b.c);
}

// Pieces of one row become letters: anything that overlaps sideways belongs together.
function letters(ps) {
  const s = [...ps].sort((a, b) => a.x0 - b.x0), out = [];
  for (const p of s) { const g = out[out.length - 1]; if (g && Math.min(g.x1, p.x1) - Math.max(g.x0, p.x0) > .3 * Math.min(wid(g), wid(p))) out[out.length - 1] = join(g, p); else out.push({ ...p, ids: [p.id] }); }
  return out;
}

// We know how many answers there should be. Join the closest neighbours, or split a group that is far too wide.
function fitCount(groups, want, m, W) {
  groups = groups.map(g => ({ ...g }));
  while (groups.length > want) {
    let bi = -1, bd = 1e9;
    for (let k = 0; k + 1 < groups.length; k++) if (groups[k].row === groups[k + 1].row) { const d = groups[k + 1].x0 - groups[k].x1; if (d < bd) { bd = d; bi = k; } }
    if (bi < 0) { let si = 0; groups.forEach((g, k) => { if (g.n < groups[si].n) si = k; }); groups.splice(si, 1); continue; } // a stray mark on its own row
    groups.splice(bi, 2, { ...join(groups[bi], groups[bi + 1]), row: groups[bi].row });
  }
  while (groups.length < want) {
    const mw = pct(groups.map(wid), .5); let k = -1; groups.forEach((g, j) => { if (wid(g) > 1.45 * mw && (k < 0 || wid(g) > wid(groups[k]))) k = j; });
    if (k < 0) break;
    const g = groups[k], col = []; // split at the emptiest column in the middle half
    for (let x = g.x0; x < g.x1; x++) { let n = 0; for (let y = g.y0; y < g.y1; y++) n += m[y * W + x]; col.push(n); }
    let at = -1, lo = 1e9; for (let x = Math.floor(col.length * .25); x < col.length * .75; x++) if (col[x] < lo) { lo = col[x]; at = x; }
    if (at < 1) break;
    groups.splice(k, 1, { ...g, x1: g.x0 + at, n: g.n / 2, cut: true }, { ...g, x0: g.x0 + at, n: g.n / 2, cut: true });
  }
  return groups;
}

// The ink inside a box as its own small picture: only pixels of the pieces in the group, so a neighbour's tail stays out.
function crop(m, lab, W, g, extra) {
  const w = g.x1 - g.x0, h = g.y1 - g.y0, bits = new Uint8Array(w * h), ids = new Set(g.ids || []);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y + g.y0) * W + x + g.x0; if (m[i] && (g.cut || !ids.size || ids.has(lab[i]) || extra?.(i))) bits[y * w + x] = 1; }
  return { bits, w, h };
}

// Dots and small rings are a whole letter's difference (అ, అం, అః; ड, ङ) but almost nothing to a centre line, so count them.
const DOTS = { 'ं': 1, 'ः': 2, 'ఁ': 1, 'ం': 1, 'ః': 2, 'ఠ': 1, 'ङ': 1 };
const dotsIn = t => [...t].reduce((a, c) => a + (DOTS[c] || 0), 0);
function dotsSeen(list, g) { const h = g.y1 - g.y0; return (g.ids || []).filter(id => { const p = list[id]; return p && Math.max(wid(p), hei(p)) < h * .3; }).length; }
const nudger = seen => t => (dotsIn(t) === seen ? 0 : -.08 * Math.min(2, Math.abs(dotsIn(t) - seen)));

// ---------- 3. Reading the page ----------
// asked: [{ text, lang }] in the order they were dictated. mode 'letters': written across in rows. mode 'words': one word per line.
// set: the letters to compare with (the right one has to beat these).
export function readPage(img, asked, { mode = 'letters', set = [], lang } = {}) {
  const { m, W, H } = inkMask(img), { list, lab } = pieces(m, W, H), { keep, h0 } = writing(list, W, H);
  const R = rows(keep, h0), found = R.length ? R.reduce((a, r) => a + r.ps.length, 0) : 0;
  if (!found) return { W, H, h0, results: asked.map((a, i) => ({ i, ...a, status: 'missing' })), note: 'none' };
  if (mode === 'letters') {
    const groups = fitCount(R.flatMap((r, k) => letters(r.ps).map(g => ({ ...g, row: k }))), asked.length, m, W);
    const results = asked.map((a, i) => {
      const g = groups[i]; if (!g) return { i, ...a, status: 'missing' };
      const { bits, w, h } = crop(m, lab, W, g), ink = fromBitmap(bits, w, h);
      if (!ink) return { i, ...a, box: g, status: 'missing' };
      const v = judgePaper(ink, a.text, a.lang || lang, set, nudger(dotsSeen(list, g)));
      return { i, ...a, box: g, s: v.s, best: v.best?.text, bs: v.best?.s, ok: v.ok, status: v.ok ? 'right' : 'wrong' };
    });
    return { W, H, h0, results, count: groups.length };
  }
  // words: one row per word, then the word split into its syllables
  let lines = R.map(r => ({ ...r }));
  while (lines.length > asked.length) { // a joined letter hanging low can look like a row of its own
    let bi = 0, bd = 1e9; for (let k = 0; k + 1 < lines.length; k++) { const d = lines[k + 1].y0 - lines[k].y1; if (d < bd) { bd = d; bi = k; } }
    const a = lines[bi], b = lines[bi + 1]; lines.splice(bi, 2, { ps: [...a.ps, ...b.ps], y0: Math.min(a.y0, b.y0), y1: Math.max(a.y1, b.y1), c: (a.c + b.c) / 2 });
  }
  const results = asked.map((a, i) => {
    const r = lines[i]; if (!r) return { i, ...a, status: 'missing' };
    const box = r.ps.reduce((x, p) => join(x, p)), parts = aksharas(a.text);
    const syl = syllables(m, lab, W, r.ps, box, parts, a.lang || lang);
    const marks = parts.map((t, k) => {
      const g = syl[k]; if (!g) return { text: t, status: 'missing' };
      const { bits, w, h } = crop(m, lab, W, g, g.extra), ink = fromBitmap(bits, w, h); if (!ink) return { text: t, box: g, status: 'missing' };
      const v = judgePaper(ink, t, a.lang || lang, rivalsOf(t, a.lang || lang, set), g.cut ? undefined : nudger(dotsSeen(list, g)), .03);
      return { text: t, box: g, s: v.s, best: v.best?.text, ok: v.ok, status: v.ok ? 'right' : 'wrong' };
    });
    const ok = marks.every(x => x.ok);
    return { i, ...a, box, marks, ok, status: ok ? 'right' : marks.some(x => x.status === 'missing') && syl.length < parts.length ? 'missing' : 'wrong' };
  });
  return { W, H, h0, results, count: lines.length };
}

// Split one written word into its syllables. We try each way of cutting it and keep the one whose pieces
// look most like the syllables asked for. Devanagari joins letters with a top line, so cut under it.
function syllables(m, lab, W, ps, box, parts, lang) {
  const n = parts.length; let units = letters(ps), hidden = null, under = null;
  if (lang === 'sa') {
    const w = box.x1 - box.x0, prof = [];
    for (let y = box.y0; y < box.y0 + (box.y1 - box.y0) * .5; y++) { let c = 0; for (let x = box.x0; x < box.x1; x++) c += m[y * W + x]; prof.push(c); }
    const top = Math.max(...prof), at = prof.indexOf(top);
    if (top > w * .45) {
      let a = at, b = at; while (a > 0 && prof[a - 1] > top * .5) a--; while (b < prof.length - 1 && prof[b + 1] > top * .5) b++;
      const y1 = box.y0 + b + 1; hidden = new Uint8Array(m); // the word without its top line
      for (let y = Math.max(0, box.y0 + a - 1); y < y1 + 1; y++) for (let x = box.x0; x < box.x1; x++) hidden[y * W + x] = 0;
      const sub = pieces(hidden, W, box.y1 + 1, box), min = Math.max(6, (box.y1 - box.y0) ** 2 * .004);
      under = sub.list.filter(p => p.n >= min && p.y1 > y1);
      if (under.length) units = letters(under); else hidden = null;
    }
  }
  if (units.length < n) units = fitCount(units.map(u => ({ ...u, row: 0 })), n, m, W);
  const cut = (u, k, all) => { // one syllable's box: under a top line it takes its stretch of the line and the marks above
    if (!hidden) return { ...u.reduce((x, y) => join(x, y)) };
    const g = u.reduce((x, y) => join(x, y)), i0 = all.indexOf(u[0]), i1 = all.indexOf(u[u.length - 1]);
    const left = i0 ? (all[i0 - 1].x1 + g.x0) / 2 : box.x0, right = i1 < all.length - 1 ? (g.x1 + all[i1 + 1].x0) / 2 : box.x1;
    return { ...g, x0: Math.round(left), x1: Math.round(right), y0: box.y0, y1: box.y1, cut: true };
  };
  const ways = []; // every way to put the pieces, in order, into n groups
  const walk = (from, left, acc) => { if (ways.length > 400) return; if (!left) { if (from === units.length) ways.push(acc); return; } for (let to = from + 1; to <= units.length - left + 1; to++) walk(to, left - 1, [...acc, units.slice(from, to)]); };
  walk(0, n, []);
  if (!ways.length || ways.length > 400) return fitCount(units.map(u => ({ ...u, row: 0 })), n, m, W);
  let best = null, bs = -1; const seen = new Map();
  for (const way of ways) {
    let s = 0, from = 0; const gs = way.map((u, k) => cut(u, k, units));
    gs.forEach((g, k) => {
      const key = `${from},${from += way[k].length},${k}`;
      if (!seen.has(key)) { const c = crop(m, lab, W, g); seen.set(key, score(fromBitmap(c.bits, c.w, c.h), parts[k], lang)); }
      s += seen.get(key);
    });
    if (s > bs) { bs = s; best = gs; }
  }
  return best;
}

// Look-alike syllables: another consonant from the same family of shapes, or another vowel sign.
const SIGNS = { te: ['', '\u0C3E', '\u0C3F', '\u0C40', '\u0C41', '\u0C42', '\u0C46', '\u0C47', '\u0C48', '\u0C4A', '\u0C4B', '\u0C4C'], sa: ['', '\u093E', '\u093F', '\u0940', '\u0941', '\u0942', '\u0947', '\u0948', '\u094B', '\u094C'] };
export function rivalsOf(t, lang, set = []) {
  const out = new Set(), m = t.match(/^(.+?)([\u0C3E-\u0C4C\u093E-\u094C]?)([\u0C00-\u0C03\u0900-\u0903]?)$/u); if (!m) return [];
  const [, base, sign, mark] = m, head = [...base][0], rest = base.slice(head.length);
  for (const g of LOOKALIKES[lang]) if (g.includes(head)) for (const c of g) if (c !== head && (!(rest || sign) || /[\u0C15-\u0C39\u0915-\u0939]/.test(c))) out.add(c + rest + sign + mark);
  const consonant = /[\u0C15-\u0C39\u0915-\u0939]/.test(head);
  if (consonant) for (const s of SIGNS[lang]) if (s !== sign) out.add(base + s + mark);
  for (const x of set) if (x.length === 1 && x !== head && out.size < 14 && (consonant ? /[\u0C15-\u0C39\u0915-\u0939]/.test(x) : !rest && !sign)) out.add(x + rest + sign + mark);
  out.delete(t); return [...out].slice(0, 16);
}

// ---------- 4. Photo in, pixels out (browser only) ----------
export async function loadPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.decoding = 'async'; img.src = url; await img.decode(); // browsers turn the photo the right way up
    const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, c.width, c.height);
    return { canvas: c, data: x.getImageData(0, 0, c.width, c.height) };
  } finally { URL.revokeObjectURL(url); }
}
