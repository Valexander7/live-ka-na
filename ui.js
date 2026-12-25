const $ = id => document.getElementById(id), cv = $('cv'), c = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let store = { name: '', scores: {}, seen: {} };
try { store = Object.assign(store, JSON.parse(localStorage.getItem('live-ka-na-2') || '{}')); } catch {}
const mine = () => store.scores[nameId(store.name)]?.score || 0;
const save = () => { try { localStorage.setItem('live-ka-na-2', JSON.stringify(store)); } catch {} };

let g, W, H, box, tiles = [], bits = [], pops = [], chat = [], rings = [], shake = 0, flash = 0, shown = 0, tip = null, sound = true, last = 0;

const LINES = {
  singer: ['Ang galing!! 👏', 'Goosebumps 😭', 'Sana all may boses', 'Ang ganda ng song'],
  preacher: ['Amen! 🙏', 'Preach!!', 'Tamaan ako dun ah', 'Save ko to'],
  drummer: ['Lodi yung drummer 🥁', 'PALO!!', 'Ang lakas!', 'Idol!!'],
  crowd: ['Hi Mama, andyan ako! 👋', 'Ang daming tao!', 'Miss ko na kayo', 'Next week pupunta ako'],
  baby: ['HALA ANG CUTE 😍', 'Baby!!! ❤️', 'Kaninong baby yan?', 'Replay please'],
  lola: ['GO LOLA!!! 💃', 'Lola ko yan!!', 'Lola for the win', 'Sana ganyan ako pagtanda'],
  head: ['Kuya, ulo mo po', 'Sino yan??', 'Paupo po sa harap 😭'], thumb: ['Daliri ba yan?', 'Bakit pink??', 'Pa-check ng lens'],
  tablet: ['Tita, yung tablet po 😭', 'Nanonood ako ng tablet', 'Tita Baby is that you?'], gone: ['Nasaan na siya?', 'Hello? Anyone?', 'Umalis na po ata'],
  tilt: ['Lumilindol ba?', 'Sumakit leeg ko', 'Natumba si cam!'], sleep: ['Same, kuya 😴', 'Gisingin nyo po', 'Puyat si kuya'],
  idle: ['Naka-freeze ba?', 'Next po', '...', 'Refresh ko muna'],
};
const NAMES = ['Tita Baby', 'Kuya Jun', 'Ate Len', 'Lolo Ben', 'Mommy Joy', 'Bong', 'Ate Weng', 'Jepoy'];
const NAMECOL = ['#ffd23f', '#7fe3ff', '#ff9ac2', '#a5f0a0'];

// ---------- sound ----------
let ac, out, beat = 0, beatN = 0;
function wake() {
  if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .5; const k = ac.createDynamicsCompressor(); out.connect(k); k.connect(ac.destination); } catch {}
  if (ac?.state === 'suspended') ac.resume();
}
function note(f, d = .15, type = 'triangle', v = .2, at = 0, to = f) {
  if (!ac || !sound) return; const t = ac.currentTime + at, o = ac.createOscillator(), a = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(a); a.connect(out); o.start(t); o.stop(t + d);
}
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26], hz = n => 392 * 2 ** (SCALE[Math.min(n, 11)] / 12);
function groove() { // a small beat that gets busier with the combo
  if (!ac || !sound || !g.started || g.over || document.hidden) { beat = 0; return; }
  if (!beat || beat < ac.currentTime - .3) beat = ac.currentTime + .05;
  while (beat < ac.currentTime + .12) {
    const at = beat - ac.currentTime, n = beatN++;
    if (n % 4 === 0) note(120, .13, 'sine', .35, at, 45);
    if (g.combo > 1 && n % 2) note(5200, .03, 'square', .018, at);
    if (g.combo > 3 && n % 8 === 4) note(240, .09, 'sawtooth', .07, at, 120);
    if (n % 4 !== 1) note([98, 98, 131, 147][(n >> 4) % 4], .11, 'triangle', .13, at);
    beat += 60 / (104 + Math.min(40, g.done * .5)) / 4;
  }
}
const buzz = m => { try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(m); } catch {} };

// ---------- layout ----------
function size() {
  const d = Math.min(3, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); place();
}
function place() {
  const rows = g.cams.length / 3, wide = W > H * 1.05, top = 104, q = 9; tiles = [];
  const lay = (x, y, w, h) => { const tw = (w - q * 2) / 3, th = Math.min((h - q * (rows - 1)) / rows, tw * 1.12); g.cams.forEach((_, i) => tiles.push({ x: x + (i % 3) * (tw + q), y: y + Math.floor(i / 3) * (th + q), w: tw, h: th })); tiles.gap = q; };
  if (wide) {
    const h = H - top - 24, gw = Math.min(W * .46, h * .95), pw = Math.min(W - gw - 60, h * 1.1), x0 = (W - pw - gw - 24) / 2;
    box = { x: x0, y: top, w: pw, h: Math.min(h - 50, pw * .66) }; box.tip = box.y + box.h + 30; lay(x0 + pw + 24, top + 4, gw, h);
  } else {
    const w = Math.min(W - 28, 480), x = (W - w) / 2, room = H - top, ph = Math.min(w * .52, room * .3);
    box = { x, y: top, w, h: ph, tip: top + ph + 21 }; lay(x + 4, top + ph + 43, w - 8, room - ph - 43 - 18);
  }
}

// ---------- effects ----------
const COL = ['#ffd23f', '#ff5fa2', '#59e0ff', '#8fe388', '#fff'];
function burst(x, y, n, pow = 1, cols = COL) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = (80 + Math.random() * 330) * pow; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130, r: 4 + Math.random() * 6, a, l: .7 + Math.random() * .6, f: cols[i % cols.length] }); } }
function text(s, x, y, z, f = '#fff', line = '#241a3d', font = 'Titan One', al = 'center') {
  c.font = `400 ${z}px '${font}', system-ui`; c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (line) { c.strokeStyle = line; c.lineWidth = Math.max(4, z * .2); c.strokeText(s, x, y); } c.fillStyle = f; c.fillText(s, x, y);
}
const pop = (s, x, y, z, f, l = .9) => pops.push({ s, x, y, z, f, l, m: l });
function hint(id, s, hold = 3.2, again = 2) { if ((store.seen[id] || 0) >= again) return; store.seen[id] = (store.seen[id] || 0) + 1; tip = { s, l: hold }; save(); }
function comment(kind) { const a = LINES[kind] || LINES.idle; let s; do s = pick(a, Math.random); while (a.length > 1 && s === chat[0]?.s); chat.unshift({ who: pick(NAMES, Math.random), s, col: pick(NAMECOL, Math.random), l: 4.5, t: 0 }); chat.length = Math.min(chat.length, 3); }
const WORDS = ['', '', 'Nice!', 'Great!', 'Ang galing!', 'Grabe!', 'Lupet!', 'Lodi!', 'Unreal!'];

function events() {
  for (const e of g.ev.splice(0)) {
    const b = tiles[e.i] || tiles[0], mx = b.x + b.w / 2, my = b.y + b.h / 2, px = box.x + box.w / 2, py = box.y + box.h / 2;
    if (e.type === 'blast') {
      const big = e.n >= 5, two = SET[e.kind];
      e.set.forEach((j, k) => { const q = tiles[j]; if (q) { burst(q.x + q.w / 2, q.y + q.h / 2, 10 + e.n * 4, .8 + e.n * .12, [two[1], '#fff', '#ffd23f']); rings.push({ ...q, l: .35, f: two[1] }); } note(hz(Math.min(11, k + Math.min(6, e.combo))), .2, 'triangle', .2, k * .05); });
      e.saved.forEach(j => { const q = tiles[j]; if (q) { burst(q.x + q.w / 2, q.y + q.h / 2, 16, 1, ['#8fe388', '#fff']); pop('Saved!', q.x + q.w / 2, q.y + q.h / 2, 20, '#8fe388'); } });
      if (e.n > 1) note(70, .22, 'sine', .4, 0, 38);
      pop('+' + e.pts.toLocaleString('en'), mx, my - 6, Math.min(48, 20 + e.n * 5), '#ffd23f');
      if (e.n > 1) { shake = Math.min(16, 2 + e.n * 2 + e.combo * .4); flash = big ? .9 : .4; buzz(big ? [20, 30, 50] : 10 + e.n * 4); }
      const word = big ? 'NAG-VIRAL!' : e.sakto && e.n > 1 ? 'SAKTO! x2' : e.combo > 1 ? WORDS[Math.min(e.combo, 8)] : '';
      if (word) pop(word, px, py, Math.min(big ? 56 : 44, box.w * .14), big ? '#ffd23f' : '#fff', big ? 1.4 : .9);
      if (big) { burst(px, py, 90, 1.6); [2, 4, 6, 8, 11].forEach((k, i) => note(hz(k), .3, 'square', .06, .15 + i * .07)); }
      if (e.n > 1) { comment(e.kind); hint('wait', 'More stars, more points. Dare to wait?', 4, 1); }
      else hint('one', 'Only one! Match 2 or more.', 2.5, 2);
    } else if (e.type === 'star') { note(1250, .05, 'sine', .035);
    } else if (e.type === 'hot') { note(1700, .06, 'square', .035); note(1700, .06, 'square', .035, .1); hint('hot', 'Flashing = double points, but it is about to spoil!', 4, 2);
    } else if (e.type === 'spoil') { shake = Math.max(shake, 8); note(190, .3, 'sawtooth', .14, 0, 70); buzz(35); pop('Ay!', mx, my, 28, '#ffb3b3'); comment(g.cams[e.i].bad); hint('spoil', 'Spoiled! Blast beside it to clear it.', 4, 2);
    } else if (e.type === 'no') { note(170, .08, 'square', .06); hint('no', 'Blast a camera beside it to clear it.', 2.5, 3);
    } else if (e.type === 'grow') { place(); pop('MORE CAMERAS!', W / 2, tiles.at(-2).y + tiles.at(-2).h / 2, 28, '#8fe388', 1.5); note(523, .1, 'square', .07); note(784, .2, 'square', .07, .1);
    } else if (e.type === 'over') { shake = 16; tip = null; note(220, .9, 'sawtooth', .2, 0, 45); buzz([60, 40, 90]); setTimeout(card, 1900, g); }
  }
}
function card(of) {
  if (of !== g) return; const top = g.score > mine();
  $('why').textContent = 'Too many spoiled shots. Everyone left!';
  $('new').textContent = top && g.score ? 'New best!' : ''; $('pts').textContent = g.score.toLocaleString('en');
  $('sub').textContent = `Biggest blast ${g.big}, best combo x${g.best}`; $('over').hidden = false;
  if (store.name) { bank(); $('re').focus({ preventScroll: true }); } else askName();
}
// ---------- team scoreboard ----------
function askName() { $('who').hidden = false; $('swap').hidden = true; $('nick').value = ''; paint(rows()); $('note').textContent = g.banked ? 'Who plays next?' : 'Add your nickname to join the scores.'; }
const rows = () => Object.entries(store.scores).map(([id, e]) => ({ id, ...e })).sort((a, b) => b.score - a.score);
function paint(all) {
  const me = nameId(store.name), at = all.findIndex(e => e.id === me), show = all.slice(0, 5).map((e, i) => [e, i]);
  if (at > 4) show[4] = [all[at], at];
  $('list').replaceChildren(...show.map(([e, i]) => { const li = document.createElement('li'), b = document.createElement('b'), n = document.createElement('span'), s = document.createElement('i'); b.textContent = i + 1; n.textContent = e.name; s.textContent = e.score.toLocaleString('en'); if (store.name && e.id === me) li.className = 'me'; li.append(b, n, s); return li; }));
}
async function bank() { // keep this run's score, then share it with the team
  const of = g, id = nameId(store.name), old = store.scores[id];
  const fresh = !g.banked; g.banked = true; // one round belongs to one player
  if (fresh && g.score > (old?.score || 0)) store.scores[id] = { name: store.name, score: g.score, combo: g.best, sent: false };
  save(); $('who').hidden = true; $('swap').hidden = false; $('swap').textContent = `Playing as ${store.name}. Change player`; paint(rows());
  if (!BOARD.project) { $('note').textContent = fresh ? 'Scores on this phone' : `${store.name} plays next!`; return; }
  $('note').textContent = 'Getting team scores...';
  try {
    for (const e of Object.values(store.scores)) if (!e.sent && e.score) { await sendScore(e); e.sent = true; }
    const all = await topScores();
    for (const [k, e] of Object.entries(store.scores)) e.sent = all.length >= 100 || (all.find(a => a.id === k)?.score || 0) >= e.score; // retry any score that did not land
    save(); if (of !== g) return; paint(all); $('note').textContent = fresh ? 'Team scores' : `${store.name} plays next!`;
  } catch { if (of === g) $('note').textContent = 'No connection. Your score is saved here and will be sent next time.'; }
}
$('who').onsubmit = e => { e.preventDefault(); const n = cleanName($('nick').value); if (!n) { $('note').textContent = 'Type a nickname first. Letters and numbers only.'; return; } store.name = n; $('nick').blur(); bank(); };
$('swap').onclick = () => { store.name = ''; askName(); $('nick').focus(); };
function reset() { g = newGame(); bits = []; pops = []; chat = []; rings = []; tip = null; shown = 0; flash = shake = 0; $('over').hidden = true; size(); }

// ---------- draw ----------
const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
function tag(s, x, y, f, ink = '#fff') { c.font = "400 13px 'Titan One', system-ui"; const w = c.measureText(s).width + 16; c.fillStyle = f; rr(x, y, w, 22, 7); c.fill(); c.fillStyle = ink; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(s, x + 8, y + 12); return w; }
function draw(t, dt) {
  const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, g.combo > 4 ? '#7a2467' : '#33235c'); bg.addColorStop(1, '#1b1230'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.save(); if (!calm && shake > .3) c.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake *= .88;
  shown += (g.score - shown) * Math.min(1, dt * 12); if (g.score - shown < 1) shown = g.score;
  text(Math.round(shown).toLocaleString('en'), W / 2, 36, 40);
  text('Best ' + Math.max(mine(), g.score).toLocaleString('en'), 14, 34, 13, '#cbbcf0', null, 'Titan One', 'left');
  const right = Math.max(box.x + box.w, tiles[2].x + tiles[2].w), bx = box.x + 74, bw = right - bx, m = g.mood, low = m < .3;
  text('Viewers', box.x, 82, 15, low ? '#ff8d9e' : '#fff', null, 'Titan One', 'left');
  c.fillStyle = '#ffffff24'; rr(bx, 74, bw, 16, 8); c.fill(); if (m > .01) { c.fillStyle = low ? (Math.sin(t * 14) > 0 ? '#ff5470' : '#ff9aaa') : m < .6 ? '#ffb13d' : '#5fe08a'; rr(bx, 74, Math.max(16, bw * m), 16, 8); c.fill(); }

  // what the viewers see: the last blast, split between its cameras
  const { x, y, w, h } = box, q = g.last, n = q ? Math.min(4, q.n) : 1;
  c.save(); rr(x, y, w, h, 16); c.clip();
  for (let i = 0; i < n; i++) shot(c, { kind: q?.kind || 'preacher', state: q && q.age < 3 ? 'good' : 'idle', age: 9 }, x + i * w / n, y, w / n - (i < n - 1 ? 4 : 0), h, 0, t + i * .35);
  if (q && q.age < 2.5) for (let i = 0; i < 7; i++) { const p = (t * .9 + i / 7) % 1; c.globalAlpha = 1 - p; glyph(c, '♥', x + w - 22 - (i % 3) * 14 + Math.sin(p * 8 + i) * 7, y + h - 10 - p * h * .8, 17 + (i % 3) * 5, ['#ff5470', '#ffd23f', '#fff'][i % 3]); }
  c.globalAlpha = 1; c.restore();
  chat.forEach((k, i) => { k.t += dt; k.l -= dt; const cy = y + h - 20 - i * 25; c.globalAlpha = Math.max(0, Math.min(1, k.l * 2, k.t * 8) * (1 - i * .25)); c.font = '900 13px Nunito, system-ui'; const nw = c.measureText(k.who + '  ').width, tw = nw + c.measureText(k.s).width; c.fillStyle = '#120b24b8'; rr(x + 10, cy - 11, Math.min(tw + 18, w - 20), 22, 11); c.fill(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = k.col; c.fillText(k.who, x + 19, cy + 1); c.fillStyle = '#fff'; c.fillText(k.s, x + 19 + nw, cy + 1); c.globalAlpha = 1; });
  chat = chat.filter(k => k.l > 0);
  if (flash > .02) { c.globalAlpha = flash * .8; c.fillStyle = '#fff'; rr(x, y, w, h, 16); c.fill(); c.globalAlpha = 1; flash *= .82; }
  if (g.over) {
    c.save(); rr(x, y, w, h, 16); c.clip(); ['#e8e8e8', '#f2d43d', '#3fc6d9', '#4fc265', '#d050c0', '#e0404f', '#3d55d6'].forEach((f, i) => { c.fillStyle = f; c.fillRect(x + i * w / 7, y, w / 7 + 1, h); }); c.restore();
    c.fillStyle = '#120b24'; rr(x + w * .14, y + h / 2 - 30, w * .72, 60, 14); c.fill(); text('OFF AIR', x + w / 2, y + h / 2 + 2, Math.min(40, w * .12), '#fff', null);
  }
  c.lineWidth = 5; c.strokeStyle = g.over ? '#6b5b8f' : '#ed2e55'; rr(x, y, w, h, 16); c.stroke();
  if (!g.over) { const tw = tag('● LIVE', x + 11, y + 11, '#ed2e55'); if (g.combo > 1) { tag('Combo x' + g.combo, x + 17 + tw, y + 11, '#ffd23f', '#241a3d'); c.fillStyle = '#ffd23f'; c.fillRect(x + 21 + tw, y + 36, 76 * Math.max(0, g.comboT / T.combo(g.done)), 4); } }

  // colour under the tiles joins cameras that will blast together
  const grown = k => Math.min(1, k.age / .22);
  g.cams.forEach((k, i) => { const b = tiles[i]; if (!b || k.state !== 'good') return; c.fillStyle = SET[k.kind][1];
    const o = 5, join = j => g.cams[j]?.state === 'good' && g.cams[j].kind === k.kind;
    if (i % 3 < 2 && join(i + 1)) { c.fillRect(b.x + b.w / 2, b.y - o, b.w + tiles.gap, b.h + o * 2); rr(b.x - o, b.y - o, b.w + o * 2, b.h + o * 2, 15); c.fill(); rr(tiles[i + 1].x - o, b.y - o, b.w + o * 2, b.h + o * 2, 15); c.fill(); }
    if (join(i + 3)) { c.fillRect(b.x - o, b.y + b.h / 2, b.w + o * 2, b.h + tiles.gap); rr(b.x - o, b.y - o, b.w + o * 2, b.h + o * 2, 15); c.fill(); rr(b.x - o, tiles[i + 3].y - o, b.w + o * 2, b.h + o * 2, 15); c.fill(); } });
  g.cams.forEach((k, i) => {
    const b = tiles[i]; if (!b) return; const s = stars(k), f = hot(k), z = calm ? 1 : .3 + .7 * grown(k) + (grown(k) < 1 ? .12 * Math.sin(grown(k) * 3.1) : 0);
    c.save(); c.translate(b.x + b.w / 2 + (f && !calm ? Math.sin(t * 60 + i) * 1.8 : 0), b.y + b.h / 2); c.scale(z, z); c.translate(-b.x - b.w / 2, -b.y - b.h / 2);
    shot(c, k.state === 'bad' ? k : { ...k, state: s > 1 ? 'good' : 'idle' }, b.x, b.y, b.w, b.h, 11, t * (s === 3 ? 1.5 : 1) + i);
    if (k.state === 'bad') { c.fillStyle = '#120b2466'; rr(b.x, b.y, b.w, b.h, 11); c.fill(); c.strokeStyle = '#8b7bb0'; c.lineWidth = 3; c.stroke(); text('✕', b.x + 15, b.y + 16, 17, '#fff'); }
    else {
      if (f) { const on = Math.sin(t * 18) > 0; rr(b.x, b.y, b.w, b.h, 11); if (on) { c.fillStyle = '#ffffff40'; c.fill(); } c.strokeStyle = on ? '#fff' : '#ff2d50'; c.lineWidth = 5; c.stroke(); }
      c.fillStyle = '#120b24a0'; const sw = 52; rr(b.x + b.w / 2 - sw / 2, b.y + b.h - 22, sw, 18, 9); c.fill();
      for (let j = 0; j < 3; j++) glyph(c, '★', b.x + b.w / 2 + (j - 1) * 15, b.y + b.h - 12, 15, j < s ? '#ffd23f' : '#ffffff38');
    }
    c.restore();
  });
  rings = rings.filter(r => (r.l -= dt) > 0); for (const r of rings) { const p = 1 - r.l / .35; c.globalAlpha = 1 - p; c.strokeStyle = r.f; c.lineWidth = 9 * (1 - p) + 1; rr(r.x - p * 22, r.y - p * 22, r.w + p * 44, r.h + p * 44, 16); c.stroke(); c.globalAlpha = 1; }

  if (!g.started) tip = { s: 'Tap matching cameras that touch!', l: 1 };
  if (tip) { c.globalAlpha = Math.min(1, tip.l * 3); let z = 20; c.font = `400 ${z}px 'Titan One', system-ui`; z *= Math.min(1, (box.w - 4) / c.measureText(tip.s).width); text(tip.s, x + w / 2, box.tip, z, '#ffd23f', null); c.globalAlpha = 1; if ((tip.l -= dt) <= 0) tip = null; }
  if (!g.started) { const b = tiles[3], p = Math.abs(Math.sin(t * 3)); c.save(); c.translate(b.x + b.w + tiles.gap / 2, b.y + b.h * .5 + p * 10); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 10 + (1 - p) * 20, 0, 7); c.stroke(); c.font = '44px system-ui'; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText('👆', 3, -4); c.restore(); }

  bits = bits.filter(b => (b.l -= dt) > 0); for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 620 * dt; b.a += dt * 7; c.save(); c.globalAlpha = Math.min(1, b.l * 2.5); c.translate(b.x, b.y); c.rotate(b.a); c.fillStyle = b.f; c.fillRect(-b.r / 2, -b.r / 2, b.r, b.r); c.restore(); }
  pops = pops.filter(p => (p.l -= dt) > 0); for (const p of pops) { const a = p.m - p.l, k = a < .12 ? .4 + a / .12 * .75 : 1.15 - Math.min(.15, (a - .12) * 1.2); c.save(); c.globalAlpha = Math.min(1, p.l * 3); c.translate(p.x, p.y - a * 26); c.scale(k, k); text(p.s, 0, 0, p.z, p.f); c.restore(); }
  c.restore();
}
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  if (!document.hidden || window.testing) step(g, dt);
  events(); groove(); draw(now / 1000, dt); requestAnimationFrame(frame);
}
function press(i) { wake(); if (!g.over && tiles[i] && g.cams[i].age > .12) { tap(g, i); events(); } }
cv.addEventListener('pointerdown', e => { e.preventDefault(); wake(); const o = 4, i = tiles.findIndex(b => e.clientX >= b.x - o && e.clientX <= b.x + b.w + o && e.clientY >= b.y - o && e.clientY <= b.y + b.h + o); if (i >= 0) press(i); });
$('snd').onclick = () => { sound = !sound; wake(); $('snd').textContent = sound ? 'Sound on' : 'Sound off'; };
$('re').onclick = () => { wake(); reset(); };
addEventListener('resize', () => size());
reset(); requestAnimationFrame(frame);
