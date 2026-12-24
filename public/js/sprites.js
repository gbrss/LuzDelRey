// Dibujo pixel art por código: cada sprite se pinta una vez, se sombrea, se contornea y queda en caché.
const INK = '#1c1230';
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function brush(x) {
  const B = {
    r(a, b, w, h, c) { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); },
    e(cx, cy, rx, ry, c) {
      x.fillStyle = c;
      for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
        const w = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2)), a = Math.round(cx - w), b = Math.round(cx + w);
        x.fillRect(a, y, Math.max(1, b - a), 1);
      }
    },
    l(x0, y0, x1, y1, w, c) {
      const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
      for (let i = 0; i <= n; i++) B.r(x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w, c);
    },
    // triángulo apuntando hacia arriba
    t(cx, top, half, h, c) { for (let j = 0; j < h; j++) { const w = Math.round(half * (j + 1) / h); B.r(cx - w, top + j, w * 2, 1, c); } },
    m(rows, a, b, pal) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (pal[r[i]]) B.r(a + i, b + j, 1, 1, pal[r[i]]); }); },
    on() { x.globalCompositeOperation = 'source-atop'; }, off() { x.globalCompositeOperation = 'source-over'; }
  };
  return B;
}
function mk(w, h, f, o = {}) {
  const c = canvas(w, h), x = c.getContext('2d'); f(brush(x), x);
  const im = x.getImageData(0, 0, w, h), d = im.data, s = new Uint8ClampedArray(d), A = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? 0 : s[(j * w + i) * 4 + 3];
  const ink = (o.ink || INK).match(/\w\w/g).map(v => parseInt(v, 16));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = (j * w + i) * 4;
    if (s[k + 3]) {
      if (o.shade !== 0) {
        let m = 0; if (!A(i, j - 1)) m = 26; else if (!A(i, j + 1)) m = -34; else if (!A(i - 1, j)) m = -18;
        for (let q = 0; q < 3; q++) d[k + q] = s[k + q] + m;
      }
    } else if (o.line !== 0 && (A(i - 1, j) || A(i + 1, j) || A(i, j - 1) || A(i, j + 1))) { d[k] = ink[0]; d[k + 1] = ink[1]; d[k + 2] = ink[2]; d[k + 3] = 255; }
  }
  x.putImageData(im, 0, 0); return c;
}
const cache = {};
const once = (k, f) => cache[k] || (cache[k] = f());

/* ---------- la pareja ---------- */
// pose: idle0 idle1 run0..5 jump fall down joy
function heroSprite(i, pose) {
  return once('h' + i + pose, () => mk(44, 54, B => {
    const run = pose.startsWith('run') ? +pose[3] : -1, ph = run / 6 * Math.PI * 2;
    const skin = i ? '#f0bd92' : '#e3a678', sk2 = i ? '#d99a72' : '#c4855a';
    const down = pose === 'down', joy = pose === 'joy', jump = pose === 'jump', fall = pose === 'fall';
    const bob = pose === 'idle1' ? 1 : run >= 0 ? Math.round(Math.abs(Math.sin(ph))) * -1 : 0, y = bob + (down ? 7 : 0);
    // piernas
    const pant = i ? '#5f86b8' : '#39415f', pant2 = i ? '#45668f' : '#272d47', shoe = i ? '#e9a0b4' : '#7a4a32';
    const leg = (x0, dx, dy, c) => { B.l(x0, 40 + y, x0 + dx, 46 + dy, 4, c); B.r(x0 + dx - 2, 48 + dy - 1, 6, 3, shoe); };
    if (down) { B.r(13, 47, 18, 4, pant); B.r(29, 47, 4, 4, shoe); }
    else if (run >= 0) { leg(20, -Math.sin(ph) * 6, Math.min(0, -Math.cos(ph) * 3), pant2); leg(23, Math.sin(ph) * 6, Math.min(0, Math.cos(ph) * 3), pant); }
    else if (jump) { leg(19, -3, -3, pant2); leg(25, 3, -5, pant); }
    else if (fall) { leg(19, -4, -1, pant2); leg(25, 4, -2, pant); }
    else { leg(19, 0, 0, pant2); leg(24, 0, 0, pant); }
    // melena larga por detrás
    const hair = i ? '#6b331f' : '#2b2430', hair2 = i ? '#9a4d28' : '#463c4a', hi = i ? '#cf7a3c' : '#9c98a8';
    if (i) {
      const sw = run >= 0 ? Math.round(Math.sin(ph * 2)) - 2 : fall ? 0 : 0, up = fall ? -4 : 0;
      B.e(19 + sw / 2, 20 + y, 12, 12, hair); B.r(8 + sw, 20 + y + up, 10, 18, hair); B.r(26, 20 + y, 7, 14 + up, hair);
      B.r(9 + sw, 36 + y + up, 3, 4, hair); B.r(14 + sw, 37 + y + up, 3, 3, hair); B.r(28, 33 + y + up, 3, 3, hair);
      B.r(10 + sw, 20 + y + up, 1, 16, hair2); B.r(12 + sw, 24 + y + up, 1, 13, hi); B.r(15 + sw, 22 + y + up, 1, 14, hair2); B.r(30, 22 + y, 1, 10, hi);
    }
    // brazos y polera blanca
    const w1 = '#ffffff', w2 = '#d9d3ea', w3 = '#b7aed2';
    const arm = (x0, ax, ay, c) => { B.l(x0, 30 + y, x0 + ax * .5, 30 + y + ay * .5, 4, c); B.l(x0 + ax * .5, 30 + y + ay * .5, x0 + ax, 30 + y + ay, 3, skin); };
    if (joy) arm(14, -8, -9, w2); else if (run >= 0) arm(16, Math.sin(ph) * 7, 7, w2); else if (jump || fall) arm(15, -7, -3, w2); else arm(15, -1, 9, w2);
    B.r(15, 28 + y, 14, 13, w1); B.r(14, 29 + y, 16, 4, w1); B.r(15, 37 + y, 14, 4, w2); B.r(15, 28 + y, 3, 13, w2); B.r(20, 34 + y, 1, 5, w2); B.r(25, 32 + y, 1, 6, w2);
    if (i) { B.r(20, 28 + y, 6, 2, skin); B.r(21, 30 + y, 4, 2, skin); B.r(22, 32 + y, 2, 1, sk2); B.r(23, 33 + y, 1, 7, w3); } else { B.r(19, 28 + y, 7, 1, sk2); }
    B.r(26, 34 + y, 2, 2, '#ffd76a');
    if (joy) arm(30, 8, -9, w1); else if (run >= 0) arm(27, -Math.sin(ph) * 7, 7, w1); else if (jump || fall) arm(28, 7, -4, w1); else arm(28, 1, 9, w1);
    // cabeza
    B.e(22, 19 + y, 9.4, 9, skin); B.r(12, 19 + y, 2, 4, sk2);
    const eye = (x0) => { if (down) B.r(x0 - 1, 20 + y, 4, 1, INK); else if (joy) { B.r(x0 - 1, 20 + y, 1, 1, INK); B.r(x0, 19 + y, 2, 1, INK); B.r(x0 + 2, 20 + y, 1, 1, INK); } else { B.r(x0 - 1, 18 + y, 4, 4, '#fff'); B.r(x0, 18 + y, 2, 4, i ? '#4a2a1c' : '#2a1a14'); B.r(x0, 18 + y, 1, 1, '#fff'); } };
    eye(19); eye(26);
    if (i) {
      B.r(17, 17 + y, 5, 1, INK); B.r(25, 17 + y, 5, 1, INK); B.r(17, 15 + y, 4, 1, hair); B.r(26, 15 + y, 4, 1, hair);
      B.r(16, 23 + y, 3, 2, '#f29a8c'); B.r(28, 23 + y, 3, 2, '#f29a8c');
      B.r(21, 24 + y, 6, 2, '#c94f5e'); B.r(22, 24 + y, 4, 1, '#fff'); B.r(24, 22 + y, 1, 1, sk2);
      B.on(); B.e(18, 11 + y, 11, 6, hair); B.r(10, 10 + y, 5, 14, hair); B.r(13, 14 + y, 3, 5, hair2); B.e(28, 11 + y, 5, 3, hair); B.r(30, 12 + y, 3, 9, hair); B.off();
      B.e(20, 9 + y, 9, 4, hair); B.r(13, 8 + y, 6, 1, hi); B.r(17, 6 + y, 7, 1, hair2); B.r(12, 11 + y, 7, 1, hair2); B.r(22, 9 + y, 6, 1, hi); B.r(27, 12 + y, 3, 1, hair2);
    } else {
      B.r(18, 15 + y, 5, 2, hair); B.r(25, 15 + y, 5, 2, hair);
      // barba con canas
      const bd = '#5a5262'; B.on(); B.r(12, 22 + y, 3, 5, bd); B.r(15, 25 + y, 16, 5, bd); B.r(30, 23 + y, 3, 4, bd); B.off();
      B.e(23, 27 + y, 7, 4, bd); B.r(21, 25 + y, 5, 1, '#b5605a');
      for (const [a, b] of [[17, 26], [19, 28], [22, 29], [25, 28], [28, 26], [21, 27], [24, 30], [14, 24], [27, 29], [23, 27]]) B.r(a, b + y, 1, 1, hi);
      // bigote de puntas curvadas
      B.r(18, 23 + y, 12, 2, INK); B.r(15, 23 + y, 4, 1, INK); B.r(14, 21 + y, 1, 2, INK); B.r(15, 20 + y, 2, 1, INK); B.r(29, 23 + y, 4, 1, INK); B.r(33, 21 + y, 1, 2, INK); B.r(31, 20 + y, 2, 1, INK); B.r(23, 23 + y, 1, 1, skin);
      // pelo ondulado hacia arriba
      B.r(12, 12 + y, 3, 9, hair2); B.r(13, 14 + y, 1, 5, hi);
      B.e(22, 10 + y, 10, 4, hair);
      for (const [a, b, r] of [[14, 9, 3], [18, 7, 4], [23, 6, 4], [28, 8, 4], [31, 11, 2]]) B.e(a, b + y, r, r - .5, hair);
      for (const [a, b] of [[14, 8], [15, 7], [18, 5], [19, 4], [20, 5], [24, 4], [25, 5], [28, 6], [29, 7], [21, 9], [26, 9], [16, 10], [12, 11]]) B.r(a, b + y, 2, 1, hair2);
      for (const [a, b] of [[17, 6], [22, 4], [27, 7], [13, 10], [31, 10], [30, 13], [24, 8]]) B.r(a, b + y, 1, 2, hi);
    }
  }));
}

/* ---------- los diez ---------- */
const PETS = [
  { n: 'Aurora', f: 'Paciencia', p: 'Escudo', d: 'Cubre a los dos por 6 segundos.', c: '#c792ff', cd: 12 },
  { n: 'Amatista', f: 'Templanza', p: 'Calma', d: 'Congela a los enemigos.', c: '#a06bff', cd: 12 },
  { n: 'Mikael', f: 'Fe', p: 'Espada de luz', d: 'Lanza una espada que hiere hasta a los jefes.', c: '#6ea0ff', cd: 5 },
  { n: 'Serafiel', f: 'Gozo', p: 'Alas', d: 'Un salto más en el aire.', c: '#ffd23f', cd: 0 },
  { n: 'Castiel', f: 'Bondad', p: 'Rescate', d: 'Trae a tu pareja a tu lado y la levanta.', c: '#7ee081', cd: 14 },
  { n: 'Querubiel', f: 'Humildad', p: 'Muro', d: 'Crea un bloque de luz: detiene enemigos y sirve de escalón.', c: '#f5a3ff', cd: 6 },
  { n: 'Jofiel', f: 'Esperanza', p: 'Sombra', d: 'Nadie puede verte ni dañarte por 5 segundos.', c: '#5eead4', cd: 12 },
  { n: 'Sariel', f: 'Mansedumbre', p: 'Sanar', d: 'Los dos recuperan un fruto.', c: '#ff8cc0', cd: 15 },
  { n: 'Luna', f: 'Benignidad', p: 'Luz', d: 'Ilumina lo oscuro y revela lo oculto.', c: '#ff9f43', cd: 10, dog: 1 },
  { n: 'Estrella', f: 'Gratitud', p: 'Embestida', d: 'Corre brillando y rompe rocas.', c: '#ff7f50', cd: 1.2, dog: 1 }
];
function petSprite(id, pose) { // walk0..3 sleep sit; sit1: sentado con la cola al otro lado, sitb: parpadea
  return once('p' + id + pose, () => mk(46, 38, B => {
    const dog = PETS[id].dog, wk = pose.startsWith('walk') ? +pose[4] : -1, sit = pose.startsWith('sit'), cola = pose === 'sit1', ojosC = pose === 'sitb', zz = pose === 'sleep';
    const W = '#fbf6ef', K = '#2a2430', K2 = '#453c4e';
    const base = [W, '#33262a', W, K, '#a08262', K, '#1d1a26', '#342a2c', W, W][id];
    const legC = [W, '#33262a', W, W, W, K, '#1d1a26', '#342a2c', W, W][id];
    const tailC = [K, '#33262a', K, K, '#5a4636', K, '#1d1a26', '#342a2c', W, W][id];
    const y = zz ? 7 : 0, st = k => wk < 0 ? 0 : [2, 0, -2, 0][(wk + k) % 4], lf = k => wk < 0 ? 0 : [0, 1, 0, 0][(wk + k) % 4];
    if (!dog) {
      if (zz) { B.e(17, 30, 13, 6, base); B.l(5, 31, 14, 35, 3, tailC); }
      else {
        const tw = wk < 0 ? cola ? -2 : 0 : wk % 2;
        B.l(8, 24, 4, 18, 3, tailC); B.l(4, 18, 5 + tw, 9, 3, tailC); B.l(5 + tw, 9, 8 + tw, 7, 3, tailC);
        if (sit) { B.e(16, 27, 9, 8, base); B.e(20, 22, 7, 7, base); B.r(11, 33, 8, 3, legC); B.r(22, 26, 3, 10, legC); B.r(26, 26, 3, 10, legC); }
        else { B.r(10 + st(2), 27, 3, 9 - lf(2), legC); B.r(24 + st(0), 27, 3, 9 - lf(0), legC); B.e(17, 24, 11, 6.5, base); B.r(13 + st(0), 27, 3, 9 - lf(1), legC); B.r(27 + st(2), 27, 3, 9 - lf(3), legC); }
      }
      // marcas del cuerpo
      B.on();
      const by = zz ? 6 : 0;
      if (id === 0) { B.e(12, 20 + by, 10, 6, K); B.e(20, 17 + by, 6, 4, K); }
      if (id === 1) { for (const [a, b, r, s] of [[9, 21, 3, 2], [15, 19, 3, 1.5], [20, 24, 3, 2], [13, 27, 3, 1.5], [24, 20, 2, 2], [5, 12, 2, 2], [11, 32, 2, 2]]) B.e(a, b + by, r, s, '#b5682e'); for (const [a, b] of [[10, 21], [16, 19], [21, 24]]) B.r(a, b + by, 2, 1, '#e39a50'); B.e(27, 26 + by, 3, 4, W); B.r(26, 33, 6, 4, W); }
      if (id === 2) { B.e(9, 20 + by, 5, 4, K); }
      if (id === 3) { B.e(27, 26, 5, 6, W); B.r(24, 28, 3, 5, K); B.r(8, 34, 26, 3, '#f7b7ad'); }
      if (id === 4) { B.e(17, 29 + by, 13, 4, W); B.e(27, 25 + by, 4, 6, W); for (const a of [8, 12, 16, 20]) B.l(a, 17 + by, a + 1, 23 + by, 2, '#4d3b2f'); B.r(3, 10, 6, 2, '#2e231e'); B.r(3, 15, 6, 2, '#2e231e'); }
      if (id === 5) { B.e(27, 26 + by, 4, 6, W); B.r(8, 33, 26, 4, W); B.e(14, 29 + by, 5, 1.5, W); }
      if (id === 6) { B.e(15, 19 + by, 8, 1.5, '#3b3a5c'); }
      if (id === 7) { B.e(15, 20 + by, 8, 2, '#57443e'); B.e(22, 24 + by, 3, 2, '#4a3935'); }
      B.off();
      // cabeza
      const hy = 14 + (zz ? 13 : sit ? -2 : 0), hx = zz ? 28 : sit ? 25 : 31;
      const ear = [K, '#33262a', K, K, '#8a6d50', K, '#1d1a26', '#342a2c'][id];
      B.t(hx - 6, hy - 13, 4, 8, ear); B.t(hx + 6, hy - 13, 4, 8, ear); B.r(hx - 7, hy - 8, 2, 4, '#d99a9a'); B.r(hx + 5, hy - 8, 2, 4, '#d99a9a');
      B.e(hx, hy, 9.5, 7.6, [W, '#33262a', W, K, '#a08262', K, '#1d1a26', '#342a2c'][id]);
      B.on();
      if (id === 0) { B.e(hx - 6, hy - 3, 6, 6, K); B.e(hx + 7, hy - 3, 5, 6, K); B.r(hx - 9, hy - 8, 18, 3, K); B.r(hx - 1, hy - 5, 3, 9, W); }
      if (id === 1) { B.e(hx + 5, hy, 6, 8, '#d9945a'); B.r(hx, hy - 8, 2, 8, '#e8b070'); B.e(hx + 2, hy + 5, 6, 3, '#f0cfa0'); B.e(hx - 6, hy + 5, 3, 2, '#c98a50'); B.r(hx - 3, hy + 6, 7, 3, W); }
      if (id === 2) { B.e(hx - 5, hy - 5, 7, 5, K); B.e(hx + 6, hy - 5, 5, 5, K); B.r(hx, hy - 5, 2, 6, W); B.e(hx + 5, hy + 4, 2.5, 2.2, K); }
      if (id === 3) { B.e(hx, hy + 5, 6, 4, W); B.r(hx - 1, hy - 5, 3, 9, W); }
      if (id === 4) { B.r(hx - 6, hy - 8, 2, 5, '#4d3b2f'); B.r(hx - 1, hy - 8, 2, 4, '#4d3b2f'); B.r(hx + 4, hy - 8, 2, 5, '#4d3b2f'); B.e(hx, hy + 5, 6, 4, W); B.r(hx, hy - 3, 2, 6, W); B.r(hx - 10, hy + 1, 3, 1, '#4d3b2f'); B.r(hx + 7, hy + 1, 3, 1, '#4d3b2f'); }
      if (id === 5) { B.r(hx, hy - 6, 2, 5, W); B.e(hx - 6, hy + 4, 3, 2.5, W); B.e(hx + 6, hy + 5, 3, 2, W); B.r(hx - 4, hy + 6, 9, 2, W); }
      if (id === 6) { B.r(hx - 6, hy - 6, 12, 1, '#3b3a5c'); }
      if (id === 7) { B.e(hx + 6, hy - 2, 4, 4, '#6b564e'); }
      B.off();
      const ec = ['#d3d84a', '#b9cf5a', '#c8c850', '#b98a3a', '#8cc152', '#b5c04e', '#ffc93c', '#e8b83a'][id];
      if (zz) { B.r(hx - 6, hy + 1, 4, 1, id > 4 || id === 1 ? '#c9b8d8' : INK); B.r(hx + 3, hy + 1, 4, 1, id > 4 || id === 1 ? '#c9b8d8' : INK); }
      else if (ojosC) for (const a of [hx - 6, hx + 3]) B.r(a, hy, 4, 1, id > 4 || id === 1 ? '#c9b8d8' : INK);
      else for (const a of [hx - 6, hx + 3]) { B.r(a, hy - 2, 4, 4, ec); B.r(a + 2, hy - 2, 1, 4, INK); B.r(a + 1, hy - 2, 1, 1, '#fff'); }
      const nose = [1, 3, 4].includes(id) || id === 0 ? '#f08a92' : id === 2 || id === 5 ? '#4a3a40' : '#5a4650';
      B.r(hx - 1, hy + 2, 3, 2, nose); B.r(hx, hy + 4, 1, 1, '#7a4a55'); B.r(hx - 2, hy + 5, 2, 1, id > 5 ? '#8a7a96' : '#7a4a55'); B.r(hx + 1, hy + 5, 2, 1, id > 5 ? '#8a7a96' : '#7a4a55');
      const wh = id > 4 || id === 1 ? '#b9b0c8' : '#d8d0dc'; B.r(hx - 12, hy + 3, 3, 1, wh); B.r(hx + 10, hy + 3, 3, 1, wh);
    } else {
      const tan = '#c97f45';
      if (zz) { B.e(17, 31, 13, 5, W); }
      else {
        const tg = wk < 0 ? (cola ? -1 : sit ? 3 : 0) : wk % 2 * 2; B.l(7, 21, 3 + tg, 12, 3, W);
        if (sit) { B.e(15, 28, 8, 8, W); B.l(16, 26, 24, 20, 10, W); B.r(10, 33, 9, 3, W); B.r(23, 24, 3, 12, W); B.r(27, 24, 3, 12, W); }
        else { B.r(9 + st(2), 24, 3, 12 - lf(2), W); B.r(24 + st(0), 24, 3, 12 - lf(0), W); B.e(17, 22, 12, 5.5, W); B.e(26, 20, 5, 6, W); B.r(12 + st(0), 24, 3, 12 - lf(1), W); B.r(27 + st(2), 24, 3, 12 - lf(3), W); }
      }
      if (id === 9) { B.on(); B.e(12, (sit ? 26 : 19) + y, 5, 4, K); B.off(); }
      const hx = zz ? 29 : 31, hy = zz ? 28 : sit ? 11 : 12;
      if (!zz) { B.l(27, 21, hx - 1, hy + 4, 7, W); B.r(hx - 7, hy + 7, 11, 2, id === 8 ? '#ff4f7d' : '#e23c4c'); B.r(hx, hy + 9, 2, 2, '#ffd76a'); }
      B.e(hx, hy, 8.5, 7.5, K);
      if (id === 8 && !zz) { B.t(hx - 7, hy - 14, 4, 10, K); B.t(hx + 6, hy - 14, 4, 10, K); B.r(hx - 8, hy - 9, 2, 5, '#c98f86'); B.r(hx + 5, hy - 9, 2, 5, '#c98f86'); }
      else { B.e(hx - 8, hy - 3, 3, 6, K2); B.e(hx + 8, hy - 3, 3, 6, K2); B.r(hx - 10, hy - 6, 4, 2, K); B.r(hx + 7, hy - 6, 4, 2, K); }
      B.on(); B.r(hx - 1, hy - 8, 3, 9, W); B.off();
      B.r(hx - 6, hy - 5, 3, 2, tan); B.r(hx + 4, hy - 5, 3, 2, tan); B.e(hx - 5, hy + 4, 3, 2.5, tan); B.e(hx + 6, hy + 4, 3, 2.5, tan);
      B.e(hx + 1, hy + 4, 4.5, 4, W);
      if (zz) { B.r(hx - 5, hy, 3, 1, '#b9b0c8'); B.r(hx + 4, hy, 3, 1, '#b9b0c8'); } else if (ojosC) { B.r(hx - 5, hy, 3, 1, '#b9b0c8'); B.r(hx + 4, hy, 3, 1, '#b9b0c8'); } else for (const a of [hx - 5, hx + 4]) { B.r(a, hy - 2, 3, 3, '#7a4624'); B.r(a + 1, hy - 1, 2, 2, INK); B.r(a, hy - 2, 1, 1, '#fff'); }
      B.r(hx - 1, hy + 1, 4, 3, INK); B.r(hx, hy + 1, 1, 1, '#8a8296'); B.r(hx + 1, hy + 4, 1, 2, INK); B.r(hx - 1, hy + 6, 5, 1, INK); if (wk >= 0 || sit) B.r(hx, hy + 7, 3, 2, '#ff7b8a');
    }
  }, { ink: id === 6 ? '6f6cc0' : id === 7 ? '7a5f86' : '1c1230' }));
}

/* ---------- espíritus de la fusión ---------- */
const lionSprite = calm => once('lion' + (calm ? 1 : 0), () => mk(96, 96, B => {
  for (let r = 0; r < 3; r++) for (let a = 0; a < 26; a++) { const an = a / 26 * 6.283 + r * .12, R = 42 - r * 7; B.l(48, 46, 48 + Math.cos(an) * R, 46 + Math.sin(an) * R * .98, 7 - r, ['#d98a1c', '#f3b33a', '#ffd76a'][r]); }
  B.e(48, 48, 22, 23, '#f6cf86'); B.e(31, 28, 6, 6, '#e8a94a'); B.e(65, 28, 6, 6, '#e8a94a'); B.e(31, 29, 3, 3, '#8a4a22'); B.e(65, 29, 3, 3, '#8a4a22');
  B.r(44, 34, 8, 20, '#ffe2a8'); B.e(48, 60, 12, 8, '#fff3d6'); B.t(48, 53, 1, 1, INK); B.r(43, 53, 10, 4, '#7a3f28'); B.r(45, 57, 6, 2, '#7a3f28'); B.r(47, 59, 2, 5, '#7a3f28'); B.l(47, 64, 42, calm ? 65 : 66, 2, '#7a3f28'); B.l(49, 64, 54, calm ? 65 : 66, 2, '#7a3f28'); if (calm) { B.r(38, 62, 3, 2, '#7a3f28'); B.r(55, 62, 3, 2, '#7a3f28'); }
  for (const a of [34, 54]) { B.r(a, 43, 9, 5, '#fff6c0'); B.r(a + 3, 43, 4, 5, '#c47a10'); B.r(a + 4, 44, 2, 3, INK); }
  if (calm) { B.l(33, 39, 38, 37, 2, '#c98a3a'); B.l(38, 37, 43, 39, 2, '#c98a3a'); B.l(63, 39, 58, 37, 2, '#c98a3a'); B.l(58, 37, 53, 39, 2, '#c98a3a'); } else { B.l(33, 40, 43, 42, 2, '#a5611f'); B.l(63, 40, 53, 42, 2, '#a5611f'); } B.e(48, 72, 7, 5, '#fff3d6');
}, { ink: 'b5701a' }));
const doveSprite = f => once('dove' + f, () => mk(40, 34, B => {
  const c = '#ffffff', s = '#dfe9ff'; B.e(20, 20, 10, 5, c); B.e(30, 16, 4, 4, c); B.r(34, 16, 3, 1, '#ffb347'); B.r(31, 15, 1, 1, INK); B.t(7, 17, 5, 7, s);
  if (f) { for (let k = 0; k < 6; k++) B.l(18 + k, 18, 8 + k * 3, 3 + k, 3, k % 2 ? s : c); } else { for (let k = 0; k < 5; k++) B.l(18 + k, 20, 9 + k * 3, 30 - k, 3, k % 2 ? s : c); }
}, { ink: '8ea2d8' }));
const wingSprite = f => once('wing' + f, () => mk(30, 40, B => {
  const up = [0, 7, 14][f]; for (let k = 0; k < 8; k++) B.l(28, 18 + k * .8, 4 + k * 2.4, 4 + up + k * 3.2, 4, k % 2 ? '#dfe9ff' : '#ffffff'); B.l(28, 16, 5, 3 + up, 3, '#fff6cf');
}, { ink: '9aa8dc' }));

/* ---------- enemigos y jefes ---------- */
const foeSprite = (k, f, c) => once('foe' + k + f + c, () => mk(36, 34, B => {
  if (k === 'fly') { for (const s of [-1, 1]) for (let q = 0; q < 4; q++) B.l(18 + s * 6, 17, 18 + s * (15 - q), (f ? 8 : 22) + q * 3, 3, '#43206b'); B.e(18, 17, 8, 7.5, c); }
  else { B.e(18, 20, 11, 11, c); for (let q = 0; q < 5; q++) B.r(8 + q * 4, 29 + (q + f) % 2 * 2, 3, 3, c); B.l(11, 12, 8, 5, 3, c); B.l(25, 12, 28, 5, 3, c); }
  const y = k === 'fly' ? 14 : 16; B.e(14, 21, 5, 4, 'rgba(255,255,255,.08)'); B.r(12, y, 4, 4, '#ff4a6e'); B.r(20, y, 4, 4, '#ff4a6e'); B.r(14, y + 1, 2, 2, '#fff'); B.r(20, y + 1, 2, 2, '#fff');
  B.r(13, y + 7, 10, 2, INK); for (let q = 0; q < 3; q++) B.r(14 + q * 3, y + 7, 1, 2, '#fff');
}, { ink: 'e05aa0' }));
const BOSS = [
  { n: 'El Miedo', c: '#3d1a66', c2: '#6a35a5', hp: 3 }, { n: 'El Rencor', c: '#1f3f73', c2: '#3f79bd', hp: 3 }, { n: 'La Amargura', c: '#5c3a16', c2: '#a06a28', hp: 4 },
  { n: 'La Envidia', c: '#1c5a3a', c2: '#3aa565', hp: 4 }, { n: 'El Orgullo', c: '#6b1430', c2: '#c02f55', hp: 5 }];
const bossSprite = (i, f) => once('boss' + i + f, () => mk(92, 88, B => {
  const b = BOSS[i], o = f === 1 ? 2 : 0;
  B.e(46, 52 + o, 32, 30 - o, b.c); B.e(46, 44 + o, 24, 18, b.c2); B.e(46, 50 + o, 26, 18, b.c);
  for (let q = 0; q < 8; q++) B.e(18 + q * 8, 80 + (q + f) % 2, 5, 4, b.c);
  B.e(12, 56 + o * 2, 7, 11, b.c); B.e(80, 56 + o * 2, 7, 11, b.c); for (const a of [8, 12, 16, 76, 80, 84]) B.r(a - 1, 65 + o * 2, 2, 5, '#f4ead0');
  if (i === 0) { for (const s of [-1, 1]) { B.l(46 + s * 18, 28, 46 + s * 28, 8, 6, b.c); B.l(46 + s * 28, 8, 46 + s * 22, 4, 4, b.c2); } }
  if (i === 1) for (let q = 0; q < 7; q++) B.t(19 + q * 9, 8 + Math.abs(q - 3) * 5, 5, 24, q % 2 ? '#bfe6ff' : '#7fb8ea');
  if (i === 2) for (let q = 0; q < 9; q++) { const a = Math.PI + q * Math.PI / 8; B.l(46 + Math.cos(a) * 24, 46 + Math.sin(a) * 22, 46 + Math.cos(a) * 40, 46 + Math.sin(a) * 38, 3, '#d9a04a'); }
  if (i === 3) for (let q = 0; q < 5; q++) { const a = Math.PI * (1.15 + q * .175); B.l(46, 40, 46 + Math.cos(a) * 36, 44 + Math.sin(a) * 34, 5, b.c2); B.e(46 + Math.cos(a) * 36, 44 + Math.sin(a) * 34, 4, 4, '#ffe95a'); B.r(45 + Math.cos(a) * 36, 42 + Math.sin(a) * 34, 2, 4, INK); }
  if (i === 4) { B.r(24, 16, 44, 10, '#ffcf4a'); for (let q = 0; q < 5; q++) { B.t(28 + q * 9, 3, 5, 14, '#ffcf4a'); B.r(27 + q * 9, 19, 3, 3, q % 2 ? '#ff4a6e' : '#6ea0ff'); } }
  const e = f === 2; for (const a of [29, 53]) { B.e(a + 5, 45 + o, 7, e ? 2 : 6, '#fff2c8'); if (!e) { B.r(a + 4, 42 + o, 5, 7, '#ff2f58'); B.r(a + 6, 44 + o, 2, 3, INK); } }
  B.l(26, 34 + o, 42, 40 + o, 3, INK); B.l(66, 34 + o, 50, 40 + o, 3, INK);
  B.e(46, 64 + o, 15, 6, INK); for (let q = 0; q < 6; q++) { B.r(33 + q * 5, 59 + o, 3, 4, '#fff'); B.r(35 + q * 4, 66 + o, 2, 3, '#fff'); }
}, { ink: '14081f' }));

/* ---------- objetos ---------- */
const fruitSprite = c => once('fr' + c, () => mk(18, 20, B => { B.e(9, 12, 6, 6, c); B.l(9, 6, 10, 2, 2, '#7a4a2a'); B.e(13, 4, 3, 1.6, '#57d17a'); B.r(6, 9, 2, 3, '#fff'); B.r(8, 8, 2, 1, '#fff'); }));
const gemSprite = () => once('gem', () => mk(20, 20, B => { B.t(10, 1, 3, 7, '#fff6a0'); B.r(1, 7, 18, 3, '#ffe95a'); B.r(3, 10, 14, 2, '#ffd23f'); B.r(4, 12, 12, 2, '#ffd23f'); B.r(4, 14, 4, 3, '#f0a92a'); B.r(12, 14, 4, 3, '#f0a92a'); }));
const swordSprite = () => once('sword', () => mk(40, 16, B => { B.r(12, 6, 24, 4, '#eaf6ff'); B.r(12, 7, 24, 1, '#8be9fd'); B.r(35, 7, 3, 2, '#fff'); B.r(9, 2, 3, 12, '#ffd76a'); B.r(2, 6, 7, 4, '#a5611f'); }, { ink: '5aa0ff' }));
const guardSprite = (i, col) => once('gd' + i + col, () => mk(40, 52, B => { // guardián del otro reino, gris hasta ser bendecido
  const g = (c, x) => col ? c : x, cl = [g('#3fa56a', '#8d8a99'), g('#6fc0f0', '#8d8a99'), g('#e08a3a', '#8d8a99'), g('#f2a6d0', '#8d8a99'), g('#ffcf4a', '#8d8a99')][i], sk = g(['#c98a5c', '#f3c9a5', '#8a5636', '#f0bd92', '#a56c44'][i], '#b5b2be');
  B.t(20, 24, 13, 25, cl); B.r(7, 44, 26, 4, cl); B.r(19, 28, 2, 18, g('#fff3b0', '#aaa7b5')); B.l(12, 32, 6, 40, 4, cl); B.l(28, 32, 34, 40, 4, cl); B.e(20, 17, 8, 8, sk);
  B.on(); B.e(20, 9, 10, 5, g('#4a2f24', '#6f6c7a')); B.off(); B.r(11, 7, 18, 4, g('#ffd76a', '#9a97a5')); for (const a of [13, 20, 27]) B.t(a, 2, 3, 6, g('#ffd76a', '#9a97a5'));
  if (col) { B.r(15, 16, 3, 1, INK); B.r(23, 16, 3, 1, INK); B.r(18, 20, 5, 2, '#c94f5e'); } else { B.r(16, 16, 2, 3, INK); B.r(23, 16, 2, 3, INK); B.r(18, 22, 5, 1, INK); }
}));
