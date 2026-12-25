// Draws what each camera sees, in a 160 x 100 picture.
const SET = { singer: ['#5b2a86', '#8d44c9'], preacher: ['#17608c', '#2fa4dd'], drummer: ['#8f1f30', '#e8414e'], crowd: ['#a35a12', '#ee9a2e'], baby: ['#c94f86', '#ff9cc4'], lola: ['#2b7a4b', '#4fc47c'] };
const SKIN = ['#c98d62', '#b87a4f', '#dba67c', '#a96d45'];

function person(c, o) {
  const { x, y, s = 1, skin = SKIN[0], hair = '#2a1a14', shirt = '#fff', mouth = 0, L = .5, R = .5, tilt = 0, style = 'short', shut = 0, held = null } = o;
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(tilt);
  c.lineCap = 'round'; c.lineJoin = 'round';
  const arm = (side, a) => { // a: 0 = down, 1 = straight up
    const ang = Math.PI / 2 - a * Math.PI, ex = side * (17 + Math.cos(ang) * 17), ey = -26 + Math.sin(ang) * 21;
    c.strokeStyle = shirt; c.lineWidth = 9; c.beginPath(); c.moveTo(side * 14, -27); c.lineTo(side * 18 + (ex - side * 18) * .55, -26 + (ey + 26) * .55); c.stroke();
    c.strokeStyle = skin; c.lineWidth = 6.5; c.beginPath(); c.moveTo(side * 18 + (ex - side * 18) * .6, -26 + (ey + 26) * .6); c.lineTo(ex, ey); c.stroke();
    c.fillStyle = skin; c.beginPath(); c.arc(ex, ey, 4.6, 0, 7); c.fill();
    return [ex, ey];
  };
  if (style === 'long') { c.fillStyle = hair; c.beginPath(); c.roundRect(-16, -62, 32, 36, 13); c.fill(); }
  c.fillStyle = shirt; c.beginPath(); c.roundRect(-18, -33, 36, 50, [13, 13, 0, 0]); c.fill();
  c.fillStyle = skin; c.fillRect(-4.5, -39, 9, 9);
  const hl = arm(-1, L), hr = arm(1, R);
  c.fillStyle = skin; c.beginPath(); c.roundRect(-13, -62, 26, 27, 12); c.fill();
  c.beginPath(); c.arc(-13, -48, 3, 0, 7); c.arc(13, -48, 3, 0, 7); c.fill();
  c.fillStyle = hair;
  if (style === 'bun') { c.beginPath(); c.arc(0, -67, 6.5, 0, 7); c.fill(); }
  if (style === 'baby') { c.strokeStyle = hair; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -61); c.quadraticCurveTo(1, -70, 6, -67); c.stroke(); }
  else { c.beginPath(); c.moveTo(-14, -50); c.quadraticCurveTo(-16, -66, 0, -66); c.quadraticCurveTo(16, -66, 14, -50); c.quadraticCurveTo(9, -58, 0, -57); c.quadraticCurveTo(-9, -58, -14, -50); c.fill(); }
  c.fillStyle = c.strokeStyle = '#2b1710'; c.lineWidth = 1.8;
  for (const e of [-5.5, 5.5]) {
    c.beginPath();
    if (shut) c.arc(e, -49, 2.6, shut > 0 ? Math.PI : 0, shut > 0 ? 0 : Math.PI), c.stroke();
    else c.arc(e, -49, 1.9, 0, 7), c.fill();
  }
  if (style === 'bun') { c.lineWidth = 1.2; c.beginPath(); c.arc(-5.5, -49, 4.3, 0, 7); c.moveTo(9.8, -49); c.arc(5.5, -49, 4.3, 0, 7); c.stroke(); }
  c.fillStyle = '#ff8f8f55'; c.beginPath(); c.arc(-8.6, -43.5, 2.7, 0, 7); c.arc(8.6, -43.5, 2.7, 0, 7); c.fill();
  if (mouth > .1) { c.fillStyle = '#7a1f28'; c.beginPath(); c.ellipse(0, -41.5, 3.2 + mouth * 1.5, 1.2 + mouth * 3.4, 0, 0, 7); c.fill(); }
  else { c.lineWidth = 1.7; c.beginPath(); c.arc(0, -44, 3.6, .3, Math.PI - .3); c.stroke(); }
  if (held) held(hl, hr);
  c.restore();
}

function stage(c, kind, t, hot) {
  const [a, b] = SET[kind], g = c.createLinearGradient(0, 0, 0, 100);
  g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-60, -40, 280, 180);
  if (kind === 'crowd' || kind === 'baby' || kind === 'lola') {
    c.fillStyle = '#ffffff1c'; for (let i = -1; i < 6; i++) c.fillRect(i * 32 + 6, 8, 18, 34);
  } else {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const sx = 25 + i * 55, w = Math.sin(t * (hot ? 2.6 : .5) + i * 2) * (hot ? 34 : 12);
      c.fillStyle = hot ? ['#ffd23f3a', '#ff5fa23a', '#59e0ff3a'][i] : '#ffffff12'; c.beginPath(); c.moveTo(sx - 3, -20); c.lineTo(sx + 3, -20); c.lineTo(sx + w + 24, 110); c.lineTo(sx + w - 24, 110); c.fill(); }
    c.restore();
  }
  c.fillStyle = '#0000002b'; c.fillRect(-60, 88, 280, 60);
}
const mic = (c, x, y, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#222'; c.fillRect(-1.6, 0, 3.2, 11); c.fillStyle = '#d9dde8'; c.beginPath(); c.arc(0, -1, 4, 0, 7); c.fill(); c.restore(); };
const glyph = (c, s, x, y, z, f = '#fff') => { c.fillStyle = f; c.font = `900 ${z}px Nunito, system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };

function subject(c, kind, t, on) {
  const b = Math.abs(Math.sin(t * 7)), w = Math.sin(t * 7), slow = Math.sin(t * 1.6), blink = t % 3.1 < .12 ? -1 : 0;
  if (kind === 'singer') {
    person(c, { x: 80, y: 98 - (on ? b * 4 : 0), s: 1.25, shirt: '#ff5fa2', style: 'long', skin: SKIN[2], mouth: on ? .7 + b * .5 : 0, shut: on ? 1 : blink, tilt: on ? w * .09 : slow * .02, L: on ? .82 + w * .06 : .08, R: on ? .5 : .12,
      held: () => on ? mic(c, 6, -33, -.5) : mic(c, 22, -8, 2.6) });
    if (on) for (let i = 0; i < 3; i++) { const p = (t * .8 + i / 3) % 1; c.globalAlpha = 1 - p; glyph(c, i % 2 ? '♪' : '♫', 118 + i * 9 + Math.sin(p * 9) * 5, 60 - p * 50, 17); c.globalAlpha = 1; }
  } else if (kind === 'preacher') {
    person(c, { x: 80 + (on ? w * 3 : 0), y: 92, s: 1.2, shirt: '#f4f1e8', skin: SKIN[1], mouth: on ? .4 + b * .7 : 0, shut: on ? 0 : -1, tilt: on ? w * .05 : .03, R: on ? .86 + w * .07 : .1, L: on ? .42 : .1 });
    c.fillStyle = '#7b4a2b'; c.beginPath(); c.roundRect(48, 78, 64, 40, 4); c.fill(); c.fillStyle = '#99613a'; c.fillRect(44, 74, 72, 7);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(66, 74); c.quadraticCurveTo(73, 68, 80, 73); c.quadraticCurveTo(87, 68, 94, 74); c.fill();
    if (on) { c.strokeStyle = '#ffd23f'; c.lineWidth = 3.5; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const a = -2.5 + i * .47, r = 29 + b * 5; c.beginPath(); c.moveTo(114 + Math.cos(a) * r * .6, 30 + Math.sin(a) * r * .6); c.lineTo(114 + Math.cos(a) * r, 30 + Math.sin(a) * r); c.stroke(); } }
  } else if (kind === 'drummer') {
    c.fillStyle = '#ffd23f'; for (const [x, k] of [[36, 1], [124, -1]]) { c.save(); c.translate(x, 46); c.rotate(on ? w * .25 * k : 0); c.beginPath(); c.ellipse(0, 0, 19, 4, 0, 0, 7); c.fill(); c.restore(); }
    person(c, { x: 80, y: 88, s: 1.12, shirt: '#2f2f46', skin: SKIN[0], mouth: on ? .9 : 0, shut: on ? 1 : blink, tilt: on ? w * .12 : 0, L: on ? .5 + w * .4 : .2, R: on ? .5 - w * .4 : .2,
      held: (l, r) => { c.strokeStyle = '#f0d9a8'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[0] + 13, l[1] - 12); c.moveTo(r[0], r[1]); c.lineTo(r[0] - 13, r[1] - 12); c.stroke(); } });
    for (const [x, y, r] of [[52, 86, 17], [108, 86, 17], [80, 98, 24]]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r + (on ? b * 1.6 : 0), 0, 7); c.fill(); c.fillStyle = '#ed2e55'; c.beginPath(); c.arc(x, y, r - 4, 0, 7); c.fill(); }
  } else if (kind === 'crowd') {
    const col = ['#ffd23f', '#59c9e8', '#ff8a5b', '#8fe388', '#e58bff', '#fff'];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4 - r; i++) { const k = r * 4 + i, p = Math.sin(t * 5 + k * 1.3);
      person(c, { x: 22 + i * 39 + r * 19, y: 78 + r * 24 - (on ? Math.abs(p) * 6 : 0), s: .82, shirt: col[(k + r) % 6], skin: SKIN[k % 4], style: k % 3 === 1 ? 'long' : 'short', mouth: on ? .6 : 0, shut: on ? 1 : (t + k) % 3.7 < .12 ? -1 : 0, tilt: on ? p * .08 : 0, L: on ? .9 + p * .06 : .06, R: on ? .9 - p * .06 : .06 }); }
  } else if (kind === 'baby') {
    person(c, { x: 80 + (on ? w * 9 : 0), y: 98 - (on ? b * 9 : 0), s: 1.3, shirt: '#ffd23f', style: 'baby', skin: SKIN[2], mouth: on ? .8 : 0, shut: on ? 1 : blink, tilt: on ? w * .22 : slow * .03, L: on ? .72 + w * .2 : .15, R: on ? .72 - w * .2 : .15 });
    if (on) for (let i = 0; i < 4; i++) { const p = (t * .7 + i / 4) % 1; c.globalAlpha = 1 - p; glyph(c, '♥', 22 + i * 39, 80 - p * 66, 17, '#fff'); c.globalAlpha = 1; }
  } else {
    person(c, { x: 80 + (on ? w * 13 : 0), y: 98 - (on ? b * 5 : 0), s: 1.22, shirt: '#ff8a5b', style: 'bun', hair: '#dfe3ea', skin: SKIN[0], mouth: on ? .7 : 0, shut: on ? 1 : blink, tilt: on ? -w * .16 : 0, L: on ? .55 + w * .35 : .1, R: on ? .55 - w * .35 : .1,
      held: (l, r) => { if (on) { c.fillStyle = '#ed2e55'; c.beginPath(); c.moveTo(r[0], r[1]); c.lineTo(r[0] + 15, r[1] - 11); c.lineTo(r[0] + 17, r[1] + 5); c.fill(); } } });
  }
}

function spoil(c, bad, t, a) { // a: 0 to 1 as the disaster slides in
  const e = 1 - (1 - a) ** 3;
  if (bad === 'head') {
    c.save(); c.translate(84 + Math.sin(t * 2) * 5, 118 + (1 - e) * 95); c.fillStyle = '#3f8f6b'; c.beginPath(); c.roundRect(-58, -22, 116, 70, 28); c.fill();
    c.fillStyle = SKIN[0]; c.fillRect(-14, -36, 28, 22); c.beginPath(); c.arc(-36, -60, 8, 0, 7); c.arc(36, -60, 8, 0, 7); c.fill();
    c.fillStyle = '#1c1210'; c.beginPath(); c.roundRect(-36, -103, 72, 72, 33); c.fill(); c.strokeStyle = '#3a2822'; c.lineWidth = 2.5; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(i * 4, -98); c.quadraticCurveTo(i * 15, -70, i * 12, -42); c.stroke(); } c.restore();
  } else if (bad === 'thumb') {
    c.save(); c.translate(168 - e * 58, 118 - e * 58); c.rotate(-.75 + Math.sin(t * 3) * .04); c.fillStyle = '#d98f6c'; c.beginPath(); c.roundRect(-44, -56, 88, 190, 44); c.fill(); c.fillStyle = '#f3c3a8'; c.beginPath(); c.roundRect(-24, -48, 48, 50, 22); c.fill(); c.restore();
  } else if (bad === 'tablet') {
    c.save(); c.translate(80, 60 + (1 - e) * 110); c.rotate(Math.sin(t * 2.4) * .04); c.fillStyle = SKIN[2]; c.beginPath(); c.arc(-60, 22, 12, 0, 7); c.arc(60, 22, 12, 0, 7); c.fill(); c.fillRect(-70, 24, 19, 60); c.fillRect(51, 24, 19, 60);
    c.fillStyle = '#ff5fa2'; c.beginPath(); c.roundRect(-60, -42, 120, 82, 9); c.fill(); c.fillStyle = '#e04586'; c.beginPath(); c.roundRect(-50, -32, 100, 62, 5); c.fill(); c.fillStyle = '#241a3d'; c.beginPath(); c.arc(-44, -34, 4, 0, 7); c.fill(); glyph(c, '♥', 0, 0, 34, '#ffc2da'); c.restore();
  } else if (bad === 'sleep') {
    for (let i = 0; i < 3; i++) { const p = (t * .5 + i / 3) % 1; c.globalAlpha = (1 - p) * e; glyph(c, 'Z', 104 + p * 34, 46 - p * 40, 13 + p * 15); c.globalAlpha = 1; }
  }
}

// one camera picture, clipped to a rounded box
function shot(c, k, x, y, w, h, r, t) {
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.clip();
  const z = Math.max(w / 160, h / 100); c.translate(x + w / 2 - 80 * z, y + h - 100 * z); c.scale(z, z);
  const on = k.state === 'good', bad = k.state === 'bad' && k.bad, a = Math.min(1, k.age / .45);
  if (bad === 'tilt') { c.translate(80, 50); c.rotate(-.62 * a + Math.sin(t * 2) * .02); c.scale(1 + a * .35, 1 + a * .35); c.translate(-80, -50 + a * 34); }
  stage(c, k.kind, t, on);
  if (bad === 'gone') {
    c.save(); c.translate(a * 170, 0); subject(c, k.kind, t, false); c.restore();
    if (a === 1) { c.strokeStyle = '#ffffff90'; c.lineWidth = 3; c.setLineDash([7, 7]); c.beginPath(); c.arc(80, 38, 17, 0, 7); c.moveTo(50, 92); c.quadraticCurveTo(52, 62, 80, 62); c.quadraticCurveTo(108, 62, 110, 92); c.stroke(); c.setLineDash([]); glyph(c, '?', 80, 39, 24); }
  } else if (bad === 'sleep') {
    person(c, { x: 80, y: 104 + Math.sin(t * 1.4) * 2, s: 1.35, shirt: '#6f7fa8', skin: SKIN[3], mouth: .55, shut: -1, tilt: .34 * a, L: .05, R: .05 });
  } else subject(c, k.kind, t + k.kind.length, on);
  if (bad) spoil(c, bad, t, a);
  c.restore();
}
