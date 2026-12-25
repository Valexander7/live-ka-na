// Pure rules for Live Ka Na! No drawing here, so a bot can play it.
// 3 columns of cameras. Tap one: it and every touching camera with the same subject go live together.
// Waiting earns stars, but a shot left too long is spoiled. Blasts clear spoiled shots beside them.
const GOOD = ['singer', 'preacher', 'drummer', 'lola', 'baby', 'crowd'];
const BAD = ['head', 'thumb', 'tablet', 'gone', 'tilt', 'sleep'];
const COLS = 3;
const T = {
  life: n => Math.max(2.6, 17 - n * .075),
  kinds: n => n < 12 ? 3 : n < 55 ? 4 : n < 120 ? 5 : 6,
  rows: n => n < 20 ? 3 : 4,
  combo: n => Math.max(2.2, 4 - n * .015),
  cheer: n => Math.max(.3, 1 - n * .004),
  hurt: n => n < 10 ? .06 : .1,
};
const pick = (a, r) => a[Math.floor(r() * a.length)];
const stars = c => c.state !== 'good' ? 0 : c.p < .34 ? 1 : c.p < .68 ? 2 : 3;
const hot = c => c.state === 'good' && c.p > .78;

function fresh(g, kind) {
  return { kind: kind || GOOD[Math.floor(g.r() * T.kinds(g.done))], state: 'good', bad: null, p: 0, life: T.life(g.done) * (.75 + g.r() * .55), age: 0 };
}
function newGame(r = Math.random) {
  const g = { r, t: 0, started: false, over: null, cams: [], mood: .75, score: 0, combo: 0, comboT: 0, best: 0, done: 0, big: 0, ev: [], last: null };
  'singer drummer preacher singer singer drummer preacher preacher drummer'.split(' ').forEach((k, i) => { const c = fresh(g, k); c.p = [.4, .1, .2, .4, .4, .15, .05, .2, .1][i]; g.cams.push(c); });
  return g;
}
const near = (g, i) => [i % COLS ? i - 1 : -1, i % COLS < COLS - 1 ? i + 1 : -1, i - COLS, i + COLS].filter(j => j >= 0 && j < g.cams.length);
function group(g, i) {
  const k = g.cams[i]; if (!k || k.state !== 'good') return [];
  const seen = [i]; for (const a of seen) for (const b of near(g, a)) if (!seen.includes(b) && g.cams[b].state === 'good' && g.cams[b].kind === k.kind) seen.push(b);
  return seen;
}
const say = (g, type, i, more) => g.ev.push({ type, i, ...more });

function tap(g, i) {
  if (g.over) return false;
  const set = group(g, i);
  if (!set.length) { say(g, 'no', i); return false; }
  g.started = true;
  const n = set.length, kind = g.cams[i].kind, st = set.reduce((s, j) => s + stars(g.cams[j]), 0), sakto = set.some(j => hot(g.cams[j]));
  if (n > 1) { g.combo++; g.comboT = T.combo(g.done); g.best = Math.max(g.best, g.combo); } else g.combo = 0;
  const mult = Math.min(10, Math.max(1, g.combo));
  const pts = n === 1 ? st : 5 * st * (n - 1) * mult * (sakto ? 2 : 1);
  const saved = [...new Set(set.flatMap(j => near(g, j)))].filter(j => g.cams[j].state === 'bad');
  g.score += pts; g.done++; g.big = Math.max(g.big, n); g.last = { kind, n, age: 0 };
  if (n > 1) g.mood = Math.min(1, g.mood + (.018 * n + (sakto ? .02 : 0) + saved.length * .03) * T.cheer(g.done));
  else if (g.done > 10) g.mood = Math.max(.01, g.mood - .035); // lone shots bore the viewers, so mashing does not work
  say(g, 'blast', i, { set, saved, kind, pts, n, sakto, combo: g.combo });
  const rows = g.cams.length / COLS;
  set.concat(saved).forEach(j => { // new cameras often match a neighbour, so there is nearly always a pair to find
    const by = near(g, j).filter(x => g.cams[x].state === 'good' && !set.includes(x));
    g.cams[j] = fresh(g, by.length && g.r() < .3 ? g.cams[pick(by, g.r)].kind : null);
  });
  if (!g.cams.some((c, j) => group(g, j).length > 1)) { const j = set[0], b = near(g, j).find(x => g.cams[x].state === 'good'); if (b >= 0) g.cams[j].kind = g.cams[b].kind; }
  while (g.cams.length / COLS < T.rows(g.done)) g.cams.push(fresh(g));
  if (g.cams.length / COLS > rows) say(g, 'grow', g.cams.length - 1);
  return true;
}

function step(g, dt) {
  g.t += dt; g.cams.forEach(c => c.age += dt); if (g.last) g.last.age += dt;
  if (g.over || !g.started) return;
  if (g.combo && (g.comboT -= dt) <= 0) { g.combo = 0; say(g, 'cold'); }
  g.cams.forEach((c, i) => {
    if (g.over || c.state !== 'good') return;
    const was = stars(c), w = hot(c); c.p += dt / c.life;
    if (c.p >= 1) {
      Object.assign(c, { state: 'bad', bad: pick(BAD, g.r), age: 0 }); say(g, 'spoil', i);
      if ((g.mood -= T.hurt(g.done)) <= 0) { g.mood = 0; g.over = { i }; say(g, 'over', i); }
    } else if (stars(c) > was) say(g, 'star', i); else if (hot(c) && !w) say(g, 'hot', i);
  });
  // a board with no good shot left cannot be saved by tapping, so end it
  if (!g.over && !g.cams.some(c => c.state === 'good')) { g.mood = 0; g.over = { i: 0 }; say(g, 'over', 0); }
}
if (typeof module !== 'undefined') module.exports = { newGame, tap, step, group, stars, hot };
