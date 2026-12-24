// Aura divina de cada uno. Su fuerza y color salen de los frutos que le quedan;
// el animal elegido la tiñe con su color, y la amistad con él la hace más grande.
const mezcla = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const TONOS = [[0, '#6b5a8c'], [.2, '#e0405a'], [.4, '#ff7a45'], [.6, '#ffb84a'], [.8, '#ffe08a'], [1, '#fff3c0']];
/** Color del aura: e de 0 a 1 (energía), id del animal o null */
function tonoAura(e, id) {
  e = Math.round(Math.max(0, Math.min(1, e)) * 10) / 10; return once('au' + e + '-' + id, () => { let k = TONOS.findIndex(t => t[0] >= e); if (k < 1) k = 1; const [a, c] = TONOS[k - 1], [b, d] = TONOS[k], base = mezcla(c, d, (e - a) / (b - a)); return id == null ? base : mezcla(base, PETS[id].c, .12 + e * .55); });
}
const silueta = (s, k, c) => once('si' + k + c, () => { const q = canvas(s.width, s.height), x = q.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, s.width, s.height); return q; });
/** Llama que envuelve el cuerpo, en 8 cuadros: borde del color del animal y corazón del color de la energía */
const llama = (c, pet, n, f) => once('ll' + c + pet + n + '-' + f, () => {
  const W = 84, H = 104, q = canvas(W, H), x = q.getContext('2d'), im = x.createImageData(W, H), A = hex(c), B = hex(pet), k = .56 + n * .085, alto = 50 + n * 6, ph = f / 8 * 6.283;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const h = (H - 6 - j) / alto; if (h > 1 || h < -.05) continue; const lado = i < 42 ? 0 : 2.1, base = h < .28 ? 15 + h * 26 : 22.3 * (1 - ((h - .28) / .72) ** 1.7), w = (base + Math.sin(j * .22 + ph + lado) * 2.4 * (.3 + h) + Math.sin(j * .5 + ph * 2 + lado) * 1.1) * k * 1.25, d = 1 - Math.abs(i - 42 + Math.sin(j * .14 + ph) * 2.4 * h) / Math.max(1, w); if (d <= 0) continue;
    const t = BAY[(j & 3) * 4 + (i & 3)], a = d < .13 ? .85 : d < .3 ? (t < .75 ? .66 : .4) : d < .55 ? (t < .6 ? .46 : .28) : t < .4 ? .32 : .2, C = d < .13 ? B : d < .3 ? (t < .5 ? A : B) : A, z = (j * W + i) * 4; im.data[z] = C[0]; im.data[z + 1] = C[1]; im.data[z + 2] = C[2]; im.data[z + 3] = 255 * a * (1 - Math.max(0, h - .6) * 1.1);
  }
  x.putImageData(im, 0, 0); return q;
});
/** Se dibuja detrás del personaje. x, y: pies; e: energía 0 a 1; id: animal elegido; o: { fl, max, piso } */
function aura(i, pose, x, y, e, id, o = {}) {
  const max = !!o.max; if (max) e = 1; const co = id == null ? 0 : corazones(id), c = max ? '#ffc23a' : tonoAura(e, id), pet = max ? '#ffe27a' : id == null ? c : e < .3 ? mezcla(c, PETS[id].c, .3) : PETS[id].c, lat = e <= .21 ? (Math.sin(T * 9) > -.2 ? 1 : .3) : .9 + .1 * Math.sin(T * 3 + i * 2), r = Math.round(28 + e * 20 + co * 3 + (max ? 10 : 0));
  glow(x, y - 24, r, pet, (.16 + .4 * e) * lat);
  const n = Math.min(6, Math.round(e * 4 + co * .4 + (max ? 2 : 0))); x2.globalAlpha = (.62 + e * .3) * lat; spr(llama(c, pet, n, (T * 9 + i * 3 | 0) % 8), x - 42, y - 97, i === 1); x2.globalAlpha = 1;
  // contorno de luz que sigue la figura
  const s = heroSprite(i, pose), q = silueta(s, i + pose, mezcla(c, '#ffffff', e * .35)), sx = x - 22, sy = y - 51; x2.globalAlpha = (.35 + e * .5) * lat; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) spr(q, sx + a, sy + b, o.fl);
  // chispas que suben
  const m = Math.round(3 + e * 9 + co); for (let k = 0; k < m; k++) { const z = (T * (.55 + (k * 7 % 5) * .09) + k * .381) % 1, a = (k * 2.399 + i) % 6.283, X = x + Math.cos(a) * (15 + (k % 3) * 4) + Math.sin(T * 3 + k) * 2, Y = y - 4 - z * (30 + e * 36), h = Math.max(1, Math.round((1 - z) * (2 + e * 4))); x2.globalAlpha = (1 - z) * (.5 + e * .5) * lat; R(X, Y - h, z < .5 ? 2 : 1, h, k % 3 ? pet : '#ffffff'); }
  // anillo a sus pies
  if (o.piso !== 0) for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283 + T * (.6 + e), S = Math.sin(a); x2.globalAlpha = (.35 + .6 * e) * (Math.sin(a * 3) > -.4 ? 1 : .35) * lat; R(x + Math.cos(a) * (17 + e * 6), y + S * 3, 2, 1, k % 2 ? c : pet); }
  // con todos los frutos, destellos del color del animal; más amistad, más destellos
  if (e >= .99) for (let k = 0; k < 2 + co; k++) { const a = T * 1.5 + k * 6.283 / (2 + co) + i, X = x + Math.cos(a) * (r * .55), Y = y - 26 + Math.sin(a) * 23; x2.globalAlpha = .95; R(X - 2, Y, 5, 1, pet); R(X, Y - 2, 1, 5, pet); R(X - 1, Y - 1, 3, 3, '#ffffff'); }
  x2.globalAlpha = 1;
}
/** El animal que tiñe el aura fuera de la partida: el de más amistad entre los de cada uno */
const suAnimal = i => { const m = V.pets.filter((_, k) => k % 2 === i); return m.length ? m.reduce((a, b) => V.am[b] > V.am[a] ? b : a) : V.pets[0] ?? null; };
/** Mascota que da color al aura en el menú y en su reino: la que eligieron en Personalizar o, si no, la de más amistad */
const auraDe = i => { const e = (V.aura?.[i] || 0) - 1; return e >= 0 && V.pets.includes(e) ? e : suAnimal(i); };
function elegirAura(c) {
  if (!V.pets.length) return; NAMES.forEach((n, i) => { el('h3', 'Aura de ' + n, '', c); const g_ = el('div', '', 'diez auras', c), marca = () => [...g_.children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.a === (V.aura[i] || 0)));
    [-1, ...V.pets].forEach(id => { const b = btn('', () => { V.aura[i] = id + 1; save(); if (id >= 0) sfx('animal', id); marca(); }, '', g_); b.dataset.a = id + 1; if (id >= 0) { b.append(petViva(id)); el('span', PETS[id].n, '', b); el('i', '', '', b).style.background = PETS[id].c; } else { el('span', 'Automática', '', b); el('small', 'La de más amistad', '', b); } }); marca(); });
  el('p', 'En la partida, el aura toma el color de la mascota que lleves.', '', c);
}
