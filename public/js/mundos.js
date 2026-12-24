// Fondos con tramado y profundidad, texturas de suelo, adornos y los cinco mapas.
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const hex = c => c.match(/\w\w/g).map(v => parseInt(v, 16));
const rnd = s => { let a = s * 9301 + 49297; return () => (a = (a * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; };
function skyTex(stops, h) {
  return once('sky' + stops + h, () => {
    const c = canvas(64, h), x = c.getContext('2d'), im = x.createImageData(64, h), S = stops.map(hex), n = 14;
    for (let j = 0; j < h; j++) for (let i = 0; i < 64; i++) {
      let v = Math.min(.9999, j / h) * n, q = Math.floor(v); if (v - q > BAY[(j & 3) * 4 + (i & 3)]) q++;
      const f = q / n * (S.length - 1), a = Math.min(S.length - 2, Math.floor(f)), t = f - a, k = (j * 64 + i) * 4;
      for (let z = 0; z < 3; z++) im.data[k + z] = S[a][z] + (S[a + 1][z] - S[a][z]) * t; im.data[k + 3] = 255;
    } x.putImageData(im, 0, 0); return c;
  });
}
const LW = 512, LH = 330, sin = (x, n, p) => Math.sin(6.28319 * n * x / LW + p), tri = (x, n, p) => Math.abs(((x * n / LW + p) % 1 + 1) % 1 * 2 - 1);
function ridge(top, cols, o = {}) {
  const c = canvas(LW, LH), x = c.getContext('2d'), im = x.createImageData(LW, LH), C = cols.map(hex), sn = o.snow && hex(o.snow), s2 = o.snow2 && hex(o.snow2);
  for (let i = 0; i < LW; i++) {
    const t = Math.round(top(i)), right = top((i + 3) % LW) > top((i + LW - 3) % LW) + .5;
    for (let j = Math.max(0, t); j < LH; j++) {
      const d = j - t, b = BAY[(j & 3) * 4 + (i & 3)];
      let v = d / (o.step || 40) + (right ? (o.sh ?? .9) : 0) + (sin(i + d * 2, 9, d / 17) * .25), q = Math.max(0, Math.min(C.length - 1, Math.floor(v) + (v % 1 > b ? 1 : 0)));
      let col = C[q]; if (d === 0) col = C[0].map(z => Math.min(255, z + 28));
      if (sn && d < o.sd(i) + sin(i, 40, 0) * 4 + b * 4) col = right ? s2 : sn;
      const k = (j * LW + i) * 4; im.data[k] = col[0]; im.data[k + 1] = col[1]; im.data[k + 2] = col[2]; im.data[k + 3] = 255;
    }
  }
  x.putImageData(im, 0, 0);
  if (o.add) { const B = brush(x); o.add((f, px) => { f(B, px); if (px < 60) f(B, px + LW); if (px > LW - 60) f(B, px - LW); }, top); }
  return c;
}
const pine = (h, a, b, s) => (B, x, y) => { B.r(x - 1, y - 4, 3, 6, '#3a2430'); for (let k = 0; k < 4; k++) { const yy = y - 4 - h + k * h / 4, w = 3 + k * h / 11; B.t(x, yy, w, h / 2.6, a); B.t(x + w * .3, yy + 2, w * .55, h / 3, b); if (s) B.t(x - 1, yy, w * .6, h / 7, s); } };
const castle = (c, c2, w, roof) => (B, x, y) => { B.r(x - 26, y - 44, 52, 60, c); B.r(x + 6, y - 44, 20, 60, c2); for (const [a, h, q] of [[-34, 70, 13], [22, 62, 13], [-7, 92, 15]]) { B.r(x + a, y - h, q, h + 16, c); B.r(x + a + q - 5, y - h, 5, h + 16, c2); B.t(x + a + q / 2, y - h - 24, q / 2 + 3, 24, roof); B.r(x + a + q / 2, y - h - 32, 1, 9, w); B.r(x + a + q / 2 + 1, y - h - 32, 6, 4, roof); B.r(x + a + 4, y - h + 9, 3, 6, w); B.r(x + a + 4, y - h + 28, 3, 6, w); } for (let k = 0; k < 6; k++) B.r(x - 26 + k * 9, y - 49, 5, 5, c); B.e(x, y + 4, 7, 11, w); B.r(x - 16, y - 28, 4, 7, w); B.r(x + 14, y - 28, 4, 7, w); };
const puff = (x0, y0, s, c, c2) => B => { for (const [a, b, r] of [[0, 0, 16], [16, -8, 18], [34, -4, 16], [50, 2, 12], [-14, 5, 11]]) B.e(x0 + a * s, y0 + b * s + 3, r * s, r * s * .7, c2); for (const [a, b, r] of [[0, 0, 15], [16, -8, 17], [34, -4, 15], [50, 2, 11], [-14, 5, 10]]) B.e(x0 + a * s - 1, y0 + b * s, r * s, r * s * .62, c); };
const cloudSprite = (c, c2) => once('cl' + c, () => mk(100, 46, B => puff(26, 26, 1, c, c2)(B), { line: 0, shade: 0 }));

const THEMES = [
  { n: 'Bosque del Gozo', sky: ['#14204f', '#2b4f86', '#4f93a6', '#a8d6a0', '#ffe9a0'], orb: '#fff6cf', cloud: ['#dff3e4', '#a9cfd0'], g: ['#7fe07a', '#3fae5c', '#23804f', '#7a5238', '#5d3b2c', '#432a24'], root: 0, w: 'fly',
    bg: () => [[ridge(x => 120 + tri(x, 3, .1) * 70 + sin(x, 7, 1) * 8, ['#6fa6b0', '#588c9f', '#47748d', '#3b5f7b'], { step: 60 }), .1], [ridge(x => 190 + sin(x, 2, 1) * 22 + sin(x, 5, 2) * 7, ['#3f8a7a', '#2f7069', '#24585a', '#1c464c'], { step: 34, add: (P, t) => { const R = rnd(3); P((B, x) => castle('#4d6f86', '#3b586f', '#ffe08a', '#a8506a')(B, x, t(250) + 6), 250); for (let k = 0; k < 40; k++) { const x = R() * LW | 0; if (Math.abs(x - 250) < 50) continue; P((B, a) => pine(28 + R() * 0 + k % 3 * 6, '#2b6a5c', '#1f5450')(B, a, t(x) + 6), x); } } }), .25], [ridge(x => 252 + sin(x, 3, 0) * 12, ['#256a4c', '#1c5440', '#153f35', '#10302c'], { step: 26, add: (P, t) => { for (let k = 0; k < 17; k++) { const x = k * 30 + (k * 7) % 13; P((B, a) => pine(52 + k % 4 * 9, '#1f6248', '#154a3c')(B, a, t(x) + 8), x); } } }), .5]] },
  { n: 'Cumbres de la Fe', sky: ['#070b2c', '#111d55', '#24408a', '#4b78b8', '#b9dcf0'], orb: '#eaf4ff', cloud: ['#8fb2dc', '#5f82b8'], g: ['#ffffff', '#cfe6fb', '#93b9e2', '#5c6da0', '#46547f', '#333d62'], root: 5, w: 'snow', ice: 1, aurora: 1,
    bg: () => [[ridge(x => 70 + tri(x, 2, .2) * 95 + tri(x, 5, .4) * 25, ['#6d8fc6', '#5674ad', '#455f94', '#384e7c'], { step: 60, snow: '#f2f8ff', snow2: '#b4cdee', sd: i => 34 - tri(i, 2, .2) * 26 }), .1], [ridge(x => 175 + tri(x, 4, .1) * 38 + sin(x, 3, 1) * 8, ['#4a68a4', '#3a548a', '#2d4371', '#24365d'], { step: 34, snow: '#dbe9fb', snow2: '#9db9e0', sd: i => 12, add: (P, t) => { P((B, x) => castle('#7f9ccc', '#5f7cb0', '#ffe9a8', '#3b57a0')(B, x, t(330) + 6), 330); } }), .25], [ridge(x => 255 + sin(x, 3, 0) * 10, ['#e8f3ff', '#a9c4e6', '#7294c4', '#4d6c9e'], { step: 16, add: (P, t) => { for (let k = 0; k < 16; k++) { const x = k * 32 + (k * 11) % 15; P((B, a) => pine(48 + k % 4 * 9, '#2c4a72', '#1f385b', '#eef6ff')(B, a, t(x) + 8), x); } } }), .5]] },
  { n: 'Desierto de la Esperanza', sky: ['#3a1650', '#8a2f63', '#d95b56', '#ff9c56', '#ffe3a0'], orb: '#fff0b8', cloud: ['#ffc59a', '#d9827a'], g: ['#ffe39a', '#f0b95c', '#cf8c42', '#a5633a', '#844a32', '#64362b'], root: 2, w: 'dust',
    bg: () => [[ridge(x => { const m = tri(x, 3, .3); return 130 + (m > .55 ? 78 : m > .47 ? 78 - (.55 - m) * 900 : 6 + sin(x, 21, 0) * 2); }, ['#c4605e', '#a94c58', '#8d3d52', '#74324b'], { step: 26 }), .1], [ridge(x => 205 + sin(x, 2, 2) * 20 + sin(x, 3, 0) * 9, ['#e08a55', '#c97050', '#ab584a', '#8d4745'], { step: 30, add: (P, t) => { P((B, x) => castle('#d59a62', '#b0744e', '#fff0a8', '#7a3b5a')(B, x, t(160) + 6), 160); for (const x of [30, 380, 440]) P((B, a) => { for (const q of [0, 14, 28]) { B.r(a + q, t(x) - 30 + q / 2, 7, 40, '#c08058'); B.r(a + q + 5, t(x) - 30 + q / 2, 2, 40, '#97593f'); } B.r(a - 3, t(x) - 34, 24, 5, '#d59a62'); }, x); } }), .25], [ridge(x => 258 + sin(x, 2, 0) * 14, ['#f2b368', '#d9914f', '#b87042', '#94563a'], { step: 24, add: (P, t) => { for (let k = 0; k < 9; k++) { const x = k * 57 + (k * 17) % 23; P((B, a) => { const y = t(x) + 4, h = 24 + k % 3 * 8; B.r(a - 3, y - h, 7, h, '#4f7a4a'); B.r(a + 2, y - h, 2, h, '#37603f'); B.r(a - 11, y - h * .7, 4, 10, '#4f7a4a'); B.r(a - 11, y - h * .7 + 8, 9, 4, '#4f7a4a'); B.r(a + 8, y - h * .85, 4, 10, '#37603f'); B.r(a + 3, y - h * .85 + 8, 9, 4, '#37603f'); }, x); } } }), .5]] },
  { n: 'Nubes de la Humildad', sky: ['#4b58c8', '#7f8ff0', '#b9b4fa', '#ffcbe6', '#fff2d8'], orb: '#ffffff', cloud: ['#ffffff', '#e2d4fa'], g: ['#ffffff', '#f3e4ff', '#d3bdf5', '#b79be6', '#9a80d0', '#7e67b5'], root: 7, w: 'spark', rainbow: 1,
    bg: () => { const L = (n, y, s, c, c2, f) => { const k = canvas(LW, LH), B = brush(k.getContext('2d')); B.r(0, y + 20, LW, LH, c); if (f) f(B); for (let i = -1; i < n + 1; i++) { const x = i * LW / n + 10, d = (((i + n) % n) * 7) % 5 * 5; puff(x, y + d, s, c, c2)(B); } return k; }; return [[L(4, 150, 1.5, '#d7ccff', '#b8adf0'), .1], [L(5, 212, 1.4, '#ecd9ff', '#c9b2f2', B => castle('#fff0fb', '#dcc6f2', '#ffcf6a', '#e07ab0')(B, 210, 196)), .25], [L(7, 268, 1.2, '#ffffff', '#dccbf8'), .5]]; } },
  { n: 'Ciudad de Luz', sky: ['#0a0620', '#1c0f45', '#3b1c6e', '#7a3b8c', '#f0a860'], orb: '#fff3c4', cloud: ['#7a55a0', '#543a80'], g: ['#fff2b0', '#f0c04a', '#c48a2a', '#6a5590', '#523f78', '#3c2d5e'], root: 9, w: 'spark', stars: 1,
    bg: () => { const tw = (n, y, c, c2, rf, w) => { const k = canvas(LW, LH), B = brush(k.getContext('2d')), R = rnd(n); for (let i = 0; i < n; i++) { const x = i * LW / n + 3, ww = LW / n - 5, h = y + R() * 60; B.r(x, h, ww, LH, c); B.r(x + ww * .65, h, ww * .35, LH, c2); if (i % 2) B.t(x + ww / 2, h - 34, ww / 2 + 2, 34, rf); else { B.e(x + ww / 2, h, ww / 2, ww / 2, rf); B.r(x + ww / 2, h - ww / 2 - 9, 2, 10, w); } for (let j = h + 12; j < LH; j += 16) for (let q = 4; q < ww - 5; q += 9) if (R() > .35) B.r(x + q, j, 3, 6, w); } return k; }; return [[tw(9, 105, '#4a2f7c', '#3b2468', '#6a3f96', '#d99a5a'), .1], [tw(7, 165, '#3a2468', '#2c1a54', '#b0762c', '#ffd76a'), .25], [(() => { const k = canvas(LW, LH), B = brush(k.getContext('2d')); B.r(0, 262, LW, 80, '#251548'); B.r(0, 262, LW, 3, '#d9a03c'); for (let x = 0; x < LW; x += 64) { B.r(x + 20, 176, 16, 90, '#4b3380'); B.r(x + 31, 176, 5, 90, '#352262'); B.r(x + 15, 170, 26, 7, '#d9a03c'); B.r(x + 15, 258, 26, 7, '#d9a03c'); B.e(x + 28, 163, 5, 7, '#ffe08a'); } return k; })(), .5]]; } }
];
// opciones del reino propio
const SKY = [['Bosque', 0, 0], ['Nieve', 3, 1], ['Atardecer', 6, 2], ['Cielo rosa', 9, 3], ['Noche de luz', 12, 4]], GND = [['Pradera', 0, 0], ['Nieve', 2, 1], ['Arena', 5, 2], ['Nubes', 8, 3], ['Oro', 11, 4]], DECO = [['Sencillo', 0], ['Flores', 1], ['Árboles', 4], ['Casitas', 7], ['Fuente', 10], ['Todo', 13]];

function groundTex(g) {
  return once('gt' + g, () => {
    const c = canvas(64, 80), x = c.getContext('2d'), B = brush(x), R = rnd(7); B.r(0, 0, 64, 80, g[4]);
    for (let j = 0; j < 80; j++) for (let i = 0; i < 64; i++) if (j / 80 > BAY[(j & 3) * 4 + (i & 3)]) B.r(i, j, 1, 1, g[5]);
    for (let k = 0; k < 15; k++) { const a = R() * 58 | 0, b = 12 + R() * 62 | 0, w = 5 + R() * 9 | 0, h = 4 + R() * 4 | 0; for (const o of [0, -64]) { B.r(a + o, b, w, h, g[5]); B.r(a + o + 1, b, w - 1, h - 1, g[3]); B.r(a + o + 2, b, w - 4, 1, g[2]); } }
    return c;
  });
}
function topTex(g) {
  return once('tt' + g, () => {
    const c = canvas(64, 22), x = c.getContext('2d'), B = brush(x);
    for (let i = 0; i < 64; i++) { const h = 8 + Math.round(Math.abs(Math.sin(i * .59)) * 4 + (i % 5 === 0 ? 3 : 0)), b = i % 7 === 0 ? 2 : i % 4 === 1 ? 1 : 0; B.r(i, 4 - b, 1, h + b, g[1]); B.r(i, 4 + h - 3, 1, 3, g[2]); B.r(i, 4 + h, 1, 1, INK); B.r(i, 4 - b, 1, 2, g[0]); if (i % 6 === 2) B.r(i, 7, 1, 3, g[0]); }
    return c;
  });
}
const DEC = {
  flor: () => mk(14, 18, B => { B.l(7, 9, 7, 17, 1, '#3fae5c'); B.r(8, 13, 3, 1, '#3fae5c'); for (const [a, b] of [[7, 3], [3, 7], [11, 7], [7, 10]]) B.e(a, b, 2.5, 2.5, '#ff8cc0'); B.e(7, 7, 2, 2, '#ffe95a'); }),
  flor2: () => mk(12, 16, B => { B.l(6, 8, 6, 15, 1, '#3fae5c'); B.e(6, 6, 4, 4, '#ffffff'); B.e(6, 6, 2, 2, '#ffd23f'); }),
  hongo: () => mk(22, 20, B => { B.r(8, 10, 6, 9, '#fff0dc'); B.e(11, 9, 9, 6, '#e24a56'); B.on(); B.r(1, 12, 20, 8, '#fff0dc'); B.off(); B.r(8, 12, 6, 7, '#fff0dc'); B.r(6, 6, 3, 2, '#fff'); B.r(13, 5, 3, 2, '#fff'); B.r(10, 9, 2, 2, '#fff'); }),
  arbol: () => mk(76, 96, B => { B.l(38, 92, 37, 50, 9, '#7a4a30'); B.l(38, 62, 54, 44, 4, '#7a4a30'); B.r(40, 52, 3, 40, '#5a3426'); for (const [a, b, r] of [[38, 32, 24], [20, 42, 16], [57, 40, 16]]) B.e(a, b, r, r * .85, '#2a8a58'); for (const [a, b, r] of [[33, 26, 17], [17, 38, 11], [53, 34, 11]]) B.e(a, b, r, r * .75, '#43b06a'); for (const [a, b] of [[24, 18], [36, 14], [46, 22], [12, 34], [52, 30], [30, 30]]) B.r(a, b, 5, 2, '#8fe08a'); for (const [a, b] of [[22, 44], [42, 40], [60, 46], [34, 50]]) B.e(a, b, 3, 3, '#ff6b81'); }),
  pino: () => mk(56, 92, B => { B.r(25, 78, 7, 13, '#5a3a34'); for (let k = 0; k < 4; k++) { B.t(28, 4 + k * 18, 12 + k * 5, 28, '#2f5f86'); B.t(31, 8 + k * 18, 6 + k * 3, 22, '#234a6c'); B.t(26, 4 + k * 18, 8 + k * 3, 9, '#ffffff'); } }),
  cristal: () => mk(30, 34, B => { for (const [a, h, w] of [[8, 18, 4], [22, 15, 4], [15, 30, 6]]) { B.t(a, 33 - h, w, 7, '#d9f6ff'); B.r(a - w, 40 - h, w * 2, h - 7, '#8fd6f5'); B.r(a, 40 - h, w, h - 7, '#5aa6dc'); } }),
  cactus: () => mk(36, 50, B => { B.r(14, 6, 9, 43, '#5a9a56'); B.r(20, 6, 3, 43, '#3d7546'); B.r(4, 18, 6, 14, '#5a9a56'); B.r(4, 28, 12, 5, '#5a9a56'); B.r(27, 12, 6, 14, '#4b8a4e'); B.r(22, 22, 11, 5, '#4b8a4e'); B.e(18, 5, 4, 3, '#ff7ba8'); for (let k = 10; k < 46; k += 6) B.r(16, k, 1, 2, '#d8f0c0'); }),
  vasija: () => mk(24, 26, B => { B.e(12, 16, 9, 9, '#c0683e'); B.r(8, 3, 8, 6, '#c0683e'); B.r(6, 2, 12, 3, '#e08a55'); B.on(); B.r(2, 14, 20, 2, '#ffe39a'); B.r(2, 18, 20, 1, '#7a3b2c'); B.off(); }),
  nube: () => mk(60, 34, B => { for (const [a, b, r] of [[16, 22, 11], [30, 17, 14], [45, 23, 10]]) B.e(a, b, r, r * .8, '#ffffff'); B.r(14, 24, 34, 8, '#eadcff'); }),
  columna: () => mk(34, 84, B => { B.r(8, 12, 18, 64, '#f1e6ff'); for (const a of [11, 16, 21]) B.r(a, 14, 2, 60, '#c3aee6'); B.r(3, 4, 28, 8, '#ffd76a'); B.r(3, 76, 28, 7, '#ffd76a'); }),
  farol: () => mk(20, 58, B => { B.r(9, 18, 3, 38, '#5a4a7a'); B.r(5, 54, 11, 3, '#5a4a7a'); B.r(5, 6, 11, 13, '#ffe95a'); B.r(8, 9, 5, 8, '#ffffff'); B.r(3, 4, 15, 3, '#7a5520'); B.r(3, 18, 15, 2, '#7a5520'); }),
  casa: () => mk(76, 70, B => { B.r(10, 34, 56, 35, '#f7e3c0'); B.r(50, 34, 16, 35, '#dcbd90'); for (let k = 0; k < 28; k++) B.r(38 - 8 - k, 8 + k, 16 + k * 2, 1, k % 5 === 4 ? '#a83c52' : '#d8586e'); B.r(52, 6, 8, 14, '#a06a5a'); B.r(31, 46, 14, 23, '#7a4a2a'); B.r(41, 57, 2, 2, '#ffd76a'); for (const a of [15, 51]) { B.r(a, 44, 11, 11, '#7a4a2a'); B.r(a + 1, 45, 9, 9, '#ffe08a'); B.r(a + 5, 45, 1, 9, '#7a4a2a'); B.r(a + 1, 49, 9, 1, '#7a4a2a'); B.r(a, 55, 11, 3, '#ff8cc0'); } }),
  fuente: () => mk(80, 62, B => { B.r(8, 46, 64, 14, '#b9b4d8'); B.r(12, 44, 56, 5, '#8be9fd'); B.r(36, 18, 8, 28, '#d8d4f0'); B.e(40, 20, 17, 4, '#d8d4f0'); B.e(40, 18, 14, 2, '#8be9fd'); for (const s of [-1, 1]) { B.l(40, 8, 40 + s * 12, 18, 2, '#c9f4ff'); B.l(40 + s * 16, 20, 40 + s * 21, 44, 2, '#c9f4ff'); } B.r(39, 4, 3, 14, '#ffffff'); })
};
const dec = k => once('dec' + k, DEC[k]);
const DSET = [[['arbol', 'arbol'], ['flor', 'hongo', 'flor2', 'flor']], [['pino', 'pino'], ['cristal', 'cristal']], [['cactus', 'cactus'], ['vasija', 'vasija']], [['columna', 'nube'], ['flor2', 'nube']], [['columna', 'farol'], ['farol', 'flor2']]];

/* ---------- constructor de mapas ---------- */
const semilla = d => [...d].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7);
const GY = 400;
function build(lv, e = 0, reto) {
  const L = { lv, solids: [], dyn: [], spikes: [], foes: [], fruits: [], gems: [], cages: [], altars: [], beams: [], ice: [], darks: [], decs: [], chunks: [], items: [], kit: [], guia: 0, boss: null }, R = rnd(reto ? semilla(reto) : lv * 3 + e + 11);
  let X = 0, fk = 0;
  const g = w => { const s = L.solids.find(q => q.k === 'g' && q.y === GY && q.x + q.w === X); if (s) s.w += w; else L.solids.push({ k: 'g', x: X, y: GY, w, h: 260 }); X += w; };
  const S = (k, x, y, w, h, o) => { const s = { k, x, y, w, h, ...o }; L.dyn.push(s); return s; };
  const wall = (x, y, w) => L.solids.push({ k: 'g', x, y, w, h: GY - y, up: 1 });
  const plat = (x, y, w) => L.solids.push({ k: 'p', x, y, w, h: 16, one: 1 });
  const F = (x, y) => L.fruits.push({ x, y, t: fk++ % 2, off: 0 });
  const foe = (x0, x1, k) => L.foes.push({ x: (x0 + x1) / 2, y: k === 'fly' ? GY - 62 : GY, x0, x1, k: k || 'walk', d: 1, dead: 0, y0: k === 'fly' ? GY - 62 : GY });
  const gem = (x, y, h) => L.gems.push({ x, y, h, got: 0 });
  const D = (x, big, y = GY) => { const s = DSET[lv][big ? 0 : 1]; L.decs.push({ k: s[R() * s.length | 0], x, y }); };
  const scat = (a, b) => { for (let x = a + 24; x < b - 24; x += 38 + R() * 50) D(x, R() < .4); };
  const C = {
    start() { g(230); scat(90, X); F(150, GY - 24); F(185, GY - 24); },
    flat(w = 240, k) { const a = X; g(w); scat(a, X); F(a + 60, GY - 24); F(a + w - 60, GY - 60); if (k) foe(a + 60, a + w - 40, k); },
    gap() { const a = X; X += 78; g(130); F(a + 39, GY - 78); scat(a + 78, X); },
    hop() { const a = X; X += 64; plat(X, GY - 46, 60); F(X + 30, GY - 70); X += 124; g(110); if (a) scat(X - 110, X); },
    stack() { const a = X; g(350); D(a + 40, 1); wall(a + 170, GY - 122, 70); S('step', a + 104, GY - 62, 46, 14, { one: 1, lever: { x: a + 205, y: GY - 122 }, on: 0 }); F(a + 225, GY - 146); D(a + 300, 0); },
    gate() { const a = X; g(400); S('gate', a + 192, 0, 16, GY, { a: a + 90, b: a + 310, open: 0 }); F(a + 140, GY - 24); F(a + 260, GY - 24); D(a + 40, 1); D(a + 360, 1); },
    rock() { const a = X; g(300); S('rock', a + 150, GY - 156, 44, 156, { hp: 1 }); F(a + 240, GY - 24); D(a + 50, 0); D(a + 270, 0); },
    lift() { const a = X; X += 250; S('lift', a + 10, GY, 76, 16, { one: 1, x0: a + 8, x1: a + 166 }); g(120); F(a + 90, GY - 74); F(a + 170, GY - 74); scat(X - 120, X); },
    duo() { const a = X; g(30); const l = X; X += 100; S('duo', l + 2, GY, 96, 16, { one: 1, y0: GY, y1: GY - 148 }); wall(X, GY - 148, 170); g(170); F(a + 200, GY - 172); F(a + 240, GY - 172); g(110); D(X - 40, 1); D(l + 150, 0, GY - 148); },
    spikes() { const a = X; g(330); L.spikes.push({ x: a + 90, w: 140 }); plat(a + 84, GY - 58, 50); plat(a + 180, GY - 58, 50); F(a + 160, GY - 110); D(a + 290, 1); },
    crumble() { const a = X; X += 34; for (let k = 0; k < 4; k++) { S('crumb', X, GY - 6 - (k % 2) * 22, 48, 14, { one: 1, t: 0 }); if (k % 2) F(X + 24, GY - 60); X += 82; } g(120); scat(X - 120, X); if (a) D(X - 30, 0); },
    bounce() { const a = X; g(130); S('bouncy', a + 66, GY - 14, 52, 14, { one: 1, t: 0 }); wall(X, GY - 170, 130); g(130); F(a + 180, GY - 194); F(a + 220, GY - 194); g(100); D(X - 40, 1); },
    beams() { const a = X; g(340); for (let k = 0; k < 3; k++) L.beams.push({ x: a + 80 + k * 90, p: k * .9 }); F(a + 125, GY - 24); F(a + 215, GY - 24); },
    ices() { const a = X; g(360); for (let k = 0; k < 5; k++) L.ice.push({ x: a + 60 + k * 58, y0: GY - 210, y: GY - 210, s: 0, t: 0 }); F(a + 120, GY - 24); F(a + 240, GY - 24); D(a + 20, 1); },
    cage(id) { const a = X; g(240); L.cages.push({ x: a + 120, id, t: 0, free: 0 }); D(a + 30, 0); D(a + 210, 0); },
    altar() { const a = X; g(150); L.altars.push({ x: a + 75 }); D(a + 20, 0); D(a + 130, 0); },
    dark(f) { const a = X; f(); L.darks.push({ x0: a, x1: X }); },
    viento() { const a = X; g(130); S('viento', a + 62, GY - 215, 60, 215, {}); wall(X, GY - 170, 130); g(130); F(a + 92, GY - 110); F(a + 200, GY - 194); g(100); D(X - 40, 1); },
    guia() { const a = X; g(240); L.guia = a + 120; D(a + 25, 0); D(a + 215, 0); },
    boss() { const a = X; g(420); L.boss = { x0: a + 10, x1: a + 410 }; },
    portal() { const a = X; g(420); L.portal = a + 250; for (let k = 0; k < 6; k++) F(a + 40 + k * 26, GY - 24); D(a + 20, 1); D(a + 380, 1); L.end = X; }
  };
  const run = (t, ...a) => { const x0 = X; C[t](...a); if (t !== 'dark') L.chunks.push({ t, x0, x1: X }); };
  const G = (dx, y, h) => gem(X + dx, GY - y, h);
  const dark = f => run('dark', f), fin = () => { run('boss'); run('portal'); }, guia = () => { run('guia'); run('portal'); }, sale = () => run('portal');
  const list = (...a) => a.forEach(t => typeof t === 'function' ? t() : Array.isArray(t) ? run(...t) : run(t));
  const W = ['flat', 260, 'walk'], Y = ['flat', 220, 'fly'], J = id => ['cage', id], E = (x, y, h) => () => G(x, y, h);
  const M = [
    [() => list('start', W, 'gap', 'altar', E(90, 175), 'stack', J(3), 'hop', Y, 'altar', sale),
      () => list('start', 'hop', 'gate', 'altar', J(9), 'rock', E(160, 120), 'spikes', 'altar', 'viento', W, guia),
      () => list('start', W, 'stack', 'altar', 'gate', 'gap', 'rock', 'altar', E(60, 60, 1), Y, 'spikes', 'altar', fin)],
    [() => list('start', 'ices', W, 'gap', J(0), 'altar', E(200, 215), 'duo', 'hop', Y, 'altar', sale),
      () => list('start', 'gate', 'ices', 'altar', J(2), E(130, 118), 'lift', 'altar', 'viento', 'rock', guia),
      () => list('start', 'duo', 'altar', 'ices', E(50, 60, 1), Y, 'gap', 'stack', 'altar', 'ices', 'gate', 'altar', fin)],
    [() => list('start', E(100, 88), 'crumble', W, 'stack', J(8), 'altar', 'gap', 'spikes', Y, 'altar', sale),
      () => list('start', () => dark(() => { G(160, 150, 1); list('spikes', 'gap', W); }), 'gate', 'altar', J(7), 'altar', 'lift', 'rock', guia),
      () => list('start', 'crumble', 'altar', () => dark(() => list('crumble', Y)), 'gate', 'altar', E(130, 125), 'lift', 'viento', 'rock', 'crumble', 'altar', fin)],
    [() => list('start', E(200, 250), 'bounce', 'crumble', J(1), 'altar', Y, 'hop', 'viento', 'altar', sale),
      () => list('start', 'duo', 'altar', 'lift', J(5), 'altar', E(120, 60, 1), 'stack', 'gate', 'crumble', guia),
      () => list('start', 'bounce', 'altar', 'crumble', Y, E(66, 250), 'bounce', 'altar', 'viento', 'gate', 'lift', 'altar', fin)],
    [() => list('start', 'beams', 'gate', E(205, 215), 'stack', J(4), 'altar', W, 'beams', 'altar', sale),
      () => list('start', () => dark(() => { G(100, 95, 1); list('crumble', W, 'spikes'); }), 'altar', 'duo', J(6), 'altar', 'lift', 'beams', guia),
      () => list('start', 'beams', 'stack', 'altar', 'rock', E(130, 125), 'lift', Y, 'gate', 'altar', 'viento', 'crumble', 'altar', fin)]
  ];
  if (reto) { // mapa del día: mismos tramos para todos, sin rocas ni jaulas
    const Q = rnd(semilla(reto) + 5), P_ = ['gap', 'hop', 'stack', 'gate', 'lift', 'duo', 'spikes', 'crumble', 'bounce', 'viento', 'ices', 'beams', W, Y, W]; for (let k = 0; k < 9; k++) Q(); let ant = ''; list('start');
    for (let k = 0; k < 11; k++) { let t; do t = P_[Q() * P_.length | 0]; while (t === ant); ant = t; if (k === 2 || k === 5 || k === 8) G(k === 5 ? 90 : 60, 60); k === 6 ? dark(() => list(t)) : list(t); if (k % 3 === 2) run('altar'); } sale();
  } else M[lv][e]();
  if (L.guia) { // cuatro cosas perdidas, siempre al alcance caminando
    const off = { flat: c => c.x0 + 120, altar: c => c.x0 + 118, cage: c => c.x0 + 40, gate: c => c.x0 + 50, rock: c => c.x0 + 60, stack: c => c.x0 + 300, spikes: c => c.x0 + 290, beams: c => c.x0 + 170, ices: c => c.x0 + 180 }, C_ = L.chunks.filter(c => c.t !== 'start' && c.t !== 'guia' && c.t !== 'portal');
    for (let k = 0; k < 4; k++) { const c = C_[Math.min(C_.length - 1, Math.round((k + .5) * C_.length / 4 - .5))]; L.items.push({ x: off[c.t] ? off[c.t](c) : c.x1 - 50, y: GY - 26, got: 0 }); }
  }
  const K_ = { '0-1': ['viento', 0, 195, 170], '2-2': ['viento', 1, 195, 170], '3-0': ['bounce', 2, 195, 170], '4-1': ['duo', 3, 215, 148] }[lv + '-' + e]; if (K_ && !reto) { const c = L.chunks.find(c => c.t === K_[0]); if (c) L.kit.push({ x: c.x0 + K_[2], y: GY - K_[3] - 96, id: K_[1] }); }
  if (!L.boss) L.boss = { x0: 1e6, x1: 1e6 + 400, no: 1 }; L.gems.forEach((q, i) => { q.b = reto ? i : e; });
  return L;
}
