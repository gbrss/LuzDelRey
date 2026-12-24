// Mi reino: se camina, se adorna y se comparte tiempo con las mascotas.
const CW = 1500;
const ADORNOS = [['flor', 'Flor', 0], ['flor2', 'Margarita', 0], ['hongo', 'Hongo', 0], ['cojin', 'Cojín', 0], ['pino', 'Pino', 1], ['arbol', 'Árbol', 2], ['banca', 'Banca', 2], ['farol', 'Farol', 3], ['cristal', 'Cristal', 4], ['rascador', 'Rascador', 4], ['cactus', 'Cactus', 5], ['vasija', 'Vasija', 6], ['casa', 'Casita', 7], ['nube', 'Nube', 8], ['columna', 'Columna', 9], ['fuente', 'Fuente', 10], ['arco', 'Arco', 12], ['altar', 'Altar', 13], ['orquidea', 'Orquídea', 0, 0], ['geoda', 'Geoda', 0, 1], ['timon', 'Timón', 0, 2], ['perla', 'Perla', 0, 3], ['lampara', 'Lámpara', 0, 4]];
Object.assign(DEC, {
  cojin: () => mk(44, 20, B => { B.e(22, 13, 19, 5, '#c23d85'); B.e(22, 10, 17, 4, '#ff8cc6'); B.e(22, 9, 9, 2, '#ffd0e6'); for (const a of [4, 38]) B.r(a, 12, 3, 3, '#ffd76a'); }),
  banca: () => mk(60, 32, B => { B.r(4, 6, 52, 5, '#a86a3c'); B.r(4, 13, 52, 4, '#8a5230'); B.r(2, 19, 56, 5, '#a86a3c'); for (const a of [7, 48]) { B.r(a, 5, 4, 26, '#5a3a34'); } }),
  rascador: () => mk(46, 66, B => { B.r(6, 59, 34, 6, '#8a6a4c'); B.r(19, 14, 9, 46, '#d8b98a'); for (let k = 17; k < 58; k += 5) B.r(19, k, 9, 1, '#a88858'); B.r(8, 8, 30, 7, '#6d8fd6'); B.r(10, 6, 26, 3, '#9db8f0'); B.l(37, 14, 37, 26, 1, '#fff'); B.e(37, 28, 3, 3, '#ff6b81'); }),
  arco: () => mk(92, 84, B => { for (let a = 0; a <= 18; a++) { const n = Math.PI + a * Math.PI / 18; B.r(46 + Math.cos(n) * 36 - 4, 44 + Math.sin(n) * 36 - 4, 9, 9, a % 2 ? '#f4e8ff' : '#dccbf2'); if (a % 3 === 1) { B.e(46 + Math.cos(n) * 38, 44 + Math.sin(n) * 38, 4, 4, '#ff8cc0'); B.r(45 + Math.cos(n) * 38, 43 + Math.sin(n) * 38, 2, 2, '#ffe95a'); } } for (const a of [6, 78]) B.r(a, 44, 9, 38, '#e6d8f8'); }),
  altar: () => mk(40, 44, B => { B.r(6, 36, 28, 7, '#9a90b8'); B.r(11, 18, 18, 19, '#cfc8e6'); B.r(5, 12, 30, 7, '#e8e2f8'); B.r(18, 22, 4, 11, '#ffd76a'); B.r(15, 25, 10, 3, '#ffd76a'); B.t(20, 1, 4, 11, '#ff9f43'); B.t(20, 5, 2, 7, '#ffe95a'); })
});
/* ---------- accesorios ---------- */
const ACC = ['Nada', 'Corona', 'Flor', 'Lazo', 'Alas', 'Bufanda', 'Estrella'];
const accSprite = k => once('acc' + k, () => mk(24, 20, B => {
  if (k === 1) { B.r(5, 11, 14, 5, '#ffcf4a'); for (const a of [7, 12, 17]) B.t(a, 5, 2, 7, '#ffcf4a'); B.r(11, 12, 2, 2, '#ff4a6e'); }
  if (k === 2) { for (const [a, b] of [[12, 5], [8, 9], [16, 9], [12, 13]]) B.e(a, b, 3, 3, '#ff8cc0'); B.e(12, 9, 2, 2, '#ffe95a'); }
  if (k === 3) { B.e(7, 10, 5, 4, '#ff4f7d'); B.e(17, 10, 5, 4, '#ff4f7d'); B.r(10, 8, 4, 5, '#c22a55'); }
  if (k === 6) { B.t(12, 2, 3, 6, '#fff6a0'); B.r(4, 8, 16, 3, '#ffe95a'); B.r(6, 11, 12, 4, '#ffd23f'); }
}));
/** Dibuja lo que lleva puesto; hx, hy: centro de la cabeza dentro del sprite */
function drawAcc(id, x, y, flip, pose) {
  const k = V.acc[id]; if (!k) return; const dog = PETS[id].dog, [hx, hy] = pose === 'sleep' ? dog ? [29, 28] : [28, 27] : pose === 'sit' ? dog ? [31, 11] : [25, 12] : dog ? [31, 12] : [31, 14], X = x - 23 + (flip ? 46 - hx : hx), Y = y - 37 + hy, s = flip ? -1 : 1;
  if (k === 1 || k === 2 || k === 6) x2.drawImage(accSprite(k), Math.round(X - 12), Math.round(Y - 22)); if (k === 3) x2.drawImage(accSprite(3), Math.round(X - 12), Math.round(Y + (dog ? 1 : 0)));
  if (k === 4) { const w = wingSprite((T * 5 | 0) % 2); x2.save(); x2.translate(Math.round(X - s * 12), Math.round(Y - 8)); x2.scale(s * .62, .62); x2.drawImage(w, -28, -8); x2.restore(); }
  if (k === 5) { R(X - 8, Y + 6, 16, 4, '#e23c4c'); R(X - 8, Y + 6, 16, 1, '#ff8a94'); R(X - s * 8 - 2, Y + 8, 4, 9, '#e23c4c'); R(X - s * 8 - 2, Y + 15, 4, 1, '#fff'); }
}
/* ---------- los hijos de Aurora ---------- */
// Serafiel, Sariel, Querubiel y Jofiel. De cada uno hay un recuerdo escondido, de cuando era bebé.
const HIJOS = [3, 7, 5, 6], RECUERDO = ['De bebé quería atrapar la cola de Aurora, y siempre le faltaba un salto.', 'De bebé amasaba a su mamá hasta que ella se dormía ronroneando.', 'De bebé dejaba que sus hermanos comieran primero.', 'De bebé jugaba a esconderse en lo oscuro, y sus ojos lo delataban.'], LUGAR = ['el Bosque del Gozo, etapa 2', 'el Desierto de la Esperanza, etapa 3', 'las Nubes de la Humildad, etapa 1', 'la Ciudad de Luz, etapa 2'];
const tiene = id => HIJOS.includes(id) && V.kit.includes(HIJOS.indexOf(id));
const KITC = [['#2a2430', '#fbf6ef', '#c79a3e'], ['#342a2c', '#6b564e', '#e8b83a'], ['#2a2430', '#fbf6ef', '#b5c04e'], ['#1d1a26', '#3b3a5c', '#ffc93c']];
const kitSprite = (i, w) => once('kit' + i + w, () => mk(26, 22, B => {
  const [a, b, c] = KITC[i], o = w === 1 ? 1 : 0; B.l(4, 14, 3, 7, 2, a); B.e(10, 15, 6, 4, a); B.r(6 + o, 17, 2, 4, i % 2 ? a : b); B.r(13 - o, 17, 2, 4, i % 2 ? a : b); B.t(15, 2, 2, 5, a); B.t(21, 2, 2, 5, a); B.e(18, 9, 6, 5, a); B.on();
  if (i === 0) { B.r(17, 4, 2, 6, b); B.e(18, 13, 4, 2, b); B.e(14, 17, 3, 3, b); } if (i === 1) { B.e(22, 8, 3, 3, b); B.e(9, 13, 4, 1, b); } if (i === 2) { B.e(18, 13, 3, 2, b); B.e(14, 17, 3, 3, b); B.r(18, 4, 1, 3, b); B.e(8, 17, 4, 1, b); } if (i === 3) B.r(14, 5, 8, 1, b); B.off();
  for (const q of [15, 20]) { B.r(q, 8, 2, 3, c); B.r(q + 1, 8, 1, 3, INK); } B.r(18, 11, 1, 1, '#f08a92');
}, { ink: i === 3 ? '6f6cc0' : i === 1 ? '7a5f86' : '1c1230' }));
function drawKit(i, x, y, flip, mv) { spr(kitSprite(i, mv ? (T * 8 | 0) % 2 : 0), x - 13, y - 21, flip); }
function takeKit(k) { if (V.kit.includes(k)) return; const antes = nivel(); V.kit.push(k); save(); sfx('plenitud'); vib([30, 40, 30]); if (G) burst(G.L.kit[0]?.x || 0, G.L.kit[0]?.y || 0, '#ffd0e6', 50, 170); setTimeout(() => sfx('miau'), 900); say('Un recuerdo de ' + PETS[HIJOS[k]].n + ', hijo de Aurora. Ya está en su ficha.' + subio(antes)); msgT = 9; }

/* ---------- el lugar ---------- */
let CASA = null; const jugable = () => mode === 'play' || (mode === 'viaje' && !!VJ) || (mode === 'casa' && CASA.solo == null);
const yoCasa = () => NET.on ? NET.me : SOLO.on ? SOLO.me : 0;
const AMIGO = ['¡Qué lindo está todo!', 'Gracias por no rendirse.', 'Su luz llegó hasta mi reino.', 'Aquí se respira paz.', 'Traje saludos de los míos.'];
function entrarCasa() {
  if (mode === 'play' || mode === 'viaje') return; quitaBotonesV(); closePick(); show(); box.style.display = 'none'; const me = yoCasa(); for (const k in keys) keys[k] = false;
  CASA = { me, t: 0, P: [0, 1].map(i => ({ i, x: 600 + i * 40, y: GY, vx: 0, vy: 0, face: i ? -1 : 1, on: 1, idle: 0 })), o: null, parts: [], ball: null, pone: null, tp: 0, luz: 0, cd: {}, A: V.pets.map((id, k) => ({ id, x: 150 + k * 127 % (CW - 300), y: 0, d: k % 2 ? 1 : -1, st: 'idle', t: 1 + k % 4, idle: 0 })) };
  mode = 'casa'; mainEl.className = 'online casa j' + me; cam = 620 - vw / 2; music(3, 0); casaButtons(); sizeNow(); say(V.pets.length ? 'Acérquense a una mascota y toquen Mimar.' : 'Su reino los espera. Cuando rescaten animales, vivirán aquí.');
}
function casaButtons() {
  document.querySelectorAll('.dar').forEach(b => { b.textContent = CASA.pone ? 'Poner' : 'Mimar'; }); document.querySelectorAll('.pow').forEach(b => { b.textContent = CASA.pone ? 'Cancelar' : 'Adornar'; });
  document.querySelectorAll('.cam').forEach((b, i) => { b.innerHTML = ''; el('span', NAMES[i], '', b); el('em', 'Llamar animal', '', b); });
}
const cparts = (x, y, c, n, v = 60) => { for (let k = 0; k < n; k++) CASA.parts.push({ x, y, vx: (Math.random() - .5) * v * 2, vy: -Math.random() * v - 10, c, t: .7 + Math.random() * .7 }); };
const ccorazon = (x, y) => CASA.parts.push({ x, y, vx: (Math.random() - .5) * 20, vy: -26, c: '#ff6b81', t: 1.5, h: 1 });
function casaAct(k) { // botones y teclas
  const p = CASA.P[CASA.me]; if (k === 'd') { if (CASA.pone != null) return ponerAdorno(); const g_ = V.guard.map((q, n) => [q, 190 + n * 285]).find(q => Math.abs(q[1] - p.x) < 34), a = cerca(p.x); if (g_ && !a) { sfx('c3'); return say(GUIA[g_[0]].n + ': ' + AMIGO[(CASA.t / 3 | 0) % AMIGO.length]); } a ? menuMascota(a) : say(V.pets.length ? 'Acércate más, o toca Llamar animal.' : 'Aún no hay animales. ¡Vayan a rescatarlos!'); }
  if (k === 'p') { if (CASA.pone != null) { CASA.pone = null; casaButtons(); } else menuAdornos(); }
}
const cerca = x => CASA.A.filter(a => Math.abs(a.x - x) < 60).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];

/* ---------- mascotas ---------- */
// punto favorito de cada una: vale el doble
const GUSTA = [3, 0, 4, 2, 1, 0, 4, 3, 2, 5], MIMOS = ['Acariciar', 'Dar comida', 'Jugar', 'Cepillar', 'Arrullar', 'Truco', 'Vestir', 'Foto juntos'];
const petCanvas = (id, pose = 'sit') => { const k = canvas(46, 44), o = x2, l = lo; k.getContext('2d').drawImage(petSprite(id, pose), 0, 6); return k; };
const latidos = id => '♥'.repeat(corazones(id)) + '♡'.repeat(5 - corazones(id));
function menuMascota(a) {
  const id = a.id, c = caja(PETS[id].n, 'opc mimos'); c.append(petCanvas(id)); el('p', latidos(id), 'cor', c); el('p', corazones(id) < 5 ? 'Amistad ' + V.am[id] % 10 + ' de 10 para el próximo corazón' : 'Amistad completa: su poder descansa 30% menos', '', c);
  const g_ = el('div', '', 'two', c); MIMOS.forEach((n, k) => btn(n, () => { if (k === 6) return menuVestir(a); closePick(); if (k === 7) return foto_(a); mimar(id, k); ev2({ k: 'mimo', id, a: k }); }, '', g_)); btn('Cerrar', closePick, 'go', c);
}
function menuVestir(a) { const id = a.id, c = caja('Vestir a ' + PETS[id].n, 'opc mimos'), g_ = el('div', '', 'tres', c); ACC.forEach((n, k) => { const b = btn(n, () => { V.acc[id] = k; save(); closePick(); cparts(a.x, GY - 30, '#ffe95a', 14); sfx('animal', id); }, '', g_); b.setAttribute('aria-pressed', V.acc[id] === k); }); btn('Volver', () => menuMascota(a), 'go', c); }
const ev2 = m => { if (NET.on && NET.peer && CASA.solo == null) raw(m); };
function mimar(id, k, otro) {
  const a = CASA.A.find(a => a.id === id); if (!a) return; const dog = PETS[id].dog, p = CASA.P[otro ? 1 - CASA.me : CASA.me]; Object.assign(a, { st: 'act', act: k, t: k === 4 ? 9 : k === 2 ? 5 : 3, d: Math.sign(p.x - a.x) || 1, idle: 0, sub: Math.random() * 3 | 0, vis: 0 });
  if (k === 0) { dog ? sfx('animal', id) : sfx('ronroneo'); } if (k === 1) sfx('come'); if (k === 3) sfx('cepillo'); if (k === 4) sfx('nana'); if (k === 5) sfx('truco'); if (k === 2) { const d = p.face; CASA.ball = { x: p.x + d * 8, y: GY - 24, vx: d * 190, vy: -210, id, yarn: !dog, t: 5 }; a.st = 'busca'; sfx('pelota'); }
  if (otro) return; const fav = GUSTA[id] === k, key = id + '-' + k; let t = ['disfruta tus caricias', 'come feliz', 'corre a jugar', 'queda brillando', 'se duerme en paz', ['gira para ustedes', 'salta muy alto', 'da la pata'][a.sub]][k];
  if (CASA.t > (CASA.cd[key] || 0)) { CASA.cd[key] = CASA.t + 20; const antes = corazones(id); V.am[id] = Math.min(50, V.am[id] + (fav ? 2 : 1)); save(); if (corazones(id) > antes) { sfx('plenitud'); vib([20, 40, 20]); t += '. ¡Un corazón más de amistad!'; } else if (fav) t += '. ¡Es lo que más le gusta!'; else t += '.'; } else t += '.'; say(PETS[id].n + ' ' + t); if (k === 0) vib([12, 30, 12, 30, 12]);
}
function llamar(id, otro) { const a = CASA.A.find(a => a.id === id); if (!a) return; a.st = 'ven'; a.q = otro ? 1 - CASA.me : CASA.me; a.t = 25; sfx('animal', id); if (!otro) say(PETS[id].n + ' viene contigo.'); }
function menuLlamar() { if (!V.pets.length) return say('Aún no hay animales. ¡Vayan a rescatarlos!'); const c = caja('¿A quién llamas?', ''), g_ = el('div', '', 'diez', c); V.pets.forEach(id => { const b = btn('', () => { closePick(); llamar(id); ev2({ k: 'llama', id }); }, '', g_); b.append(petCanvas(id)); el('span', PETS[id].n, '', b); el('small', latidos(id), '', b); }); }

/* ---------- adornar ---------- */
function menuAdornos() {
  const c = caja('Adornar', 'opc'), g_ = el('div', '', 'diez', c), p = CASA.P[CASA.me]; ADORNOS.forEach(([k, n, e, x], i) => { const no = total() < e || (x != null && !V.exp[x]), b = btn('', () => { closePick(); CASA.pone = i; casaButtons(); say('Camina hasta el lugar y toca Poner.'); }, '', g_), s = dec(k), q = canvas(46, 44), z = Math.min(1, 44 / s.width, 42 / s.height); q.getContext('2d').drawImage(s, (46 - s.width * z) / 2, 44 - s.height * z, s.width * z, s.height * z); if (no) q.className = 'off'; b.append(q); el('span', n, '', b); if (no) el('small', x != null ? 'Expedición' : '★ ' + e, '', b); b.disabled = no || V.lug.length >= 40; });
  const j = V.lug.map((l, i) => [i, Math.abs(l[1] - p.x)]).sort((a, b) => a[1] - b[1])[0], t = el('div', '', 'two', c); if (j && j[1] < 80) btn('Quitar: ' + ADORNOS[V.lug[j[0]][0]][1], () => { closePick(); V.lug.splice(j[0], 1); save(); sfx('click'); }, '', t); btn('Cielo, suelo y nombre', () => { closePick(); custom(); }, '', t); if (t.children.length % 2) t.lastChild.style.gridColumn = '1/-1'; el('p', V.lug.length + ' de 40 adornos puestos', '', c); btn('Cerrar', closePick, 'go', c);
}
const lugarX = () => Math.round(Math.max(30, Math.min(CW - 30, CASA.P[CASA.me].x + CASA.P[CASA.me].face * 46)));
function ponerAdorno() { if (V.lug.length >= 40) return; V.lug.push([CASA.pone, lugarX()]); save(); cparts(lugarX(), GY - 10, '#ffe95a', 16); sfx('lever'); vib(20); say('¡Quedó hermoso! Puedes poner otro, o tocar Cancelar.'); }

/* ---------- foto ---------- */
function foto_(a) {
  const p = CASA.P[CASA.me], m = 150, z = 5, k = canvas(m * z + 60, 130 * z + 130), x = k.getContext('2d'), cx = Math.round(cam), oy = casaOy(); let X = 0; const o = CASA.P[1 - CASA.me], ant = [CASA.A, a.x, o.x, o.face, a.mv, a.idle], d = Math.sign(a.x - p.x) || 1, xc = Math.max(90, Math.min(CW - 90, p.x)); // posan juntos: pareja, tú y la mascota
  const px = p.x; p.x = xc; a.x = xc + d * 40; o.x = xc - d * 34; a.d = -d; a.mv = 0; a.idle = 0; a.st = 'idle'; p.face = d; o.face = d; CASA.A = [a]; CASA.pose = 1; X = Math.max(0, Math.min(vw - m, xc - cx - m / 2)); drawCasa(); CASA.pose = 0; [CASA.A, a.x, o.x, o.face, a.mv, a.idle] = ant; p.x = px; x.imageSmoothingEnabled = false;
  x.fillStyle = '#fff8e6'; x.fillRect(0, 0, k.width, k.height); x.fillStyle = '#d9a03c'; x.fillRect(20, 20, m * z + 20, 130 * z + 20); x.drawImage(lo, X, oy + GY - 104, m, 130, 30, 30, m * z, 130 * z); x.fillStyle = '#3a2400'; x.textAlign = 'center'; x.font = '20px ' + PF; x.fillText((CASA.vis ? NAMES.join(', ') : NAMES[CASA.me]) + ' y ' + PETS[a.id].n, k.width / 2, k.height - 58); x.font = '13px ' + PF; x.fillStyle = '#8a5a1c'; x.fillText(V.name + ' · Luz del Rey', k.width / 2, k.height - 28); sfx('foto'); vib(30);
  comparte(k, NAMES[CASA.me] + ' y ' + PETS[a.id].n, '¡Qué linda foto!');
}

/** Muestra una imagen lista para compartir o guardar */
function comparte(k, nombre, titulo, mas) {
  k.toBlob(b => {
    const f = new File([b], 'Luz del Rey - ' + nombre + '.png', { type: 'image/png' }), u = URL.createObjectURL(b), c = caja(titulo, 'opc mimos'), i = el('img', '', '', c); i.src = u; i.alt = nombre; mas?.(c); const t = el('div', '', 'two', c), puede = !!navigator.canShare?.({ files: [f] });
    if (puede) btn('WhatsApp y más', () => navigator.share({ files: [f], text: nombre + ', de ' + V.name + '. Luz del Rey: ' + location.origin }).catch(() => {}), 'go', t); btn('Guardar imagen', () => { const q = el('a', '', '', c); q.href = u; q.download = f.name; q.click(); q.remove(); }, '', t); if (t.children.length % 2) t.lastChild.style.gridColumn = '1/-1'; if (!puede) el('p', 'Guárdala y adjúntala en WhatsApp.', '', c); btn('Cerrar', closePick, '', c);
  });
}

/* ---------- movimiento ---------- */
function stepCasa(dt) {
  if (CASA.solo != null) stepFicha(dt);
  const C = CASA, me = C.P[C.me], o = C.P[1 - C.me]; C.t += dt; msgT -= dt; const abierto = PICK.open;
  const d = abierto ? 0 : (keys[C.me + 'r'] ? 1 : 0) - (keys[C.me + 'l'] ? 1 : 0); if (d) me.face = d; me.idle = d ? 0 : me.idle + dt; me.vx += Math.max(-1500 * dt, Math.min(1500 * dt, d * 150 - me.vx)); if (keys[C.me + 'j'] && me.on && !abierto) { me.vy = -520; me.on = 0; sfx('jump'); } me.vy += 1800 * dt; me.x = Math.max(20, Math.min(CW - 20, me.x + me.vx * dt)); me.y += me.vy * dt; if (me.y >= GY) { if (!me.on) sfx('land'); me.y = GY; me.vy = 0; me.on = 1; }
  if (NET.on && C.solo == null) { C.vis = C.o && performance.now() - C.o.at < 2500; if (C.vis) { const q = C.o.p; o.x += (q[0] - o.x) * Math.min(1, dt * 10); o.y += (q[1] - o.y) * Math.min(1, dt * 14); o.vx = q[2]; o.face = q[3]; o.on = q[1] >= GY - 1 ? 1 : 0; } if ((C.tp -= dt) <= 0) { C.tp = .1; ev2({ k: 'casa', p: [r1(me.x), r1(me.y), Math.round(me.vx), me.face] }); } }
  else if (C.solo != null) C.vis = C.h === 3; else { C.vis = true; const g_ = me.x - me.face * 42 - o.x; o.vx += ((Math.abs(me.x - o.x) > 66 ? Math.sign(g_) * 140 : 0) - o.vx) * .12; o.x = Math.max(20, Math.min(CW - 20, o.x + o.vx * dt)); if (Math.abs(o.vx) > 12) o.face = Math.sign(o.vx); else o.face = Math.sign(me.x - o.x) || 1; }
  const B = C.ball; if (B) { B.t -= dt; B.vy += 700 * dt; B.x += B.vx * dt; B.y += B.vy * dt; if (B.y > GY - 5) { B.y = GY - 5; B.vy *= -.5; B.vx *= .97; } if (B.x < 20 || B.x > CW - 20) B.vx *= -1; if (B.t <= 0) C.ball = null; }
  for (const a of C.A) {
    a.t -= dt; const ir = (x, v = 55) => { const e = x - a.x; if (Math.abs(e) < 4) { a.mv = 0; return true; } a.d = Math.sign(e); a.x += a.d * Math.min(Math.abs(e), v * dt); a.mv = 1; a.idle = 0; };
    if (a.st === 'busca') { const p = C.P[C.me]; if (!C.ball || C.ball.id !== a.id) { a.st = 'idle'; a.t = 3; a.mv = 0; } else if (!a.vis) { if (ir(C.ball.x, 170) || Math.abs(C.ball.x - a.x) < 10) { a.vis = 1; sfx(PETS[a.id].dog ? 'animal' : 'pelota', a.id); cparts(a.x, GY - 12, '#ffe95a', 8); } } else { C.ball.x = a.x + a.d * 14; C.ball.y = GY - 10; C.ball.vx = C.ball.vy = 0; if (ir(p.x - 22 * (Math.sign(p.x - a.x) || 1), 130)) { a.st = 'act'; a.act = 0; a.t = 2; C.ball = null; } } }
    else if (a.st === 'act') { a.mv = 0; a.idle = 0; if (a.act !== 4 && Math.random() < dt * 4) ccorazon(a.x + (Math.random() - .5) * 20, GY - 34); if (a.act === 3 && Math.random() < dt * 14) cparts(a.x + (Math.random() - .5) * 26, GY - 18, '#ffffff', 1, 20); if (a.t <= 0) { a.st = 'idle'; a.t = 2 + Math.random() * 3; } }
    else if (a.st === 'ven') { const p = C.P[a.q ?? C.me], k = C.A.filter(q => q.st === 'ven').indexOf(a); if (ir(p.x - p.face * (30 + k * 24), 150)) { a.d = Math.sign(p.x - a.x) || 1; a.idle += dt * .2; } if (a.t <= 0) { a.st = 'idle'; a.t = 3; } }
    else if (C.solo != null) { if (ir(600, 60)) a.d = C.h >= 3 ? -1 : 1; a.idle = a.mv ? 0 : a.idle + dt; } else { if (a.t <= 0) { a.mv = !a.mv; a.t = 2 + Math.random() * 5; if (a.mv) { a.idle = 0; const l = V.lug.filter(l => ['cojin', 'rascador', 'banca'].includes(ADORNOS[l[0]]?.[0])); const ma = HIJOS.includes(a.id) && C.A.find(q => q.id === 0); a.go = ma && Math.random() < .6 ? Math.max(60, Math.min(CW - 60, ma.x + (HIJOS.indexOf(a.id) - 1.5) * 36)) : l.length && Math.random() < .35 ? l[Math.random() * l.length | 0][1] : Math.max(60, Math.min(CW - 60, a.x + (Math.random() - .5) * 420)); } } if (a.mv) { if (ir(a.go ?? a.x, 34)) a.t = 3 + Math.random() * 5; } else a.idle += dt; }
  }
  for (const p of C.parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.h) p.vy += 90 * dt; } C.parts = C.parts.filter(p => p.t > 0).slice(-160);
}

/* ---------- dibujo ---------- */
const casaOy = () => vh - (GY + (LAND.matches ? 58 : 74));
function drawCasa() {
  const C = CASA, F = C.solo != null, si = F ? C.lv : SKY[V.sky][2], pal = THEMES[F ? C.lv : GND[V.ground][2]].g, oy = F ? fichaOy() : casaOy(), me = C.P[C.me]; if (F) cam = 588 - vw / 2; else if (!C.pose) cam += (Math.max(0, Math.min(CW - vw, me.x + me.face * 20 - vw / 2)) - cam) * .09; const cx = Math.round(CW < vw ? (CW - vw) / 2 : cam); backdrop(si, cx, oy + GY); x2.save(); x2.translate(-cx, oy); if (F) fondoFicha(C, pal);
  const vis = x => x > cx - 110 && x < cx + vw + 110; if (!F) for (const [k, x] of V.lug) if (vis(x) && ADORNOS[k]) { const s = dec(ADORNOS[k][0]); if (['farol', 'altar', 'fuente'].includes(ADORNOS[k][0])) glow(x, GY - s.height * .7, 44, ADORNOS[k][0] === 'fuente' ? '#8be9fd' : '#ffd76a', .5); x2.drawImage(s, Math.round(x - s.width / 2), GY - s.height + 3); }
  if (!F) V.guard.forEach((q, n) => { const x = 190 + n * 285; if (vis(x)) { glow(x, GY - 26, 34, '#ffe9a8', .35); spr(guardSprite(q, 1), x - 20, GY - 51 - (Math.sin(T * 2 + n) > .6 ? 1 : 0)); } });
  tiles({ x: -10, y: GY, w: CW + 20, h: 260 }, pal, cx); if (C.pone != null) { const s = dec(ADORNOS[C.pone][0]); x2.globalAlpha = .55 + Math.sin(T * 6) * .2; x2.drawImage(s, Math.round(lugarX() - s.width / 2), GY - s.height + 3); x2.globalAlpha = 1; }
  // Aurora y los suyos: bebés en el recuerdo, y de vuelta con ella cuando ya los rescataron
  if (F && C.solo === 0) { if (C.h < 2) { x2.globalAlpha = C.h ? Math.max(0, 1 - C.ht / 2.4) : 1; [0, 1, 2, 3].forEach(k => drawKit(k, 572 - k * 17 - (C.h ? C.ht * C.ht * (16 + k * 9) : 0), GY + 4 - (C.h ? C.ht * (14 + k * 7) : 0), false, C.h)); x2.globalAlpha = 1; } if (C.h === 3) HIJOS.filter(id => V.pets.includes(id)).forEach((id, k) => { const X = [636, 666, 650, 680][k], x = X + Math.max(0, 130 - C.ht * 80); drawPet(id, x, GY + (k > 1 ? 11 : 1), true, x > X, 0); }); }
  if (F && C.h === 4) { glow(532, GY - 24, 74, '#ffd0e6', .55); x2.globalAlpha = Math.min(1, C.ht * .8); drawPet(0, 524, GY + 2, false, 0, 0); const n = HIJOS.indexOf(C.solo); [0, 1, 2, 3].filter(k => k !== n).concat(n).forEach((k, q) => drawKit(k, [494, 480, 506, 553][q], GY + 6 - (k === n ? Math.abs(Math.sin(T * 5)) * 9 : 0), k === n, 0)); x2.globalAlpha = 1; for (let k = 0; k < 22; k++) { const z = k / 22 * 6.283 + T * .3; R(530 + Math.cos(z) * 66, GY - 24 + Math.sin(z) * 46, 2, 2, k % 2 ? '#ffd0e6' : '#ffffff'); } }
  const pose_ = i => { const p = C.P[i]; return C.pose ? 'joy' : !p.on ? p.vy < 0 ? 'jump' : 'fall' : Math.abs(p.vx) > 18 ? 'run' + ((T * 11 | 0) % 6) : 'idle' + ((T * 2 + i * .5 | 0) % 2); };
  for (const i of [1 - C.me, C.me]) if (F ? C.h === 3 : i === C.me || C.vis) aura(i, pose_(i), C.P[i].x, C.P[i].y, 1, F ? C.solo : suAnimal(i), { fl: C.P[i].face < 0, piso: C.P[i].on ? 1 : 0 });
  for (const a of C.A) if (vis(a.x)) {
    const y = GY + 2 + (a.id % 3) * 3; let j = 0, fl = a.d < 0, idle = a.st === 'act' && a.act === 4 ? 20 : a.st === 'act' || a.st === 'ven' ? Math.min(a.idle, 2) : a.idle; if (a.st === 'act' && a.act === 5) { if (a.sub === 0) fl = (T * 7 | 0) % 2 === 1; if (a.sub === 1) j = Math.abs(Math.sin(T * 7)) * 26; if (a.sub === 2) j = (T * 5 | 0) % 2 * 3; }
    if (a.st === 'act' && a.act === 1) { R(a.x + a.d * 18 - 8, GY - 4, 16, 5, INK); R(a.x + a.d * 18 - 7, GY - 3, 14, 3, '#6d8fd6'); if (a.t > .8) PETS[a.id].dog ? (R(a.x + a.d * 18 - 6, GY - 7, 12, 3, '#fff6e0'), R(a.x + a.d * 18 - 7, GY - 8, 3, 5, '#fff6e0'), R(a.x + a.d * 18 + 4, GY - 8, 3, 5, '#fff6e0')) : (R(a.x + a.d * 18 - 6, GY - 8, 9, 5, '#8be9fd'), R(a.x + a.d * 18 + 3, GY - 9, 4, 7, '#5ab8f0')); j = -Math.abs(Math.sin(T * 9)) * 1.5; }
    drawPet(a.id, a.x, y - j, fl, a.mv && a.st !== 'act', idle, T * .8);
  }
  if (C.ball) { const B = C.ball, c = B.yarn ? '#ff6fa8' : '#d8f04a'; R(B.x - 5, B.y - 5, 10, 10, INK); R(B.x - 4, B.y - 4, 8, 8, c); R(B.x - 3 + (T * 9 | 0) % 3, B.y - 3, 2, 6, '#fff'); }
  for (const i of [1 - C.me, C.me]) { if (F ? C.h !== 3 : i !== C.me && !C.vis) continue; const p = C.P[i]; x2.globalAlpha = .3; R(p.x - 11, GY - 1, 22, 2, INK); x2.globalAlpha = 1; const po = pose_(i); spr(heroSprite(i, po), p.x - 22, p.y - 51, p.face < 0); }
  for (const p of C.parts) if (p.h) { R(p.x - 3, p.y - 2, 3, 3, p.c); R(p.x + 1, p.y - 2, 3, 3, p.c); R(p.x - 2, p.y + 1, 5, 1, p.c); R(p.x - 1, p.y + 2, 3, 1, p.c); } else R(p.x, p.y, 2, 2, p.c); if (F) frenteFicha(C); x2.restore(); weather(THEMES[si].w, cx); return { cx, oy };
}
function hudCasa(cx, oy) {
  if (CASA.solo != null) return;
  const r0 = devicePixelRatio || 1, r = r0 * Math.max(1, Math.min(1.8, cv.width / r0 / 860, cv.height / r0 / 520)), W = cv.width / r, k = K / r, C = CASA, S = (x, y) => [(x - cx) * k, (y + oy) * k]; g.setTransform(r, 0, 0, r, 0, 0);
  txt(V.name, W / 2, 24, Math.min(14, W / V.name.length), '#ffd76a', 'center'); txt('Nivel espiritual ' + nivel() + ' · ★ ' + total(), W / 2, 42, 7, '#fff', 'center'); const n = cerca(C.P[C.me].x);
  for (const a of C.A) { const [x, y] = S(a.x, GY - (a === n ? 52 : 46)); if (x < -30 || x > W + 30) continue; if (a === n) { txt(PETS[a.id].n, x, y, 8, PETS[a.id].c, 'center'); if (corazones(a.id)) txt('♥'.repeat(corazones(a.id)), x, y - 11, 8, '#ff6b81', 'center'); } }
  V.guard.forEach((q, i) => { const [x, y] = S(190 + i * 285, GY - 72); if (x > -40 && x < W + 40) txt(GUIA[q].n, x, y, 7, GUIA[q].c, 'center'); });
}
/* ---------- reto diario ---------- */
const hoy = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const ayer = () => { const d = new Date(); d.setDate(d.getDate() - 1); return hoy(d); };
const racha = () => V.reto.d === hoy() || V.reto.d === ayer() ? V.reto.r : 0;
function retoScreen() {
  if (NET.on && !NET.peer) return roomScreen(); show(); el('h2', 'Reto del día'); const c = el('div', '', 'col'), d = hoy(), lv = semilla(d) % 5, hecho = V.reto.d === d, k = el('canvas', '', 'retoimg', c); k.width = 220; k.height = 90; const x = k.getContext('2d'); x.drawImage(skyTex(THEMES[lv].sky, 200), 0, 0, 64, 200, 0, 0, 220, 90); layers(lv).forEach(([l]) => x.drawImage(l, 100, 90, 412, 240, 0, 0, 220, 128));
  el('p', 'Un mapa nuevo cada día, igual para todos. Hoy toca ' + THEMES[lv].n + '.', '', c); el('p', hecho ? 'Su mejor tiempo hoy: ' + V.reto.t + ' segundos, con ' + V.reto.g + ' de 3 estrellas.' : 'Lleguen juntos al portal y encuentren las 3 estrellas.', '', c); el('p', racha() ? 'Racha: ' + racha() + (racha() > 1 ? ' días seguidos' : ' día') : 'Empiecen su racha hoy.', '', c);
  const go = () => { if (PC.matches) fullScreen(1); newGame(lv, 0, { reto: d }); }; if (NET.on || SOLO.on) btn(hecho ? 'MEJORAR EL TIEMPO' : 'EMPEZAR', go, 'go', c); else { NAMES.forEach((n, i) => btn('Solo, con ' + n, () => { SOLO.on = true; SOLO.me = i; go(); }, i ? 'solo' : 'go', c)); btn('De a dos en este equipo', go, '', c); } btn('Volver', homeScreen, '', c);
}
function retoFin() {
  borraFoto(); hold = false; mode = 'end'; music(FIN); const d = G.reto, t = Math.max(1, G.t - 5 | 0), R_ = V.reto, mejor = R_.d !== d || !R_.t || t < R_.t, r = R_.d === d ? R_.r : R_.d === ayer() ? R_.r + 1 : 1; V.reto = { d, t: R_.d === d && R_.t ? Math.min(R_.t, t) : t, g: Math.max(R_.d === d ? R_.g : 0, G.gems), r }; save(); [0, 1, 2].forEach(k => setTimeout(() => { if (mode === 'end') sfx(k < G.gems ? 'estrella' : 'noestrella', k); }, 350 + k * 420));
  show(); el('h2', '¡Reto cumplido!'); st(G.gems, 1); el('p', t + ' segundos' + (mejor ? ', ¡su mejor tiempo de hoy!' : '. Su mejor tiempo hoy: ' + V.reto.t + '.')); el('p', 'Racha: ' + r + (r > 1 ? ' días seguidos' : ' día')); const c = el('div', '', 'col'), a = el('a', 'COMPARTIR POR WHATSAPP', 'wa', c); a.href = 'https://wa.me/?text=' + encodeURIComponent('Hicimos el reto de hoy en Luz del Rey en ' + t + ' segundos, con ' + G.gems + ' de 3 estrellas. ¿Nos ganas? ' + location.origin); a.target = '_blank'; a.rel = 'noopener'; btn('Intentar de nuevo', () => newGame(G.lv, 0, { reto: d }), '', c); btn('Inicio', homeScreen, '', c);
}
