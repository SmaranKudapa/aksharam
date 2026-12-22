// Draws a muggu (kolam): a grid of dots with one line looping around them.
// Every practiced day is one dot. Neighbouring days join; the rest stay bare dots.

const N = 7, MID = 3;
// Diamond of 25 dots, centre first, then outward ring by ring.
export const DOTS = [];
for (let r = 0; r <= MID; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.abs(x) + Math.abs(y) === r) DOTS.push([x, y]);
DOTS.sort((a, b) => (Math.abs(a[0]) + Math.abs(a[1])) - (Math.abs(b[0]) + Math.abs(b[1])) || Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
export const SIZE = DOTS.length;
const has = new Map(DOTS.map((d, i) => [d.join(), i]));

// Which neighbours the line crosses between. Symmetric in all four directions; changes with every muggu.
function open(seed, a, b) {
  const mx = Math.abs(a[0] + b[0]), my = Math.abs(a[1] + b[1]);
  const [p, q] = mx > my ? [mx, my] : [my, mx];
  const h = (p * 7 + q * 13 + seed * 5) % 9;
  return !(p + q > 1 && h < 2);
}

const f = n => +n.toFixed(2);
// Closed curve around one dot. Joined sides reach the shared midpoint at 45 degrees; free sides bend round.
function loop([x, y], joined) {
  const pts = [];
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), R = joined[k] ? 0.5 : 0.34;
    const inn = joined[k] ? a + Math.PI / 4 : a + Math.PI / 2, out = joined[k] ? a + 3 * Math.PI / 4 : a + Math.PI / 2;
    pts.push({ x: x + c * R, y: y + s * R, inn, out, j: joined[k] });
  }
  if (!joined.some(Boolean)) return `M${f(x + .34)} ${f(y)}A.34 .34 0 1 1 ${f(x - .34)} ${f(y)}A.34 .34 0 1 1 ${f(x + .34)} ${f(y)}Z`;
  let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
  for (let k = 0; k < 4; k++) {
    const p = pts[k], q = pts[(k + 1) % 4], t = p.j && q.j ? .24 : p.j || q.j ? .26 : .19;
    d += `C${f(p.x + Math.cos(p.out) * t)} ${f(p.y + Math.sin(p.out) * t)} ${f(q.x - Math.cos(q.inn) * t)} ${f(q.y - Math.sin(q.inn) * t)} ${f(q.x)} ${f(q.y)}`;
  }
  return d + 'Z';
}
const SIDES = [[1, 0], [0, 1], [-1, 0], [0, -1]];

export function muggu(days, { ghost = true, fresh = false } = {}) {
  const round = Math.floor(Math.max(0, days - (fresh ? 1 : 0)) / SIZE), done = Math.min(SIZE, days - round * SIZE);
  const path = (i, n) => loop(DOTS[i], SIDES.map(([dx, dy]) => {
    const o = [DOTS[i][0] + dx, DOTS[i][1] + dy], j = has.get(o.join());
    return j !== undefined && j < n && open(round, DOTS[i], o);
  }));
  const g = ghost ? DOTS.map((_, i) => `<path d="${path(i, SIZE)}"/>`).join('') : '';
  const live = DOTS.slice(0, done).map((_, i) => `<path pathLength="1"${fresh && i === done - 1 ? ' class="new"' : ''} d="${path(i, done)}"/>`).join('');
  const dots = DOTS.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i < done ? .075 : .055}"${i < done ? ' class="on"' : i === done ? ' class="next"' : ''}/>`).join('');
  const label = `Muggu number ${round + 1}: ${done} of ${SIZE} dots joined`;
  return { round, done, svg: `<svg class="muggu" viewBox="-3.6 -3.6 7.2 7.2" role="img" aria-label="${label}"><g class="ghost">${g}</g><g class="live">${live}</g><g class="dots">${dots}</g></svg>` };
}
