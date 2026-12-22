// FSRS-6 scheduler with the published default parameters.
// Spec: https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm
const w = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
const DECAY = -w[20], FACTOR = 0.9 ** (1 / DECAY) - 1;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const DAY = 864e5;

export const AGAIN = 1, HARD = 2, GOOD = 3, EASY = 4;
export const recall = (days, s) => (1 + FACTOR * days / s) ** DECAY;
export const interval = (s, target = 0.9) => clamp(Math.round(s / FACTOR * (target ** (1 / DECAY) - 1)), 1, 3650);

const d0 = g => w[4] - Math.exp(w[5] * (g - 1)) + 1;
const nextD = (d, g) => clamp(w[7] * d0(4) + (1 - w[7]) * (d - w[6] * (g - 3) * (10 - d) / 9), 1, 10);

function nextS(d, s, r, g) {
  if (g === AGAIN) {
    const f = w[11] * d ** -w[12] * ((s + 1) ** w[13] - 1) * Math.exp(w[14] * (1 - r));
    return Math.min(f, s / Math.exp(w[17] * w[18]));
  }
  return s * (1 + Math.exp(w[8]) * (11 - d) * s ** -w[9] * (Math.exp(w[10] * (1 - r)) - 1) * (g === HARD ? w[15] : 1) * (g === EASY ? w[16] : 1));
}
const sameDayS = (s, g) => {
  let inc = Math.exp(w[17] * (g - 3 + w[18])) * s ** -w[19];
  if (g >= GOOD) inc = Math.max(1, inc);
  return s * inc;
};

const midnight = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };

// card: { s, d, due, last, n, lapses }. Returns the updated card.
export function review(card, grade, now = Date.now(), target = 0.9) {
  let s, d;
  if (!card || !card.n) { s = w[grade - 1]; d = clamp(d0(grade), 1, 10); }
  else {
    const days = Math.round((midnight(now) - midnight(card.last)) / DAY);
    s = days < 1 ? sameDayS(card.s, grade) : nextS(card.d, card.s, recall(days, card.s), grade);
    d = nextD(card.d, grade);
  }
  s = clamp(s, 0.001, 36500);
  const due = new Date(midnight(now)); due.setDate(due.getDate() + interval(s, target));
  return { s: +s.toFixed(4), d: +d.toFixed(4), due: due.getTime(), last: now, n: (card?.n || 0) + 1, lapses: (card?.lapses || 0) + (card?.n && grade === AGAIN ? 1 : 0) };
}
