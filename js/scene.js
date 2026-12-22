// The pictures: one world per language.
//   Telugu: a red doorstep where a muggu fills with coloured powder, watched by a gangireddu (festival bull calf).
//   Sanskrit: a lotus pond where petals open, watched by a hamsa (the swan of learning).
// One practice day adds one piece. Pieces per picture grow: 5, then 13, then 25.
const SIZES = [5, 13, 25];
export function stage(days) {
  let round = 0, left = Math.max(0, days);
  while (left >= (SIZES[round] || 25)) { left -= SIZES[round] || 25; round++; }
  return { round, done: left, size: SIZES[round] || 25 };
}

// ---------- muggu ----------
const DOTS = [];
for (let r = 0; r <= 3; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.abs(x) + Math.abs(y) === r) DOTS.push([x, y]);
const ring = ([x, y]) => Math.abs(x) + Math.abs(y);
DOTS.sort((a, b) => ring(a) - ring(b) || Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
const has = new Map(DOTS.map((d, i) => [d.join(), i]));
const SIDES = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const f = n => +n.toFixed(2);
function joinedAt(seed, a, b) {
  const mx = Math.abs(a[0] + b[0]), my = Math.abs(a[1] + b[1]), [p, q] = mx > my ? [mx, my] : [my, mx];
  if (q === 0 && p === 5) return true; // the four tips always join
  return !(p + q > 1 && (p * 7 + q * 13 + seed * 5) % 9 < 2);
}
function loop([x, y], joined) {
  if (!joined.some(Boolean)) return `M${f(x + .34)} ${f(y)}A.34 .34 0 1 1 ${f(x - .34)} ${f(y)}A.34 .34 0 1 1 ${f(x + .34)} ${f(y)}Z`;
  const pts = joined.map((j, k) => { const a = k * Math.PI / 2, R = j ? .5 : .34; return { x: x + Math.cos(a) * R, y: y + Math.sin(a) * R, inn: a + Math.PI / (j ? 4 : 2), out: a + (j ? 3 * Math.PI / 4 : Math.PI / 2), j }; });
  let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
  for (let k = 0; k < 4; k++) { const p = pts[k], q = pts[(k + 1) % 4], t = p.j && q.j ? .24 : p.j || q.j ? .26 : .19; d += `C${f(p.x + Math.cos(p.out) * t)} ${f(p.y + Math.sin(p.out) * t)} ${f(q.x - Math.cos(q.inn) * t)} ${f(q.y - Math.sin(q.inn) * t)} ${f(q.x)} ${f(q.y)}`; }
  return d + 'Z';
}
const POWDER = [['#ffc02e', '#e0367c', '#2aa7a0', '#ff7a2f'], ['#ff7a2f', '#ffc02e', '#e0367c', '#3f8fe0'], ['#e0367c', '#2aa7a0', '#ffc02e', '#8c5be0'], ['#2aa7a0', '#ff7a2f', '#3f8fe0', '#ffc02e']];
function muggu({ round, done, size }, fresh) {
  const R = SIZES.indexOf(size) + 1, dots = DOTS.slice(0, size), P = POWDER[round % POWDER.length];
  const path = (i, n) => loop(DOTS[i], SIDES.map(([dx, dy]) => { const o = [DOTS[i][0] + dx, DOTS[i][1] + dy], j = has.get(o.join()); return j !== undefined && j < n && joinedAt(round, DOTS[i], o); }));
  const v = R + .42;
  return `<svg class="art" viewBox="${-v} ${-v} ${2 * v} ${2 * v}" aria-hidden="true"><g fill="none" stroke="#fff" stroke-opacity=".26" stroke-width=".04">${dots.map((_, i) => `<path d="${path(i, size)}"/>`).join('')}</g>
  <g stroke="#fffaf5" stroke-width=".085" stroke-linejoin="round">${dots.slice(0, done).map((d, i) => `<path pathLength="1" class="${fresh && i === done - 1 ? 'new' : ''}" fill="${P[ring(d)]}" d="${path(i, done)}"/>`).join('')}</g>
  ${dots.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === done ? .09 : .065}" class="${i === done ? 'next' : ''}" fill="${i === done ? '#ffc02e' : '#fffaf5'}"/>`).join('')}</svg>`;
}

// ---------- lotus ----------
const LOTUS = [['#ffd3e1', '#ff9dbd', '#f2668f'], ['#ffffff', '#e4f1ff', '#bcd9f7'], ['#ffe9a8', '#ffd15c', '#f5a623'], ['#e3d4ff', '#bfa2f5', '#8d6be0']];
function lotus({ round, done, size }, fresh) {
  const R = SIZES.indexOf(size), C = LOTUS[round % LOTUS.length];
  const rings = [[5, 52, 25, 0], [8, 76, 25, 22.5], [12, 98, 23, 0]].slice(0, R + 1); // count, length, half width, turn
  const v = [62, 86, 108][R], out = []; let idx = 0;
  const parts = rings.map(([n, len, w, turn], k) => [...Array(n)].map((_, j) => {
    const i = idx++, on = i < done, d = `M0 -6C${w * 1.1} ${-len * .38} ${w} ${-len * .78} 0 ${-len}C${-w} ${-len * .78} ${-w * 1.1} ${-len * .38} 0 -6Z`;
    return `<g transform="rotate(${j * 360 / n + turn})"><g class="${on && fresh && i === done - 1 ? 'bloom' : i === done ? 'bud' : ''}"><path d="${d}" fill="${on ? C[k] : '#fff'}" fill-opacity="${on ? 1 : i === done ? .2 : .07}" stroke="${on ? '#7a2146' : '#fff'}" stroke-opacity="${on ? .28 : .42}" stroke-width="1.4"/>${on ? `<path d="M0 -14V${-len * .8}M0 -16Q${w * .4} ${-len * .5} ${w * .3} ${-len * .72}M0 -16Q${-w * .4} ${-len * .5} ${-w * .3} ${-len * .72}" fill="none" stroke="#7a2146" stroke-opacity=".17" stroke-width="1.4"/>` : ''}</g></g>`;
  }).join(''));
  for (let k = parts.length - 1; k >= 0; k--) out.push(parts[k]);
  const seeds = [...Array(7)].map((_, i) => i ? `<circle cx="${f(6.5 * Math.cos(i * 1.047))}" cy="${f(6.5 * Math.sin(i * 1.047))}" r="1.7"/>` : '<circle r="1.7"/>').join('');
  return `<svg class="art" viewBox="${-v} ${-v} ${2 * v} ${2 * v}" aria-hidden="true">${out.join('')}<circle r="12" fill="#ffc02e"/><g fill="#a86a00">${seeds}</g></svg>`;
}
export function picture(lang, days, { fresh = false } = {}) {
  let s = stage(days);
  if (fresh && s.done === 0 && days) { const p = stage(days - 1); s = { ...p, done: p.size }; } // just finished: show it whole
  return (lang === 'te' ? muggu : lotus)(s, fresh);
}
export const finished = (lang, days) => { const out = []; let n = 0; for (let r = 0; r < stage(days).round; r++) { const size = SIZES[r] || 25; n += size; out.push((lang === 'te' ? muggu : lotus)({ round: r, done: size, size })); } return out; };

// ---------- companions ----------
const eyes = (a, b, y, r) => `<g class="open"><g fill="#2b1512"><ellipse cx="${a}" cy="${y}" rx="${r}" ry="${r * 1.18}"/><ellipse cx="${b}" cy="${y}" rx="${r}" ry="${r * 1.18}"/></g><g fill="#fff"><circle cx="${a + r * .3}" cy="${y - r * .45}" r="${r * .34}"/><circle cx="${b + r * .3}" cy="${y - r * .45}" r="${r * .34}"/></g></g><g class="shut" fill="none" stroke="#2b1512" stroke-width="3.6" stroke-linecap="round"><path d="M${a - r} ${y + 2}q${r} -${r * 1.3} ${2 * r} 0M${b - r} ${y + 2}q${r} -${r * 1.3} ${2 * r} 0"/></g>`;
const bead = (n, fn, r, c) => [...Array(n)].map((_, i) => { const [x, y] = fn(i / (n - 1)); return `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c[i % c.length]}"/>`; }).join('');
const q = (a, b, c) => t => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1]];
const CALF = `<path d="M46 200C40 146 62 118 100 118s60 28 54 82z" fill="#f3dfc8"/>
<path d="M50 166C56 134 76 118 100 118s44 16 50 48l2 34h-28c-3-26-11-38-24-38s-21 12-24 38H48z" fill="#d6246e"/><path d="M50 166C56 134 76 118 100 118s44 16 50 48" fill="none" stroke="#ffc02e" stroke-width="6"/>
<g fill="#ffe9a8" stroke="#2aa7a0" stroke-width="3"><circle cx="64" cy="174" r="6"/><circle cx="136" cy="174" r="6"/></g>
<g class="head"><path d="M76 42C52 38 44 20 52 4c5 14 16 20 36 26z" fill="#c9a27c"/><path d="M124 42c24-4 32-22 24-38-5 14-16 20-36 26z" fill="#c9a27c"/><path d="M52 4c2 7 6 11 11 15l-10 6C48 18 48 11 52 4zM148 4c-2 7-6 11-11 15l10 6c5-7 5-14 1-21z" fill="#2aa7a0"/>
<path d="M64 62C44 48 22 52 10 66c12 18 38 18 56 10z" fill="#f3dfc8"/><path d="M136 62c20-14 42-10 54 4-12 18-38 18-56 10z" fill="#f3dfc8"/><path d="M56 66c-12-6-24-5-32 1 9 8 22 8 33 4zM144 66c12-6 24-5 32 1-9 8-22 8-33 4z" fill="#efaaa0"/>
<path d="M60 54c4-24 76-24 80 0 5 26-6 44-10 62-4 20-56 20-60 0-4-18-15-36-10-62z" fill="#fff6ea"/><path d="M124 42c10 3 15 8 16 12 5 26-6 44-10 62-3 13-26 18-42 14 26-6 40-40 36-88z" fill="#f3dfc8"/>
${eyes(78, 122, 80, 8.5)}<g fill="#f7a59a" opacity=".55"><ellipse cx="66" cy="98" rx="8" ry="5"/><ellipse cx="134" cy="98" rx="8" ry="5"/></g>
<ellipse cx="100" cy="118" rx="30" ry="18" fill="#efb6a8"/><g fill="#8a4a43"><ellipse cx="88" cy="113" rx="3.6" ry="5"/><ellipse cx="112" cy="113" rx="3.6" ry="5"/></g><path d="M90 125q10 7 20 0" fill="none" stroke="#8a4a43" stroke-width="3" stroke-linecap="round"/>
${bead(9, q([64, 48], [100, 78], [136, 48]), 4.4, ['#ffc02e', '#ff7a2f'])}<path d="M100 44l8 13-8 14-8-14z" fill="#d6246e" stroke="#ffc02e" stroke-width="3"/></g>
${bead(11, q([66, 134], [100, 188], [134, 134]), 6, ['#ff7a2f', '#ffc02e'])}`;
const SWAN = `<ellipse cx="104" cy="178" rx="88" ry="11" fill="#fff" opacity=".16"/><path d="M178 92c14 40-14 88-76 88-46 0-74-14-74-40 0-30 38-38 72-24 30 12 60 2 78-24z" fill="#fff"/><path d="M178 92c14 40-14 88-76 88-34 0-58-8-69-22 48 20 128 12 145-66z" fill="#d9ebf0"/>
<path d="M74 146c14-34 56-26 100-66 6 48-30 88-68 86-20-1-32-8-32-20z" fill="#f3fafb" stroke="#a9cdd6" stroke-width="3"/><path d="M96 150c24-2 48-14 64-38M104 160c20-2 40-12 54-32M92 138c22 0 42-10 60-28" fill="none" stroke="#a9cdd6" stroke-width="3" stroke-linecap="round"/>
<g class="head"><path d="M54 142C22 116 30 82 56 74s28-26 14-36" fill="none" stroke="#fff" stroke-width="25" stroke-linecap="round"/><circle cx="68" cy="38" r="21" fill="#fff"/><path d="M52 32C38 32 28 37 20 46c12 4 24 5 36 1z" fill="#ff8a3c"/><path d="M20 46c12 4 24 5 36 1l-3-6z" fill="#d9641c"/>
<g class="open"><ellipse cx="65" cy="33" rx="5.5" ry="6.5" fill="#12333a"/><circle cx="63.5" cy="30.5" r="2" fill="#fff"/></g><path class="shut" d="M58 35q7-9 14 0" fill="none" stroke="#12333a" stroke-width="3.6" stroke-linecap="round"/><ellipse cx="74" cy="46" rx="6" ry="4" fill="#ff9dbd" opacity=".7"/>
<path d="M70 18c-4-10 2-16 8-17-2 6 0 9 3 12 3-5 8-7 13-5-6 3-9 8-10 14z" fill="#ffc02e"/>${bead(7, q([34, 98], [44, 116], [60, 104]), 4.2, ['#ffc02e', '#f2668f'])}</g>`;
export const friend = (lang, cls = '') => `<svg class="friend ${lang} ${cls}" viewBox="0 0 200 200" aria-hidden="true">${lang === 'te' ? CALF : SWAN}</svg>`;
