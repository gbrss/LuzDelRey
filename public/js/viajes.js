// Expediciones: cinco mundos que se cruzan en un vehículo. Uno maneja y el otro alumbra; en cada posta cambian de puesto.
// Manda el teléfono de quien maneja (vehículo, choques, sombra); la luz y lo que toca las decide quien alumbra.
let VJ = null;
const HV = 56, RAPIDEZ = [185, 205, 165, 160, 185], MUSV = 13;
const yoManejo = () => !NET.on || NET.me === VJ.con, yoAlumbro = () => !NET.on || NET.me !== VJ.con;
const hueco = (L, x) => L.hu.some(h => x > h[0] && x < h[1]);
const curva = (P, x) => { let i = P.i || 0; if (i >= P.length - 1 || P[i][0] > x) i = 0; while (i < P.length - 2 && P[i + 1][0] <= x) i++; P.i = i; const [a, b] = P[i], [c, d] = P[i + 1] || [a + 1, b]; if (x <= a) return b; if (x >= c) return d; const t = (x - a) / (c - a); return b + (d - b) * (1 - Math.cos(t * Math.PI)) / 2; };
const ola = (x, t) => 372 + Math.sin(x / 70 + t * 1.6) * 9 + Math.sin(x / 31 - t * 2.1) * 4;

/* ---------- mapas ---------- */
const RUTAS = [
  'llano loma malo relA hueco bloque cae camp fijo resorteR malos bloque loma hueco valle camp fijo2 malo rampaR cae bloque malos resorte hueco llano',
  'llano valle malo hueco cae bloque relA rampa camp fijo malos resorteR hueco bloque cae loma camp rampaR fijo2 malo hueco cae bloque valle malos llano',
  'llano malo ballena fijo bloque relA rayo camp malos ballenaR fijo rayo bloque malo fijo2 camp rayo ballena malos fijoR bloque malo rayo llano',
  'llano malo estrecho relA bloque fijos corriente camp malos estrecho relB bloque malo fijos corriente camp estrecho malos bloque relC fijos malo llano',
  'llano geiser malo cae relA bloque estrecho camp fijos geiser relB malos cae bloque corriente camp estrecho geiser cae malos relC bloque fijos llano'];
function trazar(w) {
  const m = MUNDOS[w], R_ = rnd(w * 7 + 31), lib = m.libre, L = { w, tr: new Map(), hu: [], ob: [], fr: [], re: [], ca: [], de: [], p: [[-900, lib ? 396 : 372]], q: [[-900, lib ? 52 : 100]] }; let X = 0, n = 0;
  const P = (dx, h) => L.p.push([X + dx, (lib ? 0 : 372) + h]), Q = (dx, h) => L.q.push([X + dx, h]), O = (k, dx, h, o) => L.ob.push({ k, x: X + dx, h, v: { bloque: 3, malo: 1, cae: 1 }[k] || 0, f: n++ * 1.7 % 6.28, ...o }), F = (dx, h) => L.fr.push({ x: X + dx, h }), S = (dx, h, cap) => L.re.push({ x: X + dx, h, v: cap ? 2 : 0 });
  const fila = (dx, c, h, p = 30, arco = 0) => { for (let k = 0; k < c; k++) F(dx + k * p, h + arco * Math.sin((k + .5) / c * Math.PI)); };
  const paso = (a, b, cy, r) => { P(a - 70, 396); Q(a - 70, 52); P(a, cy + r); Q(a, cy - r); P(b, cy + r); Q(b, cy - r); P(b + 70, 396); Q(b + 70, 52); };
  const T_ = lib ? {
    llano: () => (fila(70, 4, .5, 40, -.18), 300), estrecho: () => { const c = [150, 296, 222][n++ % 3]; paso(130, 260, c, 76); fila(140, 4, c, 34); return 400; },
    bloque: () => { paso(150, 210, 224, 62); O('bloque', 180, 286); fila(290, 2, .5); return 370; }, malo: () => (O('malo', 200, .5), fila(270, 2, .3), 330), malos: () => (O('malo', 160, .3), O('malo', 300, .68), fila(210, 2, .7), 420),
    fijos: () => (O('fijo', 120, .24), O('fijo', 250, .74), O('fijo', 380, .28), fila(110, 2, .75), fila(240, 2, .25), 480), geiser: () => (O('geiser', 150, 0), O('geiser', 340, 0), fila(230, 3, .5, 26), 470), cae: () => (O('cae', 120, 0), O('cae', 230, 0), O('cae', 340, 0), fila(160, 3, .7, 60), 430),
    corriente: () => { const s = n++ % 2 ? 1 : -1; O('corriente', 110, 0, { w: 200, s }); fila(140, 5, s > 0 ? .8 : .2, 36); return 390; }, relA: () => (S(210, .14, 1), fila(110, 2, .6), 340), relB: () => (O('fijo', 180, .56), O('fijo', 330, .56), S(256, .84), 440), relC: () => (O('fijo', 180, .44), O('fijo', 330, .44), S(256, .14), 440),
    camp: () => (L.ca.push({ x: X + 170 }), 340)
  } : {
    llano: () => (fila(80, 3, 30), 290), loma: () => { P(70, 0); P(190, -46); P(270, -46); P(400, 0); fila(190, 3, 28); return 430; }, valle: () => { P(60, 0); P(170, 28); P(250, 28); P(360, 0); fila(170, 3, 26); return 390; },
    hueco: () => { L.hu.push([X + 160, X + 230]); fila(165, 3, 62, 28, 22); return 370; }, rampa: r => { P(50, 0); P(150, -30); L.hu.push([X + 152, X + 246]); P(247, -6); P(330, 0); r ? S(204, 96) : fila(170, 3, 80, 28, 16); return 400; }, rampaR: () => T_.rampa(1),
    fijo: r => { O('fijo', 190, 0); r === 1 ? S(190, 88) : fila(165, 3, 66, 26, 16); return 350; }, fijoR: () => T_.fijo(1), fijo2: () => (O('fijo', 150, 0), O('fijo', 370, 0), fila(230, 3, 30), 500), bloque: () => (O('bloque', 210, 0), fila(280, 2, 30), 360),
    malo: () => (O('malo', 210, 50), fila(280, 2, 30), 350), malos: () => (O('malo', 180, 58), O('malo', 330, 44), fila(230, 2, 86), 450), cae: () => (O('cae', 160, 0), O('cae', 300, 0), fila(200, 2, 30), 400),
    resorte: r => { O('resorte', 140, 0); r === 1 ? S(232, 158) : fila(196, 4, 128, 28, 26); return 430; }, resorteR: () => T_.resorte(1), ballena: r => { O('geiser', 160, 0, { b: 1 }); r === 1 ? S(212, 176) : fila(190, 4, 134, 28, 22); return 430; }, ballenaR: () => T_.ballena(1),
    rayo: () => (O('rayo', 170, 0), O('rayo', 350, 0), fila(230, 3, 30, 26), 490), relA: () => (S(220, 132, 1), fila(130, 2, 30), 350), camp: () => (L.ca.push({ x: X + 170 }), 340)
  };
  for (const t of RUTAS[w].split(' ')) { const a = X, l = T_[t](); X += l; if (!lib) P(0, 0); else { P(0, 396); Q(0, 52); } if (!m.agua) for (let x = a + 14; x < X - 14; x += 34 + R_() * 46) if (!hueco(L, x - 26) && !hueco(L, x + 26) && !L.ob.some(o => ['bloque', 'fijo', 'resorte', 'geiser'].includes(o.k) && Math.abs(o.x - x) < 46) && !L.ca.some(c => Math.abs(c.x - x) < 60)) L.de.push({ k: DVS[w][R_() * DVS[w].length | 0], x }); }
  if (m.agua) for (let x = 260, k = 0; x < X; x += 420, k++) L.de.push({ k: k % 3 === 2 ? 'delfin' : 'boya', x }); L.x1 = X; L.p.push([X + 1, lib ? 396 : 372]); L.q.push([X + 1, lib ? 52 : 100]);
  L.F = m.agua ? x => ola(x, VJ ? VJ.tm : 0) : x => curva(L.p, x); L.C = lib ? x => curva(L.q, x) : m.dentro ? x => 84 + Math.sin(x / 97) * 17 + Math.sin(x / 41) * 9 : null; const Y = o => lib ? o.h > 1 ? o.h : L.C(o.x) + (L.F(o.x) - L.C(o.x)) * o.h : (m.agua ? 372 : L.F(o.x)) - o.h;
  for (const l of [L.ob, L.fr, L.re]) for (const o of l) o.y = Y(o); for (const o of L.ob) if (o.k === 'cae') { o.y0 = o.y = lib || m.dentro ? L.C(o.x) + 34 : 205; o.s = 0; } L.minF = Math.min(...L.p.map(q => q[1])); L.maxC = lib ? Math.max(...L.q.map(q => q[1])) : 112; return L;
}

/* ---------- partida ---------- */
function iniciaV(w, con, o = {}) { CTA.v++;
  ev('vini', w, con, o = { ...o, dif: o.dif ?? OPC.dif }); stopVoice(); closePick(); screen = ''; scene = null; for (const k in keys) keys[k] = false; const D = DIF[o.dif], hm = o.dif === 0 ? 7 : o.dif === 2 ? 4 : 5, a = suAnimal(0), b = suAnimal(1);
  VJ = { w, con, dif: o.dif, modo: modo(), x: 70, y: 0, vx: 0, vy: 0, a: 0, on: true, vg: 0, safe: 70, hp: hm, hm, amor: 0, inv: 2, esc: 0, hielo: 0, luz: 0, boost: 0, jun: [-9, -9], buf: 0, ap: -.12, cool: 0, tiros: [], parts: [], t: 0, tm: 0, check: 70, ca: 0, cambio: 0, S: null, orb: [], meta: 0, fin: 0, fade: 0, caidas: 0, pet: [a, b === a ? V.pets.find(q => q !== a) ?? null : b], cds: {}, tp: 0, net: null, age: 0, D };
  const J = VJ; J.L = trazar(w); J.y = J.L.F(J.x) - (MUNDOS[w].libre ? 130 : 0); if (o.f) rearmaV(o.f); NET.menu = false; NET.heard = Date.now(); entraV(); if (!o.f) { vozV(w); say(MUNDOS[w].d); msgT = 9; sfx('inicio'); }
}
function entraV() { VJ.hold = false; mode = 'viaje'; scene = null; screen = ''; stopVoice(); for (const k in keys) keys[k] = false; mainEl.className = (yo() >= 0 ? 'online ' : '') + 'viaje' + (yo() >= 0 ? ' j' + yo() : ''); box.style.display = 'none'; box.className = ''; cam = VJ.x - vw * .3; camY = 0; if (VJ.S && !VJ.S.mu) music(VJ.w, 0, 1); else music(MUSV + VJ.w); prepara(BOSSM + VJ.w, FIN); botonesV(); sizeNow(); guiaTeclas(); }
function vozV(w) { if (!SND.ctx) return; const J = VJ; loadVoice({ src: 'viaje' + w }).then(b => { if (!b || VJ !== J || mode !== 'viaje') return; stopVoice(); const s = VOZ.src = SND.ctx.createBufferSource(); s.buffer = b; s.connect(SND.voz); s.onended = () => { if (VOZ.src === s) VOZ.src = null; }; s.start(SND.ctx.currentTime + .4); }); }
function botonesV() {
  lema();
  document.querySelectorAll('.p').forEach((p, i) => {
    const J = VJ, gu = J.con === i, lib = MUNDOS[J.w].libre, q = k => p.querySelector(`[data-k$=${k}]`), pon = (k, t, a) => { q(k).textContent = t; q(k).setAttribute('aria-label', NAMES[i] + ', ' + a); }; p.classList.toggle('alumbra', !gu);
    if (gu) { pon('l', '◀', 'frenar'); pon('r', '▶', 'avanzar'); pon('j', '▲', lib ? 'subir' : 'saltar'); } else { pon('l', '↑', 'apuntar más arriba'); pon('r', '↓', 'apuntar más abajo'); pon('j', '✦', 'lanzar luz'); } pon('d', '¡Juntos!', 'impulso de los dos');
    const b = p.querySelector('.pow'), id = J.pet[i]; b.innerHTML = ''; if (id == null) b.textContent = 'Sin mascota'; else { const c = petViva(id, 'quieta', 1); const s = document.createElement('span'); s.textContent = PODV[id][0]; b.append(c, s, document.createElement('i')); }
    const c = p.querySelector('.cam'); c.innerHTML = ''; const n = document.createElement('span'), e = document.createElement('em'); n.textContent = NAMES[i] + (gu ? ': maneja' : ': alumbra'); e.textContent = V.pets.length ? 'Cambiar mascota' : ''; c.append(n, e);
  });
}
const quitaBotonesV = () => document.querySelectorAll('.p').forEach((p, i) => { p.classList.remove('alumbra', 'listo'); for (const [k, t, a] of [['l', '◀', 'izquierda'], ['r', '▶', 'derecha'], ['j', '▲', 'saltar']]) { const b = p.querySelector(`[data-k$=${k}]`); b.textContent = t; b.setAttribute('aria-label', NAMES[i] + ' ' + a); } });
// lo que hace cada animal a bordo: nombre, efecto, segundos, descanso
const PODV = [['Escudo', 'esc', 6, 14], ['Calma', 'hielo', 5, 14], ['Espada', 'espada', 0, 9], ['Alas', 'salto', 0, 7], ['Rescate', 'cura', 1, 18], ['Muro', 'esc', 5, 12], ['Sombra', 'esc', 5, 13], ['Sanar', 'cura', 1, 16], ['Luz', 'luz', 12, 14], ['Embestida', 'turbo', 2.4, 9]];
function poderV(i) { const J = VJ, id = J.pet[i]; if (J.fin || J.cambio > 0) return; if (id == null) return say('Rescaten mascotas en los reinos para que los acompañen.'); if (J.cds[id] > 0) return say(PETS[id].n + ' descansa ' + Math.ceil(J.cds[id]) + ' s.'); ev('vp', i, id); usaPoderV(i, id); }
function usaPoderV(i, id) {
  const J = VJ, [n, k, s, cd] = PODV[id]; J.pet[i] = id; J.cds[id] = cd * (1 - corazones(id) * .06); sfx('p' + id); vb(J.x, J.y - 30, PETS[id].c, 26); say(PETS[id].n + ': ' + n + '.'); if (k === 'esc' || k === 'hielo' || k === 'luz') J[k] = s; if (k === 'cura') J.hp = Math.min(J.hm, J.hp + 1); if (k === 'turbo') { J.turbo = s; J.inv = Math.max(J.inv, s); } if (k === 'salto' && yoManejo()) { J.vy = MUNDOS[J.w].libre ? -240 : -560; J.on = false; }
  if (k === 'espada') { const [x, y] = foco(J); J.tiros.push({ x, y, vx: 520, vy: 0, t: .9, esp: 1 }); if (yoAlumbro()) { J.L.ob.forEach((o, j) => { if (o.v > 0 && o.x > J.x - 20 && o.x < J.x + 340) golpeV(j, 9); }); if (J.S && !J.S.mu && Math.abs(J.S.x - J.x) < 340) golpeS(2, 1); } }
}
function juntosV(i, remoto) {
  const J = VJ; if (J.fin || J.boost > 0) return; if (J.amor < 100) { if (!remoto) say('Junten frutos y ayuden a las criaturas para llenar el amor.'); return; } J.jun[i] = J.t; if (!remoto) ev('vj', i); sfx('c3'); vpop(J.x, J.y - 70, '♥', '#ff6b81');
  if (Math.abs(J.jun[0] - J.jun[1]) < 2.6) { J.jun = [-9, -9]; J.amor = 0; J.boost = 6.5; J.inv = 6.5; vib([40, 60, 40, 60, 140]); sfx('fuse'); shake = .35; vb(J.x, J.y - 30, '#ffd76a', 60, 220); say('¡Juntos! El León y la Paloma los llevan.'); } else if (!remoto) say('¡Ahora ' + NAMES[1 - i] + ' también, rápido!'); else say(NAMES[i] + ' ya está listo. ¡Toca Juntos!'.replace('listo', i ? 'lista' : 'listo'));
}
function elegirV(i) { if (yo() >= 0) i = yo(); if (!V.pets.length) return say('Rescaten mascotas en los reinos para que los acompañen.'); const J = VJ, c = caja('Mascota de ' + NAMES[i], ''), g_ = el('div', '', 'diez', c); V.pets.forEach(id => { const b = btn('', () => { if (J.pet[1 - i] === id) return; J.pet[i] = id; ev('va2', i, id); sfx('animal', id); closePick(); botonesV(); }, '', g_), k = petViva(id, J.pet[i] === id ? 'camina' : J.cds[id] > 0 ? 'duerme' : 'quieta'); b.append(k); el('span', PETS[id].n, '', b); el('small', J.pet[1 - i] === id ? 'Con ' + NAMES[1 - i] : J.cds[id] > 0 ? 'Descansa ' + Math.ceil(J.cds[id]) + ' s' : PODV[id][0], '', b); b.disabled = J.pet[1 - i] === id; b.setAttribute('aria-pressed', J.pet[i] === id); }); }

/* ---------- utilidades ---------- */
function vb(x, y, c, n, v = 110) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, s = v * (.3 + Math.random()); VJ.parts.push({ x, y, vx: Math.cos(a) * s + VJ.vx * .5, vy: Math.sin(a) * s - 40, c, t: .5 + Math.random() * .5, g: 200 }); } }
const vpop = (x, y, s, c = '#fff') => VJ.parts.push({ x, y, vx: VJ.vx, vy: -34, c, t: 1.3, s, g: 0 });
const gira = (J, [a, b]) => { const c = Math.cos(J.a), s = Math.sin(J.a); return [J.x + a * c - b * s, J.y + a * s + b * c]; }, foco = J => gira(J, VEH[J.w].foco);
/** Fase de géiseres, ballenas y rayos: 0 quieto, 1 avisa, 2 activo */
const fase = (o, t) => { const q = (t + o.f) % 3.4; return o.b ? q < .5 ? 0 : q < 1.1 ? 1 : 2 : q < 1.3 ? 0 : q < 2.2 ? 1 : 2; };
const donde = (o, t) => o.am ? [o.x + o.am * 60, o.y - o.am * o.am * 34 + Math.sin(o.am * 7) * 8] : [o.x + Math.sin(t * .9 + o.f) * 24, o.y + Math.sin(t * 2.1 + o.f) * 15];

/* ---------- lo que pasa en el camino (se aplica en los dos teléfonos) ---------- */
function golpeV(i, f) { const J = VJ, o = J.L.ob[i]; if (!o || o.v <= 0) return; ev('vg', i, f); o.v -= f; const [x, y] = o.k === 'malo' ? donde(o, J.tm) : [o.x, o.k === 'bloque' ? o.y - 60 : o.y]; if (o.v > 0) { sfx('tink'); return vb(x, y, '#d9a0ff', 8); } if (o.k === 'malo') { o.am = .01; J.amor = Math.min(100, J.amor + 12); sfx('amiga'); vb(x, y, '#ff9dc6', 18); vpop(x, y - 20, '¡Amiga!', '#ffb0d6'); } else { J.amor = Math.min(100, J.amor + 7); o.fuera = .01; sfx(o.k === 'bloque' ? 'rock' : 'hielo2'); vb(x, y, MUNDOS[J.w].luz, o.k === 'bloque' ? 40 : 14, 150); } }
function tomaF(i) { const J = VJ, f = J.L.fr[i]; if (!f || f.got) return; ev('vf', i); f.got = 1; const antes = Math.floor(J.hp); J.hp = Math.min(J.hm, J.hp + .34); J.amor = Math.min(100, J.amor + 5); sfx('fruit'); vb(f.x, f.y, MUNDOS[J.w].luz, 8); if (Math.floor(J.hp + .02) > antes) { J.hp = Math.floor(J.hp + .02); vpop(J.x, J.y - 72, '+1', '#7ee081'); } }
function tomaP(i) { const J = VJ, r = J.L.re[i]; if (!r || r.got) return; ev('vr', i); r.got = 1; J.amor = Math.min(100, J.amor + 20); sfx('gem'); vib([20, 30, 60]); vb(r.x, r.y, '#ffe95a', 34, 160); const n = J.L.re.filter(r => r.got).length; say('Pieza del tesoro: ' + n + ' de 3.'); }
function posta(i, x, y) { const J = VJ, c = J.L.ca[i]; if (!c || c.ok) return; ev('vc', i, x, y); c.ok = 1; J.ca = i + 1; J.check = J.safe = c.x; Object.assign(J, { x, y, vx: 0, vy: 0, vg: 0, net: null, cambio: 2.6, ap: -.12, tiros: [], buf: 0 }); J.hp = Math.min(J.hm, Math.floor(J.hp) + 2); J.con = 1 - J.con; for (const k in keys) keys[k] = false; botonesV(); sfx('altar'); vb(c.x, y - 40, '#ffe95a', 34); say('¡Cambio de puesto! Ahora maneja ' + NAMES[J.con] + ' y ' + NAMES[1 - J.con] + ' alumbra.'); msgT = 7; guardaV(); }
function herirV(msg) { const J = VJ; if (J.inv > 0 || J.esc > 0 || J.boost > 0 || J.fin || J.fade || J.cambio > 0) return false; J.inv = J.D.inv + .3; dolorV(msg); ev('vh', msg); if (J.hp < 1) { ev('vcae'); caeV(); } return true; }
function dolorV(msg) { const J = VJ; J.hp = Math.max(0, Math.ceil(J.hp) - 1); shake = .3; vib(80); sfx('hurt'); vb(J.x, J.y - 30, '#ff4a6e', 18); vpop(J.x, J.y - 72, '-1', '#ff8a9a'); if (msg) say(msg); }
function caeV() { const J = VJ; if (J.fade) return; J.fade = 1.6; J.caidas++; sfx('falla'); say('Respiren. Vuelven a la última posta, juntos.'); }
function vuelveV() { const J = VJ; J.hp = J.hm; J.x = J.check; J.vx = J.vy = J.vg = 0; J.y = J.L.F(J.x) - (MUNDOS[J.w].libre ? 130 : 0); J.on = !MUNDOS[J.w].libre; J.inv = 2.5; J.orb = []; J.tiros = []; J.net = null; J.a = 0; J.hun = 0; if (J.S && !J.S.mu) { J.S = null; J.L.x1 = J.check + 160; music(MUSV + J.w); } for (const o of J.L.ob) if (o.k === 'cae' && o.v > 0 && o.x > J.x) { o.s = 0; o.y = o.y0; } }
function iniciaS(x) { const J = VJ; if (J.S) return; ev('vs0', x); const h = 11 + J.dif * 3; J.S = { x: x + 330, y: 200, hp: h, max: h, st: 'entra', t: 2, inv: 0, n: 0, mu: 0 }; J.orb = []; J.check = J.safe = Math.max(J.check, x - 40); music(J.w, 0, 1); sfx('tell'); setTimeout(() => sfx('impacto'), 500); say(MUNDOS[J.w].s + ' les cierra el paso. Quien maneja esquiva; quien alumbra espera a que abra los ojos.'); msgT = 8; guardaV(); }
function golpeS(f, siempre) { const J = VJ, S = J.S; if (!S || S.mu || S.inv > 0) return; if (S.st !== 'abre' && !siempre) { S.inv = .25; sfx('tink'); return; } ev('vsg', f); aplicaS(f); }
function aplicaS(f) { const J = VJ, S = J.S; if (!S || S.mu) return; S.hp -= f; S.inv = .22; S.fl = .2; sfx(f > 1 ? 'golpejefe' : 'stomp'); vb(S.x, S.y, '#ffe95a', 10 + f * 6, 150); if (S.hp <= 0) { S.mu = .01; J.orb = []; J.amor = Math.min(100, J.amor + 40); vib([30, 40, 90]); sfx('muerejefe'); vb(S.x, S.y, MUNDOS[J.w].luz, 90, 280); music(MUSV + J.w); say('¡La luz venció a ' + MUNDOS[J.w].s + '! Sigan hasta la puerta.'); msgT = 8; J.meta = J.x + 640; } }
function lanza(l) { const J = VJ; ev('vo', l); for (const [id, x, y, vx, vy] of l) J.orb.push({ id, x, y, vx, vy, t: 4 }); sfx('shoot'); }
function llegaV() { const J = VJ; if (J.fin) return; ev('vfin'); J.fin = .01; J.orb = []; J.vx = Math.max(60, J.vx); music(null); sfx('win'); vib([30, 50, 30, 50, 90]); say('¡Llegaron juntos!'); }

/* ---------- física del vehículo ---------- */
function mueveV(dt) {
  const J = VJ, L = J.L, m = MUNDOS[J.w], K_ = k => J.cambio <= 0 && !J.fade && !J.fin && keys[J.con + k], D = (K_('r') ? 1 : 0) - (K_('l') ? 1 : 0), rap = J.boost > 0 || J.turbo > 0, max = RAPIDEZ[J.w] * (rap ? 1.45 : 1); J.buf -= dt;
  let want = D > 0 || rap || J.fin ? max * (J.fin ? .6 : 1) : D < 0 ? [-70, 40, -50, -60, 30][J.w] : [0, 110, 30, 45, 95][J.w]; if (J.cambio > 0 || J.fade) want = 0; const x0 = J.x;
  if (m.riel && J.on && J.cambio <= 0) want += (L.F(J.x + 14) - L.F(J.x - 14)) * 1.6; J.vx += Math.max(-420 * dt, Math.min((rap ? 520 : 260) * dt, want - J.vx)); J.x = Math.max(40, J.x + J.vx * dt);
  for (const o of L.ob) if (o.k === 'bloque' && o.v > 0 && J.x + 50 > o.x - 18 && x0 < o.x) { if (rap) { golpeV(L.ob.indexOf(o), 9); continue; } J.x = Math.min(J.x, o.x - 68); if (J.vx > 60) sfx('land'); J.vx = Math.min(0, J.vx); if (J.t - (o.av || -9) > 5) { o.av = J.t; say(yo() === J.con || yo() < 0 ? NAMES[1 - J.con] + ' puede abrir el paso con la luz.' : 'Apunta con ↑ ↓ y abre el paso con ✦.'); } }
  if (m.libre) {
    const sub = K_('j'), v0 = J.w === 3 ? [-560, -138, 250, 86] : [-760, -175, 420, 118]; if (J.cambio > 0) J.vy += (Math.sin(J.t * 2) * 12 - J.vy) * .1; else J.vy = sub ? Math.max(v0[1], J.vy + v0[0] * dt) : J.vy + Math.max(-900 * dt, Math.min(v0[2] * dt, v0[3] - J.vy)); if (J.fin) J.vy = Math.sin(J.t * 3) * 20;
    for (const o of L.ob) if (o.k === 'corriente' && J.x > o.x && J.x < o.x + o.w && !rap) { J.vy += o.s * (J.w === 3 ? 300 : 420) * dt; if (J.t - (o.av || -9) > 2) { o.av = J.t; sfx('aire'); } }
    J.y += J.vy * dt; let f = 1e9, c = -1e9; for (const d of [-38, -14, 14, 40]) { f = Math.min(f, L.F(J.x + d)); c = Math.max(c, L.C(J.x + d)); } if (J.y > f - 5) { J.y = f - 5; if (J.vy > 30) sfx('land'); J.vy = Math.min(J.vy, -30); } if (J.y - HV < c + 3) { J.y = c + 3 + HV; J.vy = Math.max(J.vy, 24); } J.a += (Math.max(-.32, Math.min(.32, J.vy / 420)) - J.a) * Math.min(1, dt * 6); J.on = false; return;
  }
  const g_ = 1300, hu = hueco(L, J.x), f = L.F(J.x);
  if (J.on) {
    if (J.buf > 0) { J.buf = 0; J.on = false; J.vy = -430 + Math.min(0, J.vg * .5); sfx(m.agua ? 'agua' : 'jump'); vb(J.x - 20, J.y, m.agua ? '#d9f4ff' : m.g[1], 8, 60); }
    else if (hu) { J.on = false; J.vy = Math.min(0, J.vg); } else if (f > J.y + J.vg * dt + .5 * g_ * dt * dt + 2.5) { J.on = false; J.vy = J.vg; } else { J.vg = Math.max(-240, Math.min(240, (f - J.y) / dt)); J.y = f; }
  }
  if (!J.on) { J.vy = Math.min(620, J.vy + g_ * dt); J.y += J.vy * dt; if (J.y > f + 24 || J.hun) { J.hun = 1; J.vx *= .9; } else if (!hu && J.vy >= 0 && J.y >= f) { J.y = f; J.on = true; J.vg = 0; sfx(m.agua ? 'agua' : 'land'); vb(J.x, J.y, m.agua ? '#d9f4ff' : m.g[2], 7, 60); } if (J.hun && J.y > 580) { J.hun = 0; J.x = J.safe; J.y = L.F(J.x); J.on = true; J.vx = J.vy = J.vg = 0; J.inv = 0; herirV('¡Al vacío! Salten justo antes del borde.'); J.inv = 2.2; } }
  if (J.on && !hueco(L, J.x - 50) && !hueco(L, J.x + 40) && !hueco(L, J.x + 110) && !L.ob.some(o => (o.k === 'fijo' || o.v > 0) && Math.abs(o.x - J.x) < 110)) J.safe = J.x;
  const t = J.on ? Math.atan2(L.F(J.x + 24) - L.F(J.x - 24), 48) : Math.max(-.35, Math.min(.35, J.vy / 1500)); J.a += (t - J.a) * Math.min(1, dt * (J.on ? 14 : 4));
}
/** Choques y recogidas: los decide quien maneja */
function choquesV() {
  const J = VJ, L = J.L, m = MUNDOS[J.w], cy = J.y - 26, toca = (x, y, rx, ry) => Math.abs(J.x - x) < 28 + rx && Math.abs(cy - y) < 21 + ry, rap = J.boost > 0 || J.turbo > 0;
  L.fr.forEach((f, i) => { if (!f.got && toca(f.x, f.y, 14, 14)) tomaF(i); }); L.re.forEach((r, i) => { if (!r.got && r.v <= 0 && toca(r.x, r.y, 14, 18)) tomaP(i); });
  L.ob.forEach((o, i) => {
    if (Math.abs(o.x - J.x) > 300) return;
    if (o.k === 'malo' && o.v > 0) { const [x, y] = donde(o, J.tm); if (toca(x, y, 9, 8)) { if (rap) return golpeV(i, 9); herirV('La luz la vuelve amiga. Alúmbrala antes de pasar.'); } }
    if (o.k === 'fijo' && !o.roto) { const y = m.libre ? o.y : L.F(o.x) - 13; if (toca(o.x, y, m.libre ? 12 : 9, m.libre ? 10 : 8)) { if (rap) { if (J.t - (o.av || -9) > 1) { o.av = J.t; sfx('rock'); vb(o.x, y, '#a89a8c', 20); } return; } if (herirV(m.libre ? 'Rodéenlo con cuidado.' : 'Eso se salta con ▲.')) J.vx *= .3; } }
    if (o.k === 'cae' && o.v > 0 && (o.s === 1 || o.s === 2) && o.y > o.y0 + 4 && toca(o.x, o.y, 7, 14)) { o.v = 0; o.fuera = .01; vb(o.x, o.y, '#bfb0e8', 12); herirV('¡Cuidado con lo que cae! La luz también lo rompe.'); }
    if (o.k === 'resorte' && J.on && Math.abs(J.x - o.x) < 24) { J.on = false; J.vy = -640; o.mu = .3; sfx('bounce'); }
    if (o.k === 'geiser' && Math.abs(J.x - o.x) < (o.b ? 26 : 34)) { const q = fase(o, J.tm); if (o.b) { if (q === 2 && J.y > 250) { J.on = false; J.vy = Math.min(J.vy, -610); if (J.t - (o.av || -9) > 2) { o.av = J.t; sfx('agua'); say('¡La ballena los lleva arriba!'); } } } else if (q === 2) herirV('Esperen a que el fuego baje.'); }
    if (o.k === 'rayo' && fase(o, J.tm) === 2 && Math.abs(J.x - o.x) < 34) herirV('El rayo avisa antes de caer. Frenen.');
  });
  for (const q of J.orb) if (toca(q.x, q.y, 5, 5)) { q.t = 0; ev('vq', q.id); vb(q.x, q.y, '#ff4a6e', 10); herirV('Esquiven, o rompan las sombras con la luz.'); }
  L.ca.forEach((c, i) => { if (!c.ok && J.x > c.x && (m.libre || J.on)) posta(i, Math.round(J.x), Math.round(J.y)); }); if (!J.S && !J.fade && J.x > L.x1) iniciaS(Math.round(J.x)); if (J.S?.mu && J.meta && J.x > J.meta - 30) llegaV();
}
function sombraPaso(dt) {
  const J = VJ, S = J.S; if (!S) return; S.inv -= dt; S.fl = (S.fl || 0) - dt; if (S.mu) { S.mu += dt; S.y -= 24 * dt; return; } const lib = MUNDOS[J.w].libre, tx = J.x + (vw > 520 ? 240 : 178) + Math.sin(J.t * .8) * 24, ty = (lib ? 214 : 214) + Math.sin(J.t * 1.3) * (lib ? 64 : 26); S.x += (tx - S.x) * Math.min(1, dt * 3); S.y += (ty - S.y) * Math.min(1, dt * 2); if (J.hielo <= 0) S.t -= dt; if (!yoManejo() || S.t > 0 || J.fade) return;
  if (S.st === 'entra' || S.st === 'abre') { S.st = 'cierra'; S.t = 1.5; sfx('tell'); }
  else if (S.st === 'cierra') { S.st = 'lanza'; S.t = .7; const c = S.hp < S.max / 2 ? 3 : 2, l = []; for (let k = 0; k < c; k++) { const id = J.con + '-' + (J.oi = (J.oi || 0) + 1), T_ = 1.35 + k * .4, X = J.x + J.vx * T_ * .9 + (k - 1) * 26, Y = J.y - 26; l.push([id, Math.round(S.x - 20), Math.round(S.y + 10), Math.round((X - S.x + 20) / T_), Math.round(lib ? (Y - S.y - 10) / T_ : (Y - S.y - 10 - 130 * T_ * T_) / T_)]); } lanza(l); }
  else { S.st = 'abre'; S.t = 2.5; sfx('charge'); if (!S.n++) say('¡Abrió los ojos! ' + NAMES[1 - J.con] + ', ¡luz!'); }
}
function lucesV(dt) {
  const J = VJ, L = J.L, i = 1 - J.con, q = J.cambio <= 0 && !J.fade && !J.fin; J.cool -= dt;
  if (yoAlumbro() && q) { const d = (keys[i + 'r'] ? 1 : 0) - (keys[i + 'l'] ? 1 : 0), m_ = MIRA[i]; J.ap = Math.max(-1.75, Math.min(1, J.ap + (m_ == null ? d * 2.1 * dt : Math.max(-5 * dt, Math.min(5 * dt, m_ - J.ap))))); if (keys[i + 'j'] && J.cool <= 0) { J.cool = J.boost > 0 ? .16 : .3; disparaV(J.ap); ev('vl', r1(J.ap * 10) / 10); } }
  for (const s of J.tiros) {
    s.t -= dt; if (!s.esp && s.b) { const e = Math.atan2(s.b[1] - s.y, s.b[0] - s.x), v = Math.hypot(s.vx, s.vy), a = Math.atan2(s.vy, s.vx); let z = e - a; z = Math.atan2(Math.sin(z), Math.cos(z)); if (Math.abs(z) < .7) { const n = a + Math.max(-2.6 * dt, Math.min(2.6 * dt, z)); s.vx = Math.cos(n) * v; s.vy = Math.sin(n) * v; } } s.x += s.vx * dt; s.y += s.vy * dt; if (s.esp || !yoAlumbro()) continue; const f = J.boost > 0 ? 3 : 1, da = (x, y, r) => Math.hypot(s.x - x, s.y - y) < r; let mj = 70, bl = null; const mira = (x, y) => { const d = Math.hypot(s.x - x, s.y - y); if (d < mj) { mj = d; bl = [x, y]; } };
    for (const o of J.orb) { mira(o.x, o.y); if (o.t > 0 && da(o.x, o.y, 17)) { o.t = s.t = 0; ev('vq', o.id); vb(o.x, o.y, '#ffe95a', 10); sfx('fruit'); J.amor = Math.min(100, J.amor + 3); } }
    L.ob.forEach((o, j) => { if (o.v <= 0 || s.t <= 0 || Math.abs(o.x - s.x) > 90) return; if (o.k === 'bloque') { if (Math.abs(s.x - o.x) < 20 && s.y > o.y - 128 && s.y < o.y + 4) { s.t = 0; golpeV(j, f); } return; } const [x, y] = o.k === 'malo' ? donde(o, J.tm) : [o.x, o.y]; mira(x, y); if (da(x, y, 21)) { s.t = 0; golpeV(j, f); } });
    L.re.forEach((r, j) => { if (r.got || r.v <= 0 || s.t <= 0) return; mira(r.x, r.y); if (da(r.x, r.y, 22)) { s.t = 0; ev('vb', j); burbujaV(j); if (r.v <= 0) tomaP(j); } }); L.fr.forEach((r, j) => { if (!r.got && s.t > 0 && da(r.x, r.y, 15)) tomaF(j); });
    const S = J.S; if (S && !S.mu && s.t > 0) { if (S.st === 'abre') mira(S.x, S.y); if (da(S.x, S.y, 44)) { s.t = 0; golpeS(f); } } s.b = bl;
    if (s.t > 0 && !MUNDOS[J.w].agua && s.y > L.F(s.x)) { s.t = 0; vb(s.x, s.y, MUNDOS[J.w].luz, 3, 40); }
  } J.tiros = J.tiros.filter(s => s.t > 0);
}
function burbujaV(j) { const r = VJ.L.re[j]; if (!r || r.v <= 0) return; r.v--; sfx('hielo1'); vb(r.x, r.y, '#ffffff', 12); }
function disparaV(a) { const J = VJ, [x, y] = foco(J), t = a + J.a * .5; J.tiros.push({ x: x + Math.cos(t) * 14, y: y + Math.sin(t) * 14, vx: Math.cos(t) * 440 + J.vx, vy: Math.sin(t) * 440, t: .85 }); sfx('luzt'); }

/* ---------- el compañero automático: maneja o alumbra ---------- */
const tecla = (i, k, v) => { const a = v && !keys[i + k]; keys[i + k] = v; if (a && k === 'j' && i === VJ.con) VJ.buf = .13; };
function alumbraIA(i) {
  const J = VJ, L = J.L, [fx, fy] = foco(J); let m = null, me = 1e9; const c = (x, y, p, d = 300) => { const q = Math.hypot(x - fx, y - fy); if (x > fx - 60 && q < d && q * p < me) { me = q * p; m = [x, y]; } };
  for (const o of J.orb) c(o.x, o.y, .5, 240); if (J.S && !J.S.mu && J.S.st === 'abre') c(J.S.x, J.S.y, .3, 400); for (const o of L.ob) if (o.v > 0 && o.x > J.x - 30 && o.x < J.x + 330) { if (o.k === 'malo') c(...donde(o, J.tm), .7); if (o.k === 'bloque') c(o.x, Math.min(o.y - 20, Math.max(o.y - 100, fy)), 1); if (o.k === 'cae' && o.s) c(o.x, o.y, .6, 240); } for (const r of L.re) if (!r.got && r.v > 0) c(r.x, r.y, .75, 300); if (!m && J.amor < 100) for (const f of L.fr) if (!f.got) c(f.x, f.y, 3, 190);
  if (!m) { tecla(i, 'j', false); const d = -.12 - J.ap; tecla(i, 'r', d > .1); tecla(i, 'l', d < -.1); return; } const q = Math.hypot(m[0] - fx, m[1] - fy) / 440, a = Math.atan2(m[1] - fy, m[0] - fx - J.vx * q), d = a - J.a * .5 - J.ap; tecla(i, 'r', d > .06); tecla(i, 'l', d < -.06); tecla(i, 'j', Math.abs(d) < .16 && J.cool < (window.ROBOT ? 0 : -.12));
}
function manejaIA(i) {
  const J = VJ, L = J.L, m = MUNDOS[J.w], cy = J.y - 26; let r = true, l = false, j = false; const freno = d => { r = false; if (J.vx > (d || 40)) l = true; }, H = L.ob.filter(o => o.x > J.x - 40 && o.x < J.x + 260); J.esp = J.vx < 25 ? (J.esp || 0) + 1 / 60 : 0;
  for (const o of H) { const d = o.x - J.x; if (o.k === 'malo' && o.v > 0 && d > 20 && d < 150 && J.esp < 6) freno(); if ((o.k === 'rayo' || o.k === 'geiser' && !o.b)) { const q = (J.tm + o.f) % 3.4; if (d > 26 && d < 112 && (q > .75 || d > 80 && q > .5)) freno(10); } if (o.k === 'cae' && o.v > 0 && o.s === 2 && d > 0 && d < 110) freno(); if (o.k === 'geiser' && o.b && d > 40 && d < 90 && fase(o, J.tm) !== 2 && L.re.some(e => !e.got && Math.abs(e.x - o.x) < 120)) freno(20); }
  if (!m.libre) { const h = L.hu.find(h => h[0] > J.x - 6 && h[0] < J.x + 200); if (h && J.on && h[0] - J.x < 26 + J.vx * .05) j = true; for (const o of H) if (o.k === 'fijo' && o.x > J.x + 20 && o.x - J.x < 42 + J.vx * .13 && J.on && J.vx > 60) j = true; for (const o of J.orb) if (J.on && Math.abs(o.x - J.x) < 60 && o.y > cy - 70 && o.vy > 0) j = true; if (J.S && !J.S.mu) { r = Math.sin(J.t * .9) > -.55; } }
  else { let ty = (L.F(J.x + 60) + L.C(J.x + 60)) / 2 + 28; const p = L.re.find(e => !e.got && e.v <= 0 && e.x > J.x - 10 && e.x < J.x + 250); if (p) ty = p.y + 26; for (const o of H) if (o.k === 'fijo' && o.x - J.x < 190 && o.x - J.x > -44) { const F = L.F(o.x), C = L.C(o.x), arr = o.y - C, ab = F - o.y; ty = (p ? p.y < o.y : arr > ab) ? Math.min(ty, o.y - 34) : Math.max(ty, o.y + 86); } for (const o of J.orb) if (o.x - J.x < 150 && o.x > J.x - 20 && Math.abs(o.y - cy) < 60) ty += o.y > cy ? -60 : 60; if (J.S && !J.S.mu) r = Math.sin(J.t * .9) > -.5; j = J.y + J.vy * .22 > ty; }
  tecla(i, 'r', r); tecla(i, 'l', l); if (m.libre) tecla(i, 'j', j); else { if (j) { keys[i + 'j'] = false; tecla(i, 'j', true); } else keys[i + 'j'] = false; }
}

/* ---------- paso ---------- */
function stepViaje(dt) {
  const J = VJ; if (!J) return; msgT -= dt; shake -= dt; if (paused()) return; if (PICK.open && !NET.on) return; const L = J.L; J.t += dt; if (J.hielo <= 0) J.tm += dt; for (const k of ['inv', 'esc', 'hielo', 'luz', 'boost', 'turbo']) J[k] = Math.max(0, (J[k] || 0) - dt); for (const k in J.cds) J.cds[k] = Math.max(0, J.cds[k] - dt); J.cambio = Math.max(0, J.cambio - dt);
  if (J.fade) { const a = J.fade; J.fade = Math.max(0, a - dt); if (a > .8 && J.fade <= .8) vuelveV(); }
  if (J.fin) { J.fin += dt; if (Math.random() < .6) vb(J.x + (Math.random() - .5) * 80, J.y - 60, ['#ffe95a', '#ff8cc0', '#8be9fd', '#fff'][Math.random() * 4 | 0], 2, 60); if (J.fin > 3.4) return resultadoV(); }
  if (SOLO.on || window.ROBOT) for (const i of [0, 1]) if (window.ROBOT || i !== SOLO.me) { if (J.cambio > 0 || J.fade || J.fin) { for (const k of 'lrj') keys[i + k] = false; continue; } i === J.con ? manejaIA(i) : alumbraIA(i); if (J.amor >= 100 && J.boost <= 0 && (window.ROBOT ? J.t - J.jun[i] > 1 : J.jun[SOLO.me] > J.t - 2 && J.t - J.jun[SOLO.me] > .35 && J.jun[i] < J.t - 2)) juntosV(i); }
  if (yoManejo()) mueveV(dt); else if (J.net) { J.age += dt; const n = J.net, e = Math.min(.2, J.age), tx = n[0] + n[2] * e, ty = J.on && !MUNDOS[J.w].libre ? L.F(tx) : n[1] + n[3] * e; if (Math.abs(tx - J.x) > 130 || Math.abs(ty - J.y) > 130) { J.x = tx; J.y = ty; } else { J.x += J.vx * dt * .5 + (tx - J.x) * Math.min(1, dt * 12); J.y += (ty - J.y) * Math.min(1, dt * 16); } J.a += (n[4] - J.a) * .3; }
  for (const o of L.ob) {
    if (o.am) o.am += dt; if (o.fuera) o.fuera += dt; if (o.mu) o.mu = Math.max(0, o.mu - dt); if (o.k !== 'cae' || o.v <= 0 || J.hielo > 0) continue;
    if (!o.s && o.x - J.x < 96 + J.vx * .55 && o.x > J.x - 30) { o.s = 1; o.st = .55; sfx('cruje'); } else if (o.s === 1 && (o.st -= dt) < 0) { o.s = 2; o.vy = 0; } else if (o.s === 2) { o.vy += 620 * dt; o.y += o.vy * dt; const f = L.F(o.x); if (o.y > f - 8) { o.v = 0; o.fuera = .01; sfx('land'); vb(o.x, f - 8, MUNDOS[J.w].g[1], 14); } }
  }
  const pesa = MUNDOS[J.w].libre ? 0 : 260; for (const q of J.orb) { q.t -= dt; if (J.hielo > 0) continue; q.vy += pesa * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > L.F(q.x)) q.t = 0; } J.orb = J.orb.filter(q => q.t > 0);
  sombraPaso(dt); if (yoManejo() && !J.fade && J.cambio <= 0 && !J.fin) choquesV(); lucesV(dt);
  for (const p of J.parts) { p.t -= dt; p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; } J.parts = J.parts.filter(p => p.t > 0).slice(-240);
  if (NET.on && NET.peer && (J.tp -= dt) <= 0) { J.tp = .055; const S = J.S; raw(yoManejo() ? { k: 'v', p: [r1(J.x), r1(J.y), Math.round(J.vx), Math.round(J.vy), Math.round(J.a * 100) / 100, J.on ? 1 : 0], z: [Math.round(J.hp * 100) / 100, Math.round(J.amor), r1(J.tm * 10) / 10, r1(J.inv), Math.round(J.meta)], s: S ? [Math.round(S.x), Math.round(S.y), S.st, r1(S.t)] : 0 } : { k: 'va', a: Math.round(J.ap * 100) / 100 }); }
  const li = J.amor >= 100 && J.boost <= 0 && !J.fin; if (li !== J.li) { J.li = li; document.querySelectorAll('.p').forEach(p => p.classList.toggle('listo', li)); if (li) { sfx('plenitud'); say('¡Amor lleno! Toquen los dos «¡Juntos!» a la vez.'); msgT = 7; } }
  document.querySelectorAll('.pow i').forEach(e => { const id = J.pet[e.closest('.p').dataset.p]; e.style.height = id == null ? '0' : Math.max(0, (J.cds[id] || 0) / PODV[id][3] * 100).toFixed(0) + '%'; });
}
function redV(m) {
  const J = VJ; if (!J || mode !== 'viaje') return; if (m.k === 'va') { if (NET.me === J.con) J.ap = +m.a || 0; return; } if (NET.me === J.con || J.cambio > 1.9) return;
  J.net = m.p; J.age = 0; J.vx = m.p[2]; J.vy = m.p[3]; J.on = !!m.p[5]; const [h, a, t, i, me] = m.z; J.hp = h; J.amor = a; if (Math.abs(t - J.tm) > .5) J.tm = t; else J.tm += (t - J.tm) * .2; J.inv = i; if (me) J.meta = me; const S = J.S; if (S && m.s && !S.mu) { S.x += (m.s[0] - S.x) * .4; S.y += (m.s[1] - S.y) * .4; S.st = m.s[2]; S.t = m.s[3]; }
}
Object.assign(EV, {
  vini(w, con, o) { if (MUNDOS[w]) iniciaV(w, con ? 1 : 0, o); }, ...Object.fromEntries(Object.entries({ vg: golpeV, vf: tomaF, vr: tomaP, vc: posta, vb: burbujaV, vs0: iniciaS, vo: lanza, vsg: aplicaS, vfin: llegaV, vcae: caeV, vh: dolorV, vl: disparaV, vj: i => juntosV(i, 1), vp: usaPoderV, vq: id => { for (const q of VJ.orb) if (q.id === id) { q.t = 0; vb(q.x, q.y, '#ffe95a', 8); } }, va2: (i, id) => { VJ.pet[i] = id; botonesV(); } }).map(([k, f]) => [k, (...a) => { if (VJ && mode === 'viaje') f(...a); }]))
});

/* ---------- pausar, guardar y seguir ---------- */
const ranuraV = () => NET.on ? 'ldr-viaje-red' : 'ldr-viaje', fotoV = () => { const J = VJ, L = J.L; return { w: J.w, con: J.con, dif: J.dif, modo: J.modo, x: Math.round(J.x), check: J.check, hp: J.hp, amor: J.amor, ca: J.ca, caidas: J.caidas, S: J.S ? 1 : 0, re: L.re.map(r => r.got ? 1 : 0), fr: L.fr.map(r => r.got ? 1 : 0), ob: L.ob.map(o => o.v) }; };
const guardaV = () => { if (VJ && !VJ.fin) store.set(VJ.modo.startsWith('red-') ? 'ldr-viaje-red' : 'ldr-viaje', JSON.stringify(fotoV())); };
function rearmaV(f) { const J = VJ, L = J.L; f.re.forEach((v, i) => { if (v && L.re[i]) L.re[i].got = 1; }); f.fr.forEach((v, i) => { if (v && L.fr[i]) L.fr[i].got = 1; }); f.ob.forEach((v, i) => { const o = L.ob[i]; if (o && o.v > v) { o.v = v; if (v <= 0) { o.fuera = 9; if (o.k === 'malo') o.am = 9; } } }); L.ca.forEach((c, i) => { if (i < f.ca) c.ok = 1; }); Object.assign(J, { con: f.con, check: f.check, safe: f.check, x: f.check, hp: Math.max(3, f.hp), amor: f.amor, ca: f.ca, caidas: f.caidas }); if (f.S) L.x1 = f.check + 160; J.y = L.F(J.x) - (MUNDOS[J.w].libre ? 130 : 0); }
function pendV() { if (VJ && VJ.hold && !VJ.fin && (NET.on ? VJ.modo === modo() : !VJ.modo.startsWith('red-'))) return { w: VJ.w, vivo: 1 }; try { const f = JSON.parse(store.get(ranuraV())); return f && MUNDOS[f.w] && Array.isArray(f.ob) && (!NET.on || f.modo === modo()) ? { w: f.w, f } : null; } catch (e) { return null; } }
function saleV() { VJ.hold = true; guardaV(); quitaBotonesV(); if (NET.on) raw({ k: 'menu', on: true }); }
function continuaV() { const q = pendV(); if (!q) return homeScreen(); const md = q.vivo ? VJ.modo : q.f.modo; if (!NET.on) { SOLO.on = md.startsWith('solo'); if (SOLO.on) SOLO.me = +md[4] || 0; } else if (!NET.peer) return roomScreen(); if (PC.matches) fullScreen(1); if (q.vivo) { entraV(); if (NET.on) { NET.heard = Date.now(); raw({ k: 'menu', on: false }); } say(NET.on && NET.menu ? NAMES[1 - NET.me] + ' sigue en el menú.' : '¡Sigan donde quedaron!'); } else iniciaV(q.f.w, q.f.con, { dif: q.f.dif, f: q.f }); }
/** Al reconectarse uno, el otro le manda la expedición en curso */
function mandaV() { if (VJ && !VJ.fin && (mode === 'viaje' || VJ.hold) && VJ.modo === modo()) { if (mode === 'viaje') raw({ k: 'vsigue', f: { ...fotoV(), check2: VJ.check } }); else raw({ k: 'menu', on: true }); return true; } }
function recibeV(m) { if (mode === 'viaje' && VJ && VJ.w === m.f.w) return; const rx = NET.rx; NET.rx = true; iniciaV(m.f.w, m.f.con, { dif: m.f.dif, f: m.f }); NET.rx = rx; VJ.x = m.f.x; VJ.y = VJ.L.F(VJ.x) - (MUNDOS[VJ.w].libre ? 130 : 0); }
addEventListener('pagehide', () => { if (VJ && !VJ.fin) guardaV(); });

/* ---------- pantallas ---------- */
const abiertaV = i => i === 0 || V.exp[i - 1] > 0 || V.stars[i] > 0 || V.exp[i] > 0;
function retratoV(k, w, z = 1, con = 0) { const W = k.width, H = k.height, old = [vw, vh, VJ]; enLienzo(k, () => { vw = W; vh = H; const th = tema(10 + w); x2.drawImage(skyTex(th.sky, 220), 0, 0, 64, 220, 0, 0, W, H); layers(10 + w).forEach(([l], n) => { const q = z ? 1.7 : 2.9; x2.drawImage(l, [60, 100, 140][n], 330 - H * q + (z ? 0 : 10), W * q, H * q, 0, 0, W, H); }); if (z) { R(0, H - 14, W, 14, th.g[2]); R(0, H - 14, W, 2, th.g[0]); pintaVeh({ w, con, x: W / 2, y: H - (th.libre ? 24 : 13), a: 0, pet: [suAnimal(0), suAnimal(1)], hp: 5, hm: 5, vx: 0, t: 0, ap: -.2, cambio: 0, quieto: 1 }); } }); [vw, vh, VJ] = old; }
function viajesScreen() {
  if (NET.on && !NET.peer) return roomScreen(); show(); el('h2', 'Expediciones'); const c = el('div', '', 'col ancho'); el('p', 'Cinco mundos para cruzar en un mismo vehículo. Uno maneja, el otro alumbra.', '', c); const pd = pendV(); if (pd) btn('CONTINUAR: ' + MUNDOS[pd.w].n, continuaV, 'go sigue', c);
  MUNDOS.forEach((m, i) => { const b = btn('', () => salidaScreen(i), 'map', c), k = canvas(96, 60), ab = abiertaV(i); retratoV(k, i, 0); b.disabled = !ab; b.append(k); const d = el('div', ab ? m.n : 'Terminen la expedición anterior', '', b); if (ab) { st(Math.max(0, V.exp[i] - 1), 0, d); el('small', V.exp[i] ? 'Tesoro: ' + m.t : 'En ' + m.v.replace(/^el |^la /, ''), '', d); } }); btn('Volver', homeScreen, '', c);
}
function salidaScreen(w) {
  const m = MUNDOS[w]; show(); el('h2', m.n); const c = el('div', '', 'col'), k = el('canvas', '', 'retoimg', c); k.width = 220; k.height = 118; retratoV(k, w); el('p', m.d, '', c); el('p', 'Quien maneja usa ◀ ▶ y ▲. Quien alumbra apunta con ↑ ↓ y lanza luz con ✦: abre pasos y vuelve amigas a las criaturas. En cada posta cambian de puesto.', 'regla', c);
  const go = con => { if (PC.matches) fullScreen(1); iniciaV(w, con); }; if (NET.on) { el('h3', '¿Quién maneja primero?', '', c); const t = el('div', '', 'two', c); NAMES.forEach((n, i) => btn(n, () => go(i), i ? 'solo' : 'go', t)); } else { NAMES.forEach((n, i) => btn('Solo, con ' + n, () => { SOLO.on = true; SOLO.me = i; go(i); }, i ? 'solo' : 'go', c)); btn(PC.matches ? 'De a dos en este equipo' : 'De a dos en este teléfono', () => { SOLO.on = false; go(0); }, '', c); if (ONLINE) btn('Jugar a distancia', roomScreen, '', c); } btn('Volver', viajesScreen, '', c);
}
function resultadoV() {
  const J = VJ, w = J.w, m = MUNDOS[w], n = J.L.re.filter(r => r.got).length, era = V.exp[w], antes = nivel(); store.set(J.modo.startsWith('red-') ? 'ldr-viaje-red' : 'ldr-viaje', ''); quitaBotonesV(); mode = 'end'; music(FIN); V.exp[w] = Math.max(era, 1 + n); for (const id of J.pet) if (id != null) V.am[id] = Math.min(50, V.am[id] + 3); save(); VJ = null; closePick();
  [0, 1, 2].forEach(k => setTimeout(() => { if (mode === 'end') sfx(k < n ? 'estrella' : 'noestrella', k); }, 350 + k * 420)); show(); el('h2', '¡Expedición cumplida!'); st(n, 1); el('p', 'Piezas del tesoro: ' + n + ' de 3'); const c = el('div', '', 'col'), d = el('div', '', 'card', c), s = dec(TESORO[w]), k = canvas(46, 44), z = Math.min(1, 44 / s.width, 42 / s.height); k.getContext('2d').drawImage(s, (46 - s.width * z) / 2, 44 - s.height * z, s.width * z, s.height * z); d.append(k); const t = el('div', '', '', d), q = el('div', m.t, '', t); q.style.color = '#ffe95a'; el('p', era ? 'Ya está entre los adornos de su reino.' : '¡Nuevo adorno para su reino! Pónganlo con «Adornar».', '', t); if (!era) el('p', 'Nivel espiritual ' + nivel() + '.' + subio(antes), '', c); if (n < 3) el('p', 'Quedaron piezas por encontrar. Algunas están en burbujas que solo la luz abre.', '', c);
  const a = el('a', 'COMPARTIR POR WHATSAPP', 'wa', c); a.href = 'https://wa.me/?text=' + encodeURIComponent('¡Cruzamos ' + m.n + ' en ' + m.v + ' y encontramos: ' + m.t + '! Luz del Rey: ' + location.origin); a.target = '_blank'; a.rel = 'noopener'; if (w < 4) btn('SIGUIENTE: ' + MUNDOS[w + 1].n, () => salidaScreen(w + 1), 'go', c); btn('Ver expediciones', viajesScreen, '', c); btn('Volver al inicio', homeScreen, '', c);
}
