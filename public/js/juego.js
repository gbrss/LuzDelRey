const $ = i => document.getElementById(i), cv = $('c'), g = cv.getContext('2d'), box = $('box'), mainEl = document.querySelector('main');
const NAMES = ['Juan Luis', 'Janira'], NEED = 6;
let V = { name: 'Nuestro Reino', sky: 0, ground: 0, deco: 0, stars: [0, 0, 0, 0, 0], pets: [], open: 1, spirit: 1, et: [0, 0, 0, 0, 0], gem: [0, 0, 0, 0, 0], guard: [], kit: [], am: Array(10).fill(0), acc: Array(10).fill(0), lug: [], reto: { d: '', t: 0, g: 0, r: 0 }, fin: 0, exp: [0, 0, 0, 0, 0], aura: [0, 0] };
try { const old = JSON.parse(localStorage.getItem('frutos1')); if (old && old.name) V.name = old.name; Object.assign(V, JSON.parse(localStorage.getItem('frutos2'))); } catch (e) {}
const ordena = () => V.stars.forEach((s, i) => { if (s) V.et[i] = 2; }); ordena();
const save = () => { try { localStorage.setItem('frutos2', JSON.stringify(V)); } catch (e) {} shareV(); syncV(); };
const total = () => V.stars.reduce((a, b) => a + b, 0);
// frutos de cada reino: los de sus dos animales
const KPETS = [[3, 9], [0, 2], [8, 7], [1, 5], [4, 6]];
const keys = {}; let G = null, T = 0, mode = 'home', home = null, cam = 0, shake = 0, scene = null;

/* ---------- estado ---------- */
/** lv reino, e etapa (0 a 2). o: { c: lo que viene de la etapa anterior, dif, niv, reto } */
function newGame(lv, e = 0, o = {}) {
  CTA.p++;
  o = { ...o, dif: o.dif ?? OPC.dif, niv: o.niv ?? nivel() }; ev('ir', lv, e, o); stopVoice(); closePick(); screen = ''; scene = null; vista = true; INI.lv = null;
  for (const k in keys) keys[k] = false; if (VJ) { guardaV(); VJ = null; } quitaBotonesV();
  const L = build(lv, e, o.reto), hay = !L.boss.no, D = DIF[o.dif], bh = Math.max(2, BOSS[lv].hp + D.hp), c = o.c || {};
  G = { lv, e, o, reto: o.reto || '', dif: o.dif, niv: o.niv, hp: vidaMax(o.niv), fmax: fusionMax(o.niv), L, P: [0, 1].map(i => ({ i, x: 60 + i * 44, y: GY, vx: 0, vy: 0, on: null, face: 1, n: c.n?.[i] ?? 4, inv: 0, down: 0, safe: 60 + i * 44, coy: 0, buf: 0, dash: 0, air: 1, cd: 0, shadow: 0, idle: 0, tr: [], pet: null, drain: 0, joy: 0 })), love: c.a?.[0] ?? 15, peace: c.a?.[1] ?? 15, fuse: 0, shield: 0, freeze: 0, light: 0, meters: (c.m || [0, 0]).slice(), gems: 0, gemb: o.reto ? 0 : V.gem[lv], downs: c.d || 0, done: 0, bar: 0, check: 80, parts: [], loose: [], shots: [], win: 0, fade: 0, t: 0, boss: { hp: bh, max: bh, x: L.boss.x0 + 300, y: GY, vy: 0, vx: 0, on: hay ? 0 : 1, dead: hay ? 0 : 1, st: 'walk', t: 1.5, tg: 0, inv: 0, cyc: 0, sw: 0 } };
  for (const q of L.gems) if (G.gemb >> q.b & 1) q.got = 1; cuentaGemas(); if (!o.reto) { if (e > V.et[lv]) { V.et[lv] = e; save(); } }
  G.dyn0 = L.dyn.slice(); G.modo = modo(); hold = false; NET.menu = false;
  // la recarga es de cada animal, no del jugador: sigue corriendo aunque elijan otro
  G.cds = {}; for (const p of G.P) Object.defineProperty(p, 'cd', { get: () => G.cds[p.pet] || 0, set: v => { if (p.pet != null) G.cds[p.pet] = v; } });
  for (const c of L.cages) if (V.pets.includes(c.id)) c.free = 1;
  [0, 1].forEach(i => { G.P[i].pet = V.pets.includes(c.pets?.[i]) ? c.pets[i] : V.pets[i] ?? null; }); if (G.P[0].pet === G.P[1].pet && G.P[0].pet != null) G.P[1].pet = V.pets.find(x => x !== G.P[0].pet) ?? null; cam = 0; mode = 'play'; mainEl.className = yo() >= 0 ? 'online j' + yo() : ''; Object.assign(SOLO, { stay: 0, late: 0, aim: null, hop: 0, hug: 0, gate: 0 }); box.style.display = 'none'; box.className = '';
  music(lv, THEMES[lv].root); say(o.reto ? 'Reto del día: lleguen juntos al portal lo antes posible.' : e === 1 ? 'Junten las ' + GUIA[lv].cosa + ' de ' + GUIA[lv].n + ' y rescaten a ' + PETS[L.cages[0].id].n + '.' : e === 2 ? 'Llenen los dos frutos y venzan a ' + BOSS[lv].n + '.' : lv ? 'Rescaten a ' + PETS[L.cages[0].id].n + ' y lleguen al portal.' : 'Cada uno usa sus botones. ¡Avancen juntos!'); petButtons(); sizeNow(); sfx('inicio'); hay ? prepara(BOSSM + lv, FIN) : prepara(lv);
  if (V.pets.length === 0 && yo() >= 0) say('Eres ' + NAMES[yo()] + '. ¡Avancen juntos!');
}
let msgT = 0; function say(t) { if ($('msg').textContent !== t) { $('msg').textContent = t; } msgT = 5; }
const cuentaGemas = () => { G.gems = G.reto ? G.L.gems.filter(q => q.got).length : [0, 1, 2].filter(b => G.gemb >> b & 1).length; };
const near = d => Math.hypot(G.P[0].x - G.P[1].x, G.P[0].y - G.P[1].y) < d;
function burst(x, y, c, n, v = 110) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, s = v * (.3 + Math.random()); G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, c, t: .5 + Math.random() * .5, g: 200 }); } }
const pop = (x, y, s, c = '#fff') => G.parts.push({ x, y, vx: 0, vy: -34, c, t: 1.3, s, g: 0 });

function petButtons() {
  document.querySelectorAll('.pow').forEach((b, i) => {
    const id = G.P[i].pet; b.innerHTML = '';
    if (id == null) { b.textContent = 'Sin mascota'; b.setAttribute('aria-label', NAMES[i] + ', poder'); return; }
    const c = petViva(id, 'quieta', 1); const s = document.createElement('span'); s.textContent = PETS[id].p; const f = document.createElement('i'); b.append(c, s, f); b.setAttribute('aria-label', NAMES[i] + ', poder de ' + PETS[id].n);
  });
document.querySelectorAll('.dar').forEach(b => { b.textContent = 'Dar fruto'; }); document.querySelectorAll('.cam').forEach((b, i) => { b.innerHTML = ''; const n = document.createElement('span'); n.textContent = NAMES[i]; b.append(n); const c = document.createElement('em'); c.textContent = V.pets.length ? 'Cambiar mascota' : 'Sin mascotas'; b.append(c); b.setAttribute('aria-label', NAMES[i] + ', cambiar mascota'); });
}
function swapPet(i) {
  if (NET.on) i = NET.me; const calla = SOLO.on && i !== SOLO.me;
  const p = G.P[i], o = G.P[1 - i], own = V.pets; if (own.length < 2) return say('Rescaten más mascotas para poder cambiar.');
  const free = own.filter(x => x !== o.pet && x !== p.pet);
  if (!free.length) [p.pet, o.pet] = [o.pet, p.pet]; else { let k = own.indexOf(p.pet); do k = (k + 1) % own.length; while (own[k] === o.pet); p.pet = own[k]; }
  p.tr = []; if (!calla && p.pet != null) sfx('animal', p.pet); if (p.pet != null && !calla) say(PETS[p.pet].n + ': ' + PETS[p.pet].d); petButtons();
}

/* Elegir mascota: se tocan directo. Fuera de línea el juego espera mientras eliges. */
const PICK = { open: false, i: 0 };
function closePick() { paraLee(); PICK.open = false; $('elige').style.display = 'none'; }
function openPick(i) {
  if (mode !== 'play' || G.win) return; if (yo() >= 0) i = yo(); if (!V.pets.length) return say('Rescaten a una mascota para recibir su poder.'); for (const k in keys) press(k, false);
  const E = $('elige'), p = G.P[i], o = G.P[1 - i]; PICK.open = true; PICK.i = i; E.innerHTML = ''; E.style.display = 'grid'; const c = document.createElement('div'); c.className = 'caja'; E.append(c); const h = document.createElement('h2'); h.textContent = 'Mascota de ' + NAMES[i]; c.append(h); const g_ = document.createElement('div'); g_.className = 'diez'; c.append(g_);
  V.pets.forEach(id => { const b = document.createElement('button'), k = petViva(id, p.pet === id ? 'camina' : G.cds[id] > 0 ? 'duerme' : 'quieta'), n = document.createElement('span'), q = document.createElement('small'); b.type = 'button'; n.textContent = PETS[id].n; const cd = Math.ceil(G.cds[id] || 0); q.textContent = o.pet === id ? 'Con ' + NAMES[1 - i] : cd ? 'Descansa ' + cd + ' s' : PETS[id].p; if (cd) b.classList.add('cansa'); b.append(k, n, q); b.setAttribute('aria-pressed', p.pet === id); b.disabled = NET.on && o.pet === id; b.onclick = e => { e.stopPropagation(); choosePet(i, id); closePick(); }; g_.append(b); });
}
function choosePet(i, id) { const p = G.P[i], o = G.P[1 - i]; if (p.pet === id) return; if (o.pet === id) { if (NET.on) return; o.pet = p.pet; o.tr = []; } p.pet = id; p.tr = []; sfx('animal', id); say(PETS[id].n + ': ' + PETS[id].d); petButtons(); }

/* ---------- acciones ---------- */
function press(k, v) {
  if (NET.on && +k[0] !== NET.me) return; if (mode === 'viaje') { const a = v && !keys[k], i = +k[0]; keys[k] = v; if (a && !PICK.open && VJ && VJ.cambio <= 0) { if (k[1] === 'd') juntosV(i); if (k[1] === 'p') poderV(i); if (k[1] === 'j' && i === VJ.con) VJ.buf = .13; } return; } if (mode === 'casa') { const a = v && !keys[k]; keys[k] = v; if (a && !PICK.open && 'dp'.includes(k[1])) casaAct(k[1]); return; }
  if (v && !keys[k] && mode === 'play' && !G.win) { const i = +k[0], p = G.P[i], a = k[1]; if (!p.down) { if (a === 'j') p.buf = .13; if (paused()) return; if (a === 'd') give(p); if (a === 'p') power(p); } }
  if (!v && k[1] === 'j' && G) { const p = G.P[+k[0]]; if (p.vy < -260 && !p.boost) p.vy = -260; } keys[k] = v;
}
function give(p) {
  const o = G.P[1 - p.i]; if (!o.down && conGuardian(p)) return bendecir(p); if (!near(80)) return say('Acérquense: el fruto se da estando conectados.');
  const mult = G.love >= 60 || G.niv >= 20; if (!o.down) { if (o.n >= HP) return say(NAMES[o.i] + ' ya está con la vida llena.'); if (p.n <= 1 && !mult) return say('Es tu último fruto. Busca más antes de dar.'); }
  if (p.n > 1 && (o.down || !mult)) p.n--; ev('dar', mult); gotFruit(p, o, mult);
}
function gotFruit(p, o, mult) { // p da, o recibe
  if (o.down) { o.down = 0; o.n = 2; o.inv = 2; G.love = Math.min(100, G.love + 15); sfx('revive'); burst(o.x, o.y - 24, '#ffe95a', 30); return say('¡' + NAMES[p.i] + ' levantó a ' + NAMES[o.i] + '!'); }
  o.n = Math.min(HP, o.n + 1); G.love = Math.min(100, G.love + 10); sfx('give'); burst(o.x, o.y - 24, '#ff8cc0', 16); pop(o.x, o.y - 50, '+1', '#ff8cc0'); say(mult ? 'Se aman tanto que, al dar, el fruto se multiplicó.' : 'Dar fruto los une más.');
}
function power(p) {
  const id = p.pet; if (id == null) return say('Rescaten a una mascota para recibir su poder.');
  if (id === 3) { if (p.on) { p.buf = .13; return; } if (!p.air) return; p.air = 0; p.vy = -580; p.boost = 1; p.wing = .4; sfx('p3'); return burst(p.x, p.y, '#ffffff', 14); }
  if (p.cd > 0) return say(PETS[id].n + ' descansa ' + Math.ceil(p.cd) + ' s. Puedes elegir otra mascota.');
  p.cd = descanso(id); ev('poder', id, Math.round(p.x), Math.round(p.y), p.face); usePower(p, id);
}
function usePower(p, id) {
  const o = G.P[1 - p.i]; sfx('p' + id); burst(p.x, p.y - 20, PETS[id].c, 20); say(PETS[id].n + ': ' + PETS[id].p + '.');
  if (id === 0) G.shield = 6; if (id === 1) G.freeze = 5; if (id === 6) p.shadow = 5; if (id === 8) G.light = 12; if (id === 9) p.dash = .3;
  if (id === 2) G.shots.push({ x: p.x + p.face * 14, y: p.y - 20, vx: p.face * 330, vy: 0, g: 0, t: 1.4, k: 'sword', own: p.i });
  if (id === 7) { for (const q of G.P) if (!q.down) { q.n = Math.min(HP, q.n + 1); pop(q.x, q.y - 48, '+1', '#7ee081'); burst(q.x, q.y - 24, '#7ee081', 14); } }
  if (id === 5) { G.L.dyn = G.L.dyn.filter(d => d.k !== 'bar'); const w = 34, x = p.x + p.face * 34 - w / 2; G.L.dyn.push({ k: 'bar', x, y: Math.min(GY, p.y) - 44, w, h: 44, one: 0, t: 9 }); }
  if (id === 4) { o.x = p.x - p.face * 6; o.y = p.y; o.vy = -200; o.inv = 1.5; if (o.down) { o.down = 0; o.n = 3; } burst(o.x, o.y - 20, '#fff', 24); }
}
function fuse() { if (!G || G.fuse || G.love < 100 || G.peace < 100 || !near(90) || G.P.some(p => p.down) || paused()) return; ev('fusion'); startFusion(); }
function startFusion() { G.fuse = G.fmax; vib([40, 60, 40, 60, 140]); sfx('fuse'); shake = .4; burst((G.P[0].x + G.P[1].x) / 2, G.P[0].y - 30, '#ffd76a', 70, 220); say('¡Son uno! Mantengan ▲ para volar. El León y la Paloma los acompañan.'); }
function hurt(p, why, pit) {
  if (!mine(p)) return false;
  if (p.down || G.win || (!pit && (p.inv > 0 || G.shield > 0 || G.fuse > 0 || p.shadow > 0 || p.dash > 0))) return false;
  if (G.shield > 0 || G.fuse > 0) return true;
  p.n--; p.inv = D_().inv; shake = .25; if (p.i === yo() || yo() < 0) vib(70); sfx('hurt'); burst(p.x, p.y - 22, '#ff4a6e', 14);
  if (!pit) { const id = p.i + '-' + (NET.lid = (NET.lid || 0) + 1); dropFruit(p.x, p.y, p.face, id); ev('suelta', Math.round(p.x), Math.round(p.y), p.face, id); }
  if (p.n <= 0) { p.n = 0; p.down = D_().down; G.downs++; vib([180, 80, 180]); ev('cae'); sfx('down'); if (G.P[1 - p.i].down) return fail(), true; say(NET.on ? 'Quedaste sin fuerzas. Espera a ' + NAMES[1 - p.i] + '.' : '¡' + NAMES[p.i] + ' quedó sin fuerzas! Acércate y dale un fruto.'); } else if (why) say(why); return true;
}
function dropFruit(x, y, f, id) { G.loose.push({ x, y: y - 30, vx: -f * 90, vy: -260, t: 6, w: .6, id }); }
function fail() { if (!G.fade) { ev('falla'); G.fade = 1.6; sfx('falla'); say('Vuelvan a la fuente y sigan juntos.'); } }
function respawn() { G.P.forEach((p, i) => { p.x = p.safe = G.check + i * 30; p.y = GY; p.vx = p.vy = 0; p.n = 4; p.down = 0; p.inv = 2; p.tr = []; }); const b = G.boss; if (b.on && !b.dead) { b.on = 0; b.hp = b.max; b.x = G.L.boss.x0 + 300; b.y = GY; b.st = 'walk'; b.t = 1.5; music(G.lv, THEMES[G.lv].root); } G.shots = []; }

/* ---------- física ---------- */
const HW = 9, PH = 38;
function solids() {
  const L = G.L, out = L.solids.slice(), b = G.boss;
  for (const d of L.dyn) { if (d.k === 'gate' && d.open) continue; if (d.k === 'step' && !d.on) continue; if (d.k === 'rock' && !d.hp) continue; if (d.k === 'crumb' && d.t > 1) continue; if (d.k === 'viento') continue; out.push(d); }
  if (b.on && !b.dead) out.push({ k: 'w', x: L.boss.x0 - 12, y: -200, w: 12, h: GY + 200 }, { k: 'w', x: L.boss.x1, y: -200, w: 12, h: GY + 200 }); return out;
}
function stepWorld(dt) {
  const L = G.L, P = G.P;
  for (const d of L.dyn) {
    d.dx = d.dy = 0; const ride = P.filter(p => p.on === d);
    if (d.k === 'lift') { const nx = (d.x0 + d.x1) / 2 - Math.cos(G.t * .8) * (d.x1 - d.x0) / 2; d.dx = nx - d.x; d.x = nx; }
    if (d.k === 'duo') { const up = ride.length === 2 || (ride.length === 1 && P.some(p => p.on && p.on.k === 'three')) || (ride.length === 1 && P.some(p => p.on === ride[0])), v = up ? -62 : ride.length ? 0 : 50, ny = Math.max(d.y1, Math.min(d.y0, d.y + v * dt)); d.dy = ny - d.y; d.y = ny; if (ride.length === 1 && d.y === d.y0 && mine(ride[0])) say('Este ascensor sube solo con los dos.'); }
    if (d.k === 'gate') { const was = d.open, on = x => P.some(p => p.on && Math.abs(p.x - x) < 24 && p.y > GY - 4); d.pa = on(d.a); d.pb = on(d.b); d.open = d.pa || d.pb || P.some(p => p.x > d.x - 11 && p.x < d.x + d.w + 11); if (was !== d.open) sfx(d.open ? 'gate' : 'gate2'); if (!d.open && G.t - (d.hint || -9) > 7) { const p = P.find(p => mine(p) && (yo() < 0 || p.i === yo()) && Math.abs(p.x - d.x - 8) < 46); if (p) { d.hint = G.t; say('Portal: uno pisa la placa celeste y el otro cruza.'); } } }
    if (d.k === 'step' && !d.on && P.some(p => p.on && Math.abs(p.x - d.lever.x) < 22 && Math.abs(p.y - d.lever.y) < 3)) { d.on = 1; sfx('lever'); say('¡Apareció un escalón para tu pareja!'); burst(d.x + 23, d.y, '#8be9fd', 20); }
    if (d.k === 'crumb') { if (d.t > 0 || ride.length) d.t += dt; if (d.t > 2.6) d.t = 0; }
    if (d.k === 'bouncy') { d.t = Math.max(0, d.t - dt); for (const p of P) if (mine(p) && p.on && !p.down && p.x > d.x + 6 && p.x < d.x + d.w - 6 && p.y >= d.y - 2 && p.y <= GY) { p.vy = -850; p.boost = 1; p.on = null; d.t = .3; sfx('bounce'); } }
    if (d.k === 'bar') d.t -= dt;
    if (d.k === 'viento') for (const p of P) if (mine(p) && !p.down && p.x > d.x && p.x < d.x + d.w && p.y > d.y) { p.vy = Math.max(-250, Math.min(p.vy, 200) - 3600 * dt); p.boost = 1; if (p.on) p.y -= 7; p.on = null; p.coy = 0; if (G.t - (d.s || -9) > 1.4) { d.s = G.t; sfx('aire'); } }
    if (d.k === 'rock' && d.hp && P.some(p => (p.dash > 0 || G.fuse > 0) && Math.abs(p.x - d.x - d.w / 2) < 42)) { d.hp = 0; shake = .4; sfx('rock'); burst(d.x + 22, GY - 60, '#a89a8c', 50, 200); say('¡Camino abierto!'); }
  }
  L.dyn = L.dyn.filter(d => d.k !== 'bar' || d.t > 0);
}
function movePlayer(p, dt, list) {
  const o = G.P[1 - p.i], th = THEMES[G.lv], fly = G.fuse > 0 && !p.down;
  p.inv -= dt; p.shadow -= dt; p.wing = (p.wing || 0) - dt; p.coy -= dt; p.buf -= dt;
  if (p.down) { p.down -= dt; if (p.down <= 0) { p.down = .01; fail(); } }
  const d = p.down || G.win || G.fade ? 0 : (keys[p.i + 'r'] ? 1 : 0) - (keys[p.i + 'l'] ? 1 : 0); if (d && !(p.dash > 0)) p.face = d; p.idle = d || !p.on ? 0 : p.idle + dt;
  const ac = th.ice && p.on ? 520 : 1500, want = d * (fly ? 200 : 170); p.vx += Math.max(-ac * dt, Math.min(ac * dt, want - p.vx));
  if (p.dash > 0) { p.dash -= dt; p.vx = p.face * 430; p.vy = 0; if (p.dash <= 0) p.vx = p.face * 170; }
  if (p.buf > 0 && (p.on || p.coy > 0) && !p.down) { p.vy = -600; p.on = null; p.coy = 0; p.buf = 0; p.boost = 0; sfx('jump'); for (let k = 0; k < 5; k++) G.parts.push({ x: p.x, y: p.y, vx: (k - 2) * 26, vy: -14, c: '#fff', t: .35, g: 0 }); }
  if (p.on && p.on !== 'head') { p.x += p.on.dx || 0; p.y += p.on.dy || 0; } else if (p.on === 'head') p.x += o.ddx || 0;
  const x0 = p.x, y0 = p.y;
  p.x += p.vx * dt; if (yo() < 0 && Math.abs(p.x - o.x) > 285 && Math.abs(p.x - o.x) > Math.abs(x0 - o.x) && !p.dash) { p.x = x0; if (d) say('No se separen: espera a tu pareja.'); }
  p.x = Math.max(12, Math.min(G.L.end - 12, p.x));
  for (const s of list) if (!s.one && p.x + HW > s.x && p.x - HW < s.x + s.w && p.y > s.y + 3 && p.y - PH < s.y + s.h) { p.x = x0 <= s.x + s.w / 2 ? s.x - HW : s.x + s.w + HW; if (p.dash <= 0) p.vx = 0; }
  if (fly) { p.vy += (keys[p.i + 'j'] ? -1500 : 700) * dt; p.vy = Math.max(-230, Math.min(130, p.vy)); if (p.y < 90) { p.y = 90; p.vy = Math.max(0, p.vy); } } else p.vy = Math.min(640, p.vy + 1800 * dt);
  const was = p.on; p.y += p.vy * dt; p.on = null;
  if (p.vy >= 0) {
    for (const s of list) if (p.x + HW - 2 > s.x && p.x - HW + 2 < s.x + s.w && y0 <= s.y + 6 && p.y >= s.y) { p.y = s.y; p.vy = 0; p.on = s; }
    const h = o.y - PH; if (!p.on && !o.down && o.on !== 'head' && Math.abs(p.x - o.x) < 17 && y0 <= h + 8 && p.y >= h) { p.y = h; p.vy = Math.min(0, o.vy); p.on = 'head'; }
  } else for (const s of list) if (!s.one && p.x + HW - 3 > s.x && p.x - HW + 3 < s.x + s.w && y0 - PH >= s.y + s.h - 3 && p.y - PH < s.y + s.h) { p.y = s.y + s.h + PH; p.vy = 0; }
  if (p.on) { p.coy = .09; p.air = 1; p.boost = 0; if (!was && p.on !== 'head') G.parts.push({ x: p.x - 6, y: p.y, vx: -20, vy: -8, c: '#fff', t: .25, g: 0 }, { x: p.x + 6, y: p.y, vx: 20, vy: -8, c: '#fff', t: .25, g: 0 }); }
  if (p.on && p.on.k === 'g' && p.x > p.on.x + 16 && p.x < p.on.x + p.on.w - 16 && !G.L.spikes.some(s => p.x > s.x - 14 && p.x < s.x + s.w + 14)) { p.safe = p.x; p.safeY = p.y; }
  if (p.y > GY + 190) { p.x = p.safe; p.y = (p.safeY || GY) - 2; p.vy = 0; p.vx = 0; p.inv = 0; sfx('cae'); hurt(p, 'Cayó un fruto. ¡Sigan juntos!', 1); p.inv = 1.7; }
  p.ddx = p.x - x0; p.drain += dt; if (p.drain > D_().drain) { p.drain = 0; if (p.n > 1) { p.n--; pop(p.x, p.y - 48, '-1', '#ffb0b0'); } }
  p.tr.push([p.x, p.y, p.face, p.on ? 1 : 0]); if (p.tr.length > 22) p.tr.shift();
}
function killFoe(f) { ev('foe', G.L.foes.indexOf(f)); f.dead = 14; sfx('stomp'); burst(f.x, f.y - 16, '#a06bff', 22); G.love = Math.min(100, G.love + 2); }
function step(dt) {
  T += dt; if (mode === 'casa') return stepCasa(dt); if (mode === 'viaje') return stepViaje(dt); if (mode === 'home') return stepHome(dt); if (mode !== 'play') return; if (paused()) { netTick(dt); return; } if (PICK.open && !NET.on) return; PAL(dt);
  const L = G.L, P = G.P, b = G.boss; G.t += dt; shake -= dt; msgT -= dt; G.fuse = Math.max(0, G.fuse - dt); for (const k in G.cds) G.cds[k] = Math.max(0, G.cds[k] - dt * (P.some(p => p.pet == k && p.n >= HP) ? 1.25 : 1)); G.shield -= dt; G.freeze -= dt; G.light -= dt;
  if (G.fade) { const a = G.fade; G.fade = Math.max(0, G.fade - dt); if (a > .8 && G.fade <= .8) respawn(); }
  if (G.win) { G.win += dt; for (const p of P) { p.joy = 1; } if (Math.random() < .7) { const p = P[Math.random() * 2 | 0]; G.parts.push({ x: p.x, y: p.y - 26, vx: (L.portal + 70 - p.x) * 1.1, vy: -50 + Math.random() * 40, c: ['#ffe95a', '#ff8cc0', '#8be9fd', '#fff'][Math.random() * 4 | 0], t: .85, g: 0 }); } if (G.e < 2 && !G.reto) { if (G.win > 2.6) return pasaEtapa(); } else if (G.win > 5) return results(); }
  stepWorld(dt); const list = solids(); for (const p of P) mine(p) ? movePlayer(p, dt, list) : remoteMove(p, dt, list);
  if (near(95) && !P.some(p => p.down)) { G.love = Math.min(100, G.love + 1.7 * dt); G.peace = Math.min(100, G.peace + 2.4 * dt); }
  if (G.fuse) { G.love = G.peace = Math.max(0, G.fuse * 100 / G.fmax); }
  const up = P.filter(p => !p.down), mu = up.filter(mine);
  // trampas
  for (const p of mu) {
    for (const s of L.spikes) if (p.on && p.y > GY - 5 && p.x > s.x - 4 && p.x < s.x + s.w + 4 && hurt(p, 'Las espinas quitan fruto. Usen las plataformas.')) p.vy = -360;
    for (const m of L.beams) { const c = (G.t + m.p) % 3; if (c < 1.2 && G.freeze <= 0 && Math.abs(p.x - m.x) < 15) hurt(p, 'Esperen a que se apague el rayo.'); }
    for (const k of L.altars) if (Math.abs(p.x - k.x) < 26 && G.check < k.x) { ev('altar', L.altars.indexOf(k)); lightAltar(k); }
  }
  for (const c of L.ice) {
    if (c.s === 0 && G.freeze <= 0 && up.some(p => Math.abs(p.x - c.x) < 34)) { c.s = 1; c.t = .5; }
    if (c.s === 1 && (c.t -= dt) < 0) { c.s = 2; c.v = 0; } if (c.s === 2) { c.v += 900 * dt; c.y += c.v * dt; for (const p of mu) if (Math.abs(p.x - c.x) < 15 && c.y > p.y - 44 && c.y < p.y) hurt(p, '¡Cuidado con el hielo que cae!'); if (c.y > GY - 10) { burst(c.x, GY - 6, '#bfe6ff', 12); c.s = 3; c.t = 3; } } if (c.s === 3 && (c.t -= dt) < 0) { c.s = 0; c.y = c.y0; }
  }
  // enemigos
  for (const f of L.foes) {
    if (f.dead > 0) { f.dead -= dt; continue; } if (G.freeze > 0) { f.hit = 0; } else { f.x += f.d * 48 * D_().foe * dt; if (f.x > f.x1) f.d = -1; if (f.x < f.x0) f.d = 1; for (const q of L.dyn) if (q.k === 'bar' && f.x > q.x - 14 && f.x < q.x + q.w + 14) f.d = f.x < q.x + q.w / 2 ? -1 : 1; if (f.k === 'fly') f.y = f.y0 + Math.sin(G.t * 2.5) * 16; }
    for (const p of mu) if (Math.abs(p.x - f.x) < 22 && p.y > f.y - 34 && p.y - PH < f.y) { if (p.dash > 0 || G.fuse > 0) killFoe(f); else if (p.vy > 40 && p.y < f.y - 8) { killFoe(f); p.vy = -430; } else if (G.freeze <= 0) hurt(p, 'Te robaron un fruto. ¡Recupéralo antes de que desaparezca!'); }
  }
  // frutos
  for (const f of L.fruits) { if (f.off > 0) { f.off -= dt; continue; } for (const p of mu) if (!f.off && Math.abs(p.x - f.x) < 19 && Math.abs(p.y - 20 - f.y) < 30) { const i = L.fruits.indexOf(f); ev('fruto', i); takeFruit(p, i); } if (f.off < 0) f.off = 0; }
  for (const f of G.loose) { f.t -= dt; f.w -= dt; f.vy += 700 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.y > GY - 12 && f.vy > 0) { f.y = GY - 12; f.vy *= -.5; f.vx *= .6; } if (f.w < 0) for (const p of mu) if (f.t > 0 && Math.abs(p.x - f.x) < 20 && Math.abs(p.y - 20 - f.y) < 32) { f.t = 0; ev('toma', f.id); p.n = Math.min(HP, p.n + 1); sfx('fruit'); } } G.loose = G.loose.filter(f => f.t > 0);
  for (const q of L.gems) if (!q.got && (!q.h || G.light > 0 || G.fuse > 0) && mu.some(p => Math.abs(p.x - q.x) < 20 && Math.abs(p.y - 20 - q.y) < 32)) { const i = L.gems.indexOf(q); ev('gema', i); takeGem(i); }
  // rescate de los animales
  for (const c of L.cages) if (!c.free) { const k = P.filter(p => !p.down && Math.abs(p.x - c.x) < 46).length; if (k === 2) c.t += dt; else { c.t = Math.max(0, c.t - dt); if (k === 1) say('Pónganse los dos junto a ' + PETS[c.id].n + (PETS[c.id].dog || c.id < 2 ? ' para liberarla.' : ' para liberarlo.')); } if (c.t > 1.3 && auth()) { ev('jaula', L.cages.indexOf(c)); freeCage(c); } }
  // disparos
  for (const s of G.shots) {
    s.t -= dt; s.vy += (s.g || 0) * dt; s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.k === 'sword') { if (mine(P[s.own])) for (const f of L.foes) if (f.dead <= 0 && Math.abs(f.x - s.x) < 24 && Math.abs(f.y - 16 - s.y) < 26) killFoe(f); if (b.on && !b.dead && Math.abs(b.x - s.x) < 40 && s.y > b.y - 84) { s.t = 0; if (mine(P[s.own])) { ev('golpe', -1); hitBoss(null); } } G.parts.push({ x: s.x, y: s.y, vx: 0, vy: 0, c: '#8be9fd', t: .3, g: 0 }); }
    else { if (G.freeze > 0) { s.x -= s.vx * dt; s.y -= s.vy * dt; s.vy -= (s.g || 0) * dt; } for (const q of L.dyn) if (q.k === 'bar' && s.x > q.x && s.x < q.x + q.w && s.y > q.y) s.t = 0; for (const p of mu) if (Math.abs(p.x - s.x) < 16 && s.y > p.y - 40 && s.y < p.y + 6 && hurt(p)) s.t = 0; if (s.y > GY + 4) s.t = 0; }
  } G.shots = G.shots.filter(s => s.t > 0);
  stepBoss(dt, up);
  // portal
  stepMision(mu); for (const q of L.kit) if (!V.kit.includes(q.id)) { const c = mu.find(p => Math.abs(p.x - q.x) < 24 && Math.abs(p.y - 20 - q.y) < 36); if (c) { ev('gatito', q.id); takeKit(q.id); } else if (mu.some(p => Math.abs(p.x - q.x) < 230) && G.t - (q.s || -9) > 6) { q.s = G.t; sfx('miau'); } }
  if (!G.win && b.dead && P.every(p => Math.abs(p.x - L.portal) < 60 && !p.down)) {
    const f = falta(); if (f) say(f); else if (G.e === 2 && !G.reto) say('Vayan los dos junto a ' + GUIA[G.lv].n + ' y toquen Dar fruto.'); else if (auth()) { ev('gana'); win(); }
  }
  for (const p of G.parts) { p.t -= dt; p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; } G.parts = G.parts.filter(p => p.t > 0).slice(-260);
  if ((fotoT -= dt) <= 0) { fotoT = 3; guardaFoto(); }
  escucha(dt); ui(); netTick(dt);
}
function lightAltar(k) { if (!k || G.check >= k.x) return; G.check = k.x; G.peace = Math.min(100, G.peace + 12); for (const q of G.P) if (!q.down && q.n < HP) q.n++; sfx('altar'); burst(k.x, GY - 40, '#ffe95a', 26); say('Altar encendido: desde aquí continúan.'); }
function takeFruit(p, i) {
  const f = G.L.fruits[i]; if (!f) return; f.off = f.x > G.L.portal - 240 ? 6 : 22; const ty = f.t, q = PETS[KPETS[G.lv][ty]]; burst(f.x, f.y, q.c, 12);
  if (p.n < HP) p.n++; else G.love = Math.min(100, G.love + 4); if (mine(p)) sfx('fruit'); pop(p.x, p.y - 48, q.f, q.c);
  if (!G.reto && G.meters[ty] < NEED && ++G.meters[ty] === NEED) { const antes = nivel(); V.spirit = Math.max(V.spirit, 1 + G.lv * 2 + G.meters.filter(m => m >= NEED).length); save(); sfx('plenitud'); burst(p.x, p.y - 30, q.c, 50, 180); say('¡' + q.f + ' en su plenitud! Nivel espiritual ' + nivel() + '.' + subio(antes)); }
}
function takeGem(i) { const q = G.L.gems[i]; if (!q || q.got) return; q.got = 1; if (!G.reto) { G.gemb |= 1 << q.b; V.gem[G.lv] |= 1 << q.b; save(); } cuentaGemas(); vib(30); sfx('gem'); burst(q.x, q.y, '#ffe95a', 30); say('Estrella ' + G.gems + ' de 3.'); }
function freeCage(c) { if (!c || c.free) return; c.free = 1; c.at = G.t; if (!V.pets.includes(c.id)) V.pets.push(c.id); save(); const p = G.P.find(q => q.pet == null) || G.P[c.id === 9 ? 0 : 1]; p.pet = c.id; p.tr = []; sfx('free', c.id); burst(c.x, GY - 30, PETS[c.id].c, 60, 200); say('¡' + PETS[c.id].n + ' está con ustedes! ' + (HIJOS.includes(c.id) ? V.pets.includes(0) ? 'Aurora recuperó a un hijo. ' : 'Es hijo de Aurora. ' : c.id === 0 ? 'Busca a sus cuatro hijos. ' : '') + PETS[c.id].d); petButtons(); msgT = 8; }
function win() {
  if (G.win) return; G.win = .01; G.shots = []; vib([30, 50, 30, 50, 90]); if (G.e < 2 && !G.reto) { sfx('sube'); return say('¡Etapa ' + (G.e + 1) + ' superada! Sigan juntos.'); }
  music(null); sfx('win'); say(G.reto ? '¡Lo lograron juntos!' : '¡Misión cumplida! Su abundancia llena a otro reino.');
}
const bossMusic = () => { music(G.lv, 0, 1); sfx('tell'); setTimeout(() => sfx('impacto'), 500); say(BOSS[G.lv].n + ' mira a uno: ese lo distrae y el otro le salta encima.'); msgT = 7; };
function startBoss() { const b = G.boss; if (b.on || b.dead) return; b.on = 1; b.t = 2; bossMusic(); }
function cheer(i, n) { const p = G && G.P[i]; if (!p) return; const m = [['¡Ven!', '#8be9fd'], ['¡Espera!', '#ffe95a'], ['¡Salta!', '#b8ffb0'], ['♥', '#ff6b81']][n]; if (m) { pop(p.x, p.y - 58, m[0], m[1]); sfx('c' + n); } }
function hitBoss(p) {
  const b = G.boss; if (b.inv > 0 || b.dead) return; b.hp--; b.inv = 1.4; if (!p || p.i === yo() || yo() < 0) vib([25, 30, 60]); shake = .35; sfx('golpejefe'); burst(b.x, b.y - 60, '#ffe95a', 40, 200); if (p) { b.tg = p.i; b.sw = 5; }
  if (b.hp <= 0) { b.dead = .01; G.shots = []; sfx('muerejefe'); burst(b.x, b.y - 40, BOSS[G.lv].c2, 90, 280); music(G.lv, THEMES[G.lv].root); G.love = G.peace = 100; say('¡Vencieron a ' + BOSS[G.lv].n + '! Lleven su luz a ' + GUIA[G.lv].n + '.'); msgT = 9; } else say('¡Bien! Le quedan ' + b.hp + ' de fuerza.');
}
function stepBoss(dt, up) {
  const b = G.boss, B = G.L.boss, P = G.P; if (b.dead) { b.dead += dt; return; }
  if (!b.on) { if (auth() && P.every(p => p.x > B.x0 + 24)) { ev('bon'); startBoss(); } return; }
  b.inv -= dt; b.sw -= dt; if (up.length === 1) b.tg = up[0].i; else if (b.sw < 0 && up.length) { b.tg = up.slice().sort((a, c) => Math.abs(a.x - b.x) - Math.abs(c.x - b.x))[0].i; b.sw = 5; }
  const t = P[b.tg]; if (G.fuse > 0 && b.inv <= 0 && up.some(p => mine(p) && Math.abs(p.x - b.x) < 60 && p.y > b.y - 100)) { ev('golpe', -1); hitBoss(null); if (b.dead) return; }
  if (G.freeze <= 0) {
    b.t -= dt; const au = auth(), lo = B.x0 + 40, hi = B.x1 - 40, hidden = t.shadow > 0, dir = Math.sign(t.x - b.x) || 1;
    if (b.st === 'walk') { if (!hidden) b.x += dir * Math.min(1, Math.abs(t.x - b.x) / 8) * (36 + G.lv * 7) * D_().jefe * dt; if (au && b.t < 0) { b.st = 'tell'; b.t = .75; } }
    else if (b.st === 'tell') { if (au && b.t < 0) { const k = b.cyc++ % 3; b.st = ['charge', 'slam', 'shoot'][k]; b.vx = dir * (200 + G.lv * 12); b.t = 1; if (k === 1) { b.vy = -560; b.vx = Math.max(-200, Math.min(200, (t.x - b.x) / .75)); } if (k === 2) { b.t = .3; for (let q = -1; q <= 1; q++) G.shots.push({ x: b.x, y: b.y - 60, vx: dir * (100 + q * 45), vy: -190 + q * 30, g: 330, t: 3, k: 'orb' }); } } }
    else if (b.st === 'charge') { b.x += b.vx * dt; if (au && (b.t < 0 || b.x <= lo || b.x >= hi)) { b.st = 'rest'; b.t = 1.8; } }
    else if (b.st === 'slam') { b.vy += 1500 * dt; b.y += b.vy * dt; b.x += b.vx * dt; if (b.y >= GY) b.y = GY; if (au && b.y >= GY) { b.st = 'rest'; b.t = 1.8; shake = .3; for (const s of [-1, 1]) G.shots.push({ x: b.x + s * 30, y: GY - 8, vx: s * 150, vy: 0, g: 0, t: 1.1, k: 'wave' }); } }
    else if (b.st === 'shoot' || b.st === 'rest') { if (au && b.t < 0) { b.st = b.st === 'shoot' ? 'rest' : 'walk'; b.t = 1.6; } }
    b.x = Math.max(lo, Math.min(hi, b.x));
  }
  for (const p of up) if (mine(p) && Math.abs(p.x - b.x) < 36 && p.y > b.y - 74 && p.y - PH < b.y) {
    if (p.vy > 30 && p.y < b.y - 40) { p.vy = -520; p.boost = 1; p.vx = Math.sign(p.x - b.x || 1) * 190; if (p.i !== b.tg || G.freeze > 0 || up.length === 1) { if (b.inv <= 0) ev('golpe', p.i); hitBoss(p); if (b.dead) return; } else { sfx('tink'); say('Te vio venir. ¡Tiene que saltarle quien no esté mirando!'); } }
    else if (G.freeze <= 0 && b.inv <= .9 && hurt(p, 'Distráelo de lejos y esquiva.')) { p.vx = Math.sign(p.x - b.x || 1) * 260; p.vy = -260; }
  }
}
function ui() { const f = G.love >= 100 && G.peace >= 100 && !G.fuse && !G.win && near(90) && !G.P.some(p => p.down); const F = $('fus'); if ((F.style.display === 'block') !== f) { F.style.display = f ? 'block' : 'none'; $('msg').style.display = f ? 'none' : 'flex'; } document.querySelectorAll('.pow i').forEach((e, k) => { const p = G.P[e.closest('.p').dataset.p]; e.style.height = p.pet == null || !PETS[p.pet].cd ? '0' : Math.max(0, p.cd / descanso(p.pet) * 100).toFixed(0) + '%'; }); }

/* ---------- dibujo ---------- */
const lo = canvas(320, 480); let x2 = lo.getContext('2d'), K = 1, vw = 320, vh = 480;
const R = (x, y, w, h, c) => { x2.fillStyle = c; x2.fillRect(Math.round(x), Math.round(y), w, h); };
const spr = (s, x, y, flip) => { x = Math.round(x); y = Math.round(y); if (flip) { x2.save(); x2.translate(x + s.width, y); x2.scale(-1, 1); x2.drawImage(s, 0, 0); x2.restore(); } else x2.drawImage(s, x, y); };
const glowTex = (c, r) => once('gl' + c + r, () => { const k = canvas(r * 2, r * 2), x = k.getContext('2d'), h = hex(c); for (let j = 0; j < r * 2; j++) for (let i = 0; i < r * 2; i++) { const d = Math.hypot(i - r, j - r) / r, v = Math.max(0, 1 - d) ** 1.6, q = Math.floor(v * 6 + BAY[(j & 3) * 4 + (i & 3)]) / 6; if (q > 0) { x.fillStyle = `rgba(${h},${q * .75})`; x.fillRect(i, j, 1, 1); } } return k; });
const glow = (x, y, r, c, a = 1) => { x2.save(); x2.globalAlpha = a; x2.globalCompositeOperation = 'lighter'; x2.drawImage(glowTex(c, r), Math.round(x - r), Math.round(y - r)); x2.restore(); };
new ResizeObserver(() => mainEl.style.setProperty('--bar', $('bar').offsetHeight + 'px')).observe($('bar'));
const LAND = matchMedia('(orientation:landscape) and (pointer:coarse) and (max-height:600px)'); let camY = 0;
function sizeNow() { const r = devicePixelRatio || 1, W = Math.round(cv.clientWidth * r), H = Math.round(cv.clientHeight * r); if (!W || !H) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } K = Math.max(1, Math.min(Math.round(W / 325), LAND.matches ? Math.round(H / 285) : Math.floor(H / 330) || 1)); if (CASA && CASA.solo != null && !LAND.matches) K += W < 700 ? K : 1; vw = Math.ceil(W / K); vh = Math.ceil(H / K); if (lo.width !== vw || lo.height !== vh) { lo.width = vw; lo.height = vh; } }
const layers = i => once('bg' + i, () => tema(i).bg());
function backdrop(ti, cx, base) {
  const th = tema(ti), s = skyTex(th.sky, Math.max(200, base - 40)); R(0, 0, vw, vh, th.sky[th.sky.length - 1]); for (let x = 0; x < vw; x += 64) x2.drawImage(s, x, 0);
  if (th.stars || ti === 1) for (let k = 0; k < 70; k++) { const x = ((k * 97 - cx * .03) % vw + vw) % vw, y = k * 53 % (base * .55 | 0); if (Math.sin(T * 2 + k) > -.6) R(x, y, 1, 1, k % 5 ? '#fff' : '#ffe9a0'); if (k % 13 === 0 && Math.sin(T * 2 + k) > .4) { R(x - 2, y, 5, 1, '#fff'); R(x, y - 2, 1, 5, '#fff'); } }
  if (th.aurora) { x2.globalCompositeOperation = 'lighter'; for (let x = 0; x < vw; x += 2) for (const [o, c] of [[0, '#1e8f7a'], [26, '#4a3fa8']]) { const y = 74 + o + Math.sin(x / 46 + T * .4 + o) * 20 + Math.sin(x / 19 - T * .3) * 6; x2.globalAlpha = .28 + .16 * Math.sin(x / 13 + T); R(x, y, 2, 54, c); x2.globalAlpha *= .5; R(x, y + 54, 2, 26, c); } x2.globalAlpha = 1; x2.globalCompositeOperation = 'source-over'; }
  if (th.rainbow) ['#ff8a9a', '#ffb47a', '#ffe27a', '#9ae8a0', '#8ac0ff', '#c9a0ff'].forEach((c, k) => { x2.globalAlpha = .4; x2.strokeStyle = c; x2.lineWidth = 5; x2.beginPath(); x2.arc(vw * .3 - cx * .03, base - 20, 190 - k * 5, Math.PI, 0); x2.stroke(); x2.globalAlpha = 1; });
  if (!th.dentro) { const mx = vw * .74, my = Math.max(90, base * .3); glow(mx, my, 70, '#ffe9a8', .7); glow(mx, my, 110, '#ffd76a', .25 + Math.sin(T) * .05); const o = once('orb' + ti, () => mk(50, 50, B => { B.e(25, 25, 19, 19, th.orb); B.on(); B.e(19, 19, 5, 4, '#f3dfa4'); B.e(31, 29, 6, 5, '#f3dfa4'); B.e(28, 15, 3, 2, '#f3dfa4'); B.off(); }, { line: 0, shade: 0 })); x2.drawImage(o, Math.round(mx - 25), Math.round(my - 25));
  for (let k = 0; k < 5; k++) { const w = vw + 130, x = ((k * 117 + T * (4 + k) - cx * .08) % w + w) % w - 110; x2.globalAlpha = .85; x2.drawImage(cloudSprite(...th.cloud), Math.round(x), Math.round(base * (.2 + k * .1))); x2.globalAlpha = 1; } }
  layers(ti).forEach(([c, sp], n) => { const w = -Math.round(cx * sp + (n === 0 ? 0 : 0)) % LW; for (let x = w - (w > 0 ? LW : 0); x < vw; x += LW) x2.drawImage(c, x, Math.round(base - LH + 34 - (2 - n) * 6)); }); R(0, base + 32, vw, vh, th.g[5]);
}
function tiles(s, pal, cx) {
  const a = Math.max(Math.round(s.x), Math.floor(cx) - 2), b = Math.min(Math.round(s.x + s.w), Math.ceil(cx) + vw + 2); if (b <= a) return; const y = Math.round(s.y), h = Math.min(s.h, 260), G1 = groundTex(pal), T1 = topTex(pal);
  x2.save(); x2.beginPath(); x2.rect(a, y - 6, b - a, h + 6); x2.clip(); for (let j = 0; j < h; j += 80) for (let i = Math.floor(a / 64) * 64; i < b; i += 64) x2.drawImage(G1, i, y + j); for (let i = Math.floor(a / 64) * 64; i < b; i += 64) x2.drawImage(T1, i, y - 4); if (h > 50) { x2.globalAlpha = .25; R(a, y + 46, b - a, h, INK); x2.globalAlpha = 1; } R(s.x, y, 2, h, INK); R(s.x + s.w - 2, y, 2, h, INK); if (s.one) R(s.x, y + h - 2, s.w, 2, INK); x2.restore();
}
function weather(w, cx) { for (let k = 0; k < 34; k++) { const v = 10 + k % 5 * 6; let x, y; if (w === 'snow') { x = ((k * 71 + Math.sin(T + k) * 14 - cx * .6) % vw + vw) % vw; y = (k * 53 + T * (v + 16)) % vh; R(x, y, k % 3 ? 1 : 2, k % 3 ? 1 : 2, '#fff'); } else if (w === 'dust') { x = ((k * 71 + T * (v * 2 + 20) - cx * .6) % vw + vw) % vw; y = (k * 47 + Math.sin(T + k) * 8) % vh; x2.globalAlpha = .5; R(x, y, 3, 1, '#ffe3a0'); x2.globalAlpha = 1; } else if (w === 'burbuja') { if (k > 22) continue; x = ((k * 71 + Math.sin(T * 1.3 + k) * 9 - cx * .7) % vw + vw) % vw; y = vh - (k * 53 + T * v * 1.3) % vh; const q = 2 + k % 3; x2.globalAlpha = .55; R(x, y - q, q + 1, 1, '#d9fbff'); R(x, y + q, q + 1, 1, '#d9fbff'); R(x - 1, y - q + 1, 1, q * 2 - 1, '#d9fbff'); R(x + q + 1, y - q + 1, 1, q * 2 - 1, '#d9fbff'); x2.globalAlpha = 1; } else if (w === 'brasa') { x = ((k * 71 + Math.sin(T + k) * 16 + T * v - cx * .7) % vw + vw) % vw; y = vh - (k * 47 + T * v * 2.4) % vh; R(x, y, k % 3 ? 1 : 2, k % 3 ? 1 : 2, k % 2 ? '#ffb04a' : '#ff6b3a'); if (k % 5 === 0) glow(x, y, 6, '#ff7a2e', .5); } else { x = ((k * 71 + Math.sin(T * .7 + k) * 20 - cx * .6) % vw + vw) % vw; y = vh - (k * 43 + T * v * .6) % (vh * .8); const a = Math.sin(T * 3 + k * 2); if (a > 0) { R(x, y, 1, 1, w === 'fly' ? '#eaff8a' : '#fff6c0'); if (a > .7) glow(x, y, 6, w === 'fly' ? '#a8e04a' : '#ffe08a', .6); } } } }
/** Sentada no se queda quieta: mueve la cola por ratos (las perras, más rápido) y parpadea */
const sentada = (id, t) => (t + id * 1.37) % 3.7 < .14 ? 'sitb' : (t + id * 2.1) % 5 < 3.2 && Math.sin(t * (PETS[id].dog ? 15 : 5) + id) > 0 ? 'sit1' : 'sit';
// Retratos vivos: lienzos de los menús que se redibujan mientras están en pantalla.
// estado: quieta (sentada, con saltitos de vez en cuando), camina (la elegida) o duerme (descansa su poder)
let VIVAS = [], vivaF = -1;
function pintaViva(q) { const { k, id, e } = q, ac = V.acc[id]; if (q.s) V.acc[id] = 0; const c = (T + id * 1.9) % 6.5, z = e === 'quieta' && c < .5 ? Math.sin(c / .5 * Math.PI) * 5 : 0; k.getContext('2d').clearRect(0, 0, 46, 46); enLienzo(k, () => drawPet(id, 23, 45 - (q.s ? 0 : z), e === 'quieta' && c > 3.6 && c < 4.8, e === 'camina', e === 'duerme' ? 20 : 0)); V.acc[id] = ac; }
/** s: retrato chico de los botones, sin adornos */
function petViva(id, e = 'quieta', s) { const q = { k: canvas(46, 46), id, e, s }; pintaViva(q); VIVAS.push(q); return q.k; }
function drawVivas() { const f = T * 12 | 0; if (f === vivaF || !VIVAS.length) return; vivaF = f; VIVAS = VIVAS.filter(q => q.k.isConnected); VIVAS.forEach(pintaViva); }
function drawPet(id, x, y, flip, moving, idle, t = T) { const pose = moving ? 'walk' + ((t * 9 | 0) % 4) : idle > 3 && (id === 2 || idle > 9) ? 'sleep' : 'sit', s = petSprite(id, pose === 'sit' ? sentada(id, t) : pose); if (V.acc[id] === 4) drawAcc(id, x, y, flip, pose); spr(s, x - 23, y - 37, flip); if (V.acc[id] !== 4) drawAcc(id, x, y, flip, pose); if (!moving && idle > 3 && (id === 2 || idle > 9)) { const k = (T * .7) % 1; x2.globalAlpha = 1 - k; const a = x + 12 + k * 6, b = y - 24 - k * 14; R(a, b, 4, 1, '#fff'); R(a + 2, b + 1, 1, 1, '#fff'); R(a + 1, b + 2, 1, 1, '#fff'); R(a, b + 3, 4, 1, '#fff'); x2.globalAlpha = 1; } }
const saltito = () => G.win > .5 && (T * 4 | 0) % 2 ? 6 : 0;
function heroPose(p) { const run = Math.abs(p.vx) > 20 && p.on; return p.down ? 'down' : G.win > .5 ? (T * 4 | 0) % 2 ? 'joy' : 'idle0' : !p.on ? p.vy < 0 ? 'jump' : 'fall' : run ? 'run' + ((T * 11 | 0) % 6) : 'idle' + ((T * 2 + p.i * .5 | 0) % 2); }
function drawHero(p) {
  const pose = heroPose(p), fl = p.face < 0, y = p.y - 51 - saltito(), fly = G.fuse > 0 || p.wing > 0 || G.win > .5;
  if (p.on && !p.down) { x2.globalAlpha = .3; R(p.x - 11, p.y - 1, 22, 2, INK); x2.globalAlpha = 1; }
  if (fly) { const w = wingSprite([0, 1, 2, 1][(T * 10 | 0) % 4]); spr(w, p.x - 31, p.y - 52); spr(w, p.x + 1, p.y - 52, 1); glow(p.x, p.y - 24, 44, '#ffe9a8', .22); }
  if (p.inv > 0 && (T * 14 | 0) % 2 && !p.down) x2.globalAlpha = .35; if (p.shadow > 0) x2.globalAlpha = .4; if (p.dash > 0) for (let k = 1; k < 4; k++) { x2.globalAlpha = .4 - k * .1; spr(heroSprite(p.i, 'run1'), p.x - 22 - p.face * k * 12, y, fl); x2.globalAlpha = 1; }
  spr(heroSprite(p.i, pose), p.x - 22, y, fl); x2.globalAlpha = 1;
  if (G.shield > 0) { glow(p.x, p.y - 22, 34, '#c792ff', .5 + Math.sin(T * 8) * .15); for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283 + T * 2; R(p.x + Math.cos(a) * 27, p.y - 22 + Math.sin(a) * 29, 2, 2, '#f0dcff'); } }
}
function drawWorld() {
  const L = G.L, P = G.P, th = THEMES[G.lv], pal = th.g, b = G.boss, oy0 = vh - (GY + (LAND.matches ? 58 : 74)), alto = yo() >= 0 ? P[yo()].y : Math.min(P[0].y, P[1].y); camY += (Math.max(0, (LAND.matches ? 112 : 96) - (alto + oy0)) - camY) * .1; const oy = oy0 + Math.round(camY);
  let want = Math.max(0, Math.min(L.end - vw, (yo() >= 0 ? P[yo()].x + P[yo()].face * 26 : (P[0].x + P[1].x) / 2 + 14) - vw / 2)); if (b.on && !b.dead) want = (L.boss.x0 + L.boss.x1) / 2 - vw / 2 + Math.max(-45, Math.min(45, yo() >= 0 ? P[yo()].x - (L.boss.x0 + L.boss.x1) / 2 : (P[0].x + P[1].x - L.boss.x0 - L.boss.x1) / 2)); cam += (want - cam) * (yo() >= 0 ? .09 : .13);
  const sh = shake > 0 ? Math.round(Math.sin(T * 70) * shake * 9) : 0, cx = Math.round(cam) + sh; backdrop(G.lv, cx, oy + GY);
  x2.save(); x2.translate(-cx, oy); const vis = (x, m = 90) => x > cx - m && x < cx + vw + m;
  for (const d of L.decs) if (vis(d.x)) { const s = dec(d.k); x2.drawImage(s, Math.round(d.x - s.width / 2), d.y - s.height + 3); }
  // portal
  if (vis(L.portal, 200)) { const px = L.portal; glow(px, GY - 50, 80, '#ffd76a', b.dead ? .8 : .25); for (let a = 0; a <= 16; a++) { const an = Math.PI + a * Math.PI / 16, X = px + Math.cos(an) * 46, Y = GY - 30 + Math.sin(an) * 56; R(X - 6, Y - 6, 13, 13, INK); R(X - 5, Y - 5, 11, 11, a % 2 ? '#ffd76a' : '#fff0a0'); R(X - 5, Y + 3, 11, 3, '#c4862a'); } for (const s of [-1, 1]) { R(px + s * 46 - 6, GY - 32, 13, 32, INK); R(px + s * 46 - 5, GY - 32, 11, 32, '#ffd76a'); } if (b.dead) for (let k = 0; k < 24; k++) { const a = T * 2 + k * .8, r = k * 1.6; R(px + Math.cos(a) * r, GY - 42 + Math.sin(a) * r, 2, 2, k % 2 ? '#fff' : '#8be9fd'); } const col = G.bar >= 6; if (G.e === 2 && !G.reto) { if (col) glow(px + 98, GY - 26, 50, '#ffe9a8', .8); spr(guardSprite(G.lv, col ? 1 : 0), px + 78, GY - 51 - (col && (T * 4 | 0) % 2 ? 5 : 0)); } }
  for (const s of L.solids) if (s.x < cx + vw + 10 && s.x + s.w > cx - 10) tiles(s, pal, cx);
  for (const s of L.spikes) for (let x = s.x; x < s.x + s.w; x += 12) if (vis(x)) x2.drawImage(once('spk' + G.lv, () => mk(14, 18, B => { B.t(7, 1, 5, 16, G.lv === 1 ? '#bfe6ff' : '#5a3a72'); B.r(7, 5, 1, 11, G.lv === 1 ? '#fff' : '#a06bc0'); })), x, GY - 15);
  for (const m of L.beams) if (vis(m.x)) { const c = (G.t + m.p) % 3, on = c < 1.2 && G.freeze <= 0; R(m.x - 12, GY - 5, 24, 6, INK); R(m.x - 10, GY - 5, 20, 4, '#d9a03c'); if (on) { glow(m.x, GY - 60, 40, '#ff4a8a', .5); for (let y = -oy; y < GY - 4; y += 4) { R(m.x - 9, y, 18, 4, '#ff4a8a'); R(m.x - 5 + Math.sin(y + T * 20), y, 10, 4, '#ffc0dc'); } } else if (c > 2.3) { x2.globalAlpha = .5; if ((T * 12 | 0) % 2) R(m.x - 1, -oy, 2, GY + oy, '#ff8cc0'); x2.globalAlpha = 1; } }
  for (const c of L.ice) if (vis(c.x) && c.s < 3) x2.drawImage(once('icc', () => mk(18, 40, B => { for (let j = 0; j < 36; j++) { const w = Math.round(7 * (1 - j / 36)); B.r(9 - w, 1 + j, w * 2 + 1, 1, '#a9dcf7'); B.r(9 - w + 1, 1 + j, Math.max(1, w - 1), 1, '#eafaff'); } })), Math.round(c.x - 9 + (c.s === 1 ? Math.sin(T * 60) * 1.5 : 0)), Math.round(c.y - 40));
  for (const a of L.altars) if (vis(a.x)) { const on = G.check >= a.x; if (on) glow(a.x, GY - 44, 40, '#ffb84a', .7); x2.drawImage(once('alt', () => mk(40, 40, B => { B.r(6, 32, 28, 7, '#9a90b8'); B.r(11, 14, 18, 19, '#cfc8e6'); B.r(24, 14, 5, 19, '#a79dc6'); B.r(5, 8, 30, 7, '#e8e2f8'); B.r(18, 18, 4, 11, '#ffd76a'); B.r(15, 21, 10, 3, '#ffd76a'); })), a.x - 20, GY - 39); if (on) for (let k = 0; k < 5; k++) { const h = 7 + Math.sin(T * 9 + k * 2) * 4; R(a.x - 8 + k * 3.4, GY - 31 - h, 3, h, k % 2 ? '#ffe95a' : '#ff9f43'); } }
  for (const d of L.dyn) {
    if (!vis(d.x, 340)) continue;
    if (d.k === 'gate') { for (const [a, o] of [[d.a, d.pa], [d.b, d.pb]]) { glow(a, GY - 4, 24, '#8be9fd', o ? .9 : .4); R(a - 22, GY - (o ? 3 : 6), 44, 6, INK); R(a - 20, GY - (o ? 2 : 5), 40, 4, o ? '#fff' : '#8be9fd'); if (!o) { const y = GY - 24 + Math.sin(T * 5) * 3; R(a - 4, y, 8, 3, '#8be9fd'); R(a - 2, y + 3, 4, 3, '#8be9fd'); } } R(d.x - 4, -oy, 24, GY + oy, 'rgba(28,18,48,.35)'); for (const [a, o] of [[d.a, d.pa], [d.b, d.pb]]) { const n = Math.abs(a - d.x - 8) / 9 | 0; for (let k = 1; k < n; k++) { const z = (k / n + (o ? T * 1.4 : T * .4)) % 1; R(a + (d.x + 8 - a) * z, GY - 2, 3, 2, o ? '#ffffff' : '#8be9fd'); } } if (!d.open) for (let y = -oy; y < GY; y += 4) { R(d.x, y, 16, 4, ['#a06bff', '#c792ff', '#e8ccff', '#fff', '#e8ccff', '#c792ff'][((y / 4 | 0) + (T * 14 | 0)) % 6 + 0] || '#c792ff'); } R(d.x - 6, GY - 8, 28, 8, INK); R(d.x - 4, GY - 7, 24, 6, '#ffd76a'); }
    if (d.k === 'step') { const l = d.lever; glow(l.x, l.y - 4, 24, '#8be9fd', d.on ? .3 : .8); R(l.x - 20, l.y - 5, 40, 5, INK); R(l.x - 18, l.y - 4, 36, 3, d.on ? '#7ee081' : '#8be9fd'); if (d.on) { glow(d.x + 23, d.y + 6, 34, '#8be9fd', .5); R(d.x, d.y, d.w, d.h, INK); R(d.x + 2, d.y + 2, d.w - 4, d.h - 4, '#8be9fd'); R(d.x + 2, d.y + 2, d.w - 4, 3, '#fff'); } else { x2.globalAlpha = .3; R(d.x, d.y, d.w, d.h, '#8be9fd'); x2.globalAlpha = 1; } }
    if (d.k === 'rock' && d.hp) x2.drawImage(once('rock', () => mk(60, 164, B => { const Q = rnd(5); for (let k = 0; k < 9; k++) B.e(14 + Q() * 30, 152 - k * 17, 17, 14, k % 2 ? '#8b8098' : '#a096ad'); for (let k = 0; k < 9; k++) { B.e(12 + Q() * 26, 146 - k * 17, 8, 4, '#c3bbd0'); B.r(20 + Q() * 24, 154 - k * 17, 8, 2, '#5f566e'); } B.l(32, 60, 26, 76, 2, INK); B.l(26, 76, 36, 88, 2, INK); B.l(36, 88, 28, 104, 2, INK); })), Math.round(d.x - 8), GY - 162);
    if (d.k === 'lift' || d.k === 'duo') { glow(d.x + d.w / 2, d.y + 8, 46, '#ffd76a', .35); R(d.x, d.y, d.w, 16, INK); R(d.x + 2, d.y + 2, d.w - 4, 12, '#d99a2c'); R(d.x + 2, d.y + 2, d.w - 4, 4, '#fff0a0'); for (let k = 8; k < d.w - 8; k += 12) R(d.x + k, d.y + 8, 5, 3, '#8a5a1c'); if (d.k === 'duo') for (const o of [26, 66]) { R(d.x + o, d.y - 2, 14, 3, '#ff8cc0'); } }
    if (d.k === 'crumb') { const gone = d.t > 1; if (!gone || d.t > 2.2) { x2.globalAlpha = gone ? .4 : 1; const o = d.t > 0 && !gone ? Math.sin(T * 50) * 1.5 : 0; tiles({ x: d.x + o, y: d.y, w: d.w, h: 14, one: 1 }, pal, cx); R(d.x + 2 + o, d.y + 9, d.w - 4, 3, pal[4]); R(d.x + o, d.y + 12, d.w, 2, INK); for (const q of [12, 26, 37]) R(d.x + q + o, d.y + 5, 1, 8, INK); x2.globalAlpha = 1; } else if (d.t < 1.7) for (let k = 0; k < 4; k++) R(d.x + 4 + k * 12, d.y + (d.t - 1) * 260 + k * 5, 9, 9, pal[3]); }
    if (d.k === 'bouncy') { const q = d.t > 0 ? 5 : Math.sin(T * 4) * 1; const s = once('bnc', () => mk(64, 34, B => { for (const [a, b, r] of [[14, 20, 11], [32, 16, 15], [50, 20, 11]]) B.e(a, b, r, r * .8, '#ffffff'); B.r(12, 22, 42, 8, '#ffd0ec'); B.r(25, 17, 3, 4, INK); B.r(37, 17, 3, 4, INK); B.r(29, 23, 7, 2, '#ff7ba8'); })); x2.drawImage(s, Math.round(d.x - 6), Math.round(d.y - 9 + q), 64, Math.round(34 - q)); }
    if (d.k === 'bar') { x2.globalAlpha = d.t < 2 && (T * 8 | 0) % 2 ? .5 : 1; glow(d.x + 17, d.y + 22, 44, '#f5a3ff', .6); R(d.x, d.y, d.w, d.h, INK); R(d.x + 2, d.y + 2, d.w - 4, d.h - 4, '#e6b3ff'); R(d.x + 2, d.y + 2, d.w - 4, 4, '#fff'); R(d.x + 15, d.y + 9, 4, 28, '#fff6c0'); R(d.x + 8, d.y + 17, 18, 4, '#fff6c0'); x2.globalAlpha = 1; }
  }
  for (const d of L.dyn) if (d.k === 'viento' && vis(d.x)) { x2.globalAlpha = .16; R(d.x, d.y, d.w, d.h, '#ffffff'); x2.globalAlpha = .75; for (let k = 0; k < 16; k++) { const z = (T * (.5 + k % 3 * .16) + k * .37) % 1, y = d.y + d.h * (1 - z), x = d.x + 6 + (k * 23) % (d.w - 12) + Math.sin(z * 9 + k) * 3; R(x, y, 2, 9, k % 3 ? '#ffffff' : '#bfe6ff'); } x2.globalAlpha = 1; R(d.x - 2, GY - 4, d.w + 4, 4, INK); R(d.x, GY - 3, d.w, 2, '#bfe6ff'); }
  for (const q of L.items) if (!q.got && vis(q.x)) { const y = q.y + Math.sin(T * 3 + q.x) * 3; glow(q.x, y, 24, GUIA[G.lv].c, .7); x2.drawImage(itemSprite(G.lv), Math.round(q.x - 9), Math.round(y - 10)); }
  for (const q of L.kit) if (!V.kit.includes(q.id) && vis(q.x)) { const y = q.y + Math.sin(T * 2) * 3; glow(q.x, y, 26, '#ffd0e6', .6); x2.drawImage(once('nubita', () => mk(40, 18, B => { for (const [a, b, z] of [[10, 10, 7], [20, 8, 8], [30, 10, 7]]) B.e(a, b, z, z * .7, '#ffffff'); }, { line: 0 })), Math.round(q.x - 20), Math.round(y + 4)); drawKit(q.id, q.x, y + 10, Math.sin(T) > 0, 0); for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283 + T * .5; R(q.x + Math.cos(a) * 23, y + 2 + Math.sin(a) * 21, 2, 2, k % 2 ? '#ffd0e6' : '#ffffff'); } }
  if (L.guia && vis(L.guia)) { if (G.done) glow(L.guia, GY - 26, 46, '#ffe9a8', .7); spr(guardSprite(G.lv, G.done), L.guia - 20, GY - 51 - (G.done && (T * 3 | 0) % 2 ? 3 : 0)); }
  // animales por rescatar
  for (const c of L.cages) if (vis(c.x) && !c.free) { const q = PETS[c.id]; glow(c.x, GY - 26, 50, q.c, .5 + Math.sin(T * 3) * .15); drawPet(c.id, c.x, GY - 6, (T | 0) % 4 > 1, 0, 0); R(c.x - 32, GY - 58, 64, 6, INK); R(c.x - 31, GY - 57, 62, 4, '#8a7ab0'); R(c.x - 32, GY - 7, 64, 7, INK); R(c.x - 31, GY - 6, 62, 5, '#6a5a90'); for (let k = 0; k < 6; k++) { R(c.x - 30 + k * 11.4, GY - 53, 3, 47, INK); R(c.x - 29 + k * 11.4, GY - 53, 1, 47, '#a89ad0'); } R(c.x - 26, GY - 68, 52, 6, INK); R(c.x - 25, GY - 67, 50 * Math.min(1, c.t / 1.3), 4, q.c); }
  for (const f of L.fruits) if (!f.off && vis(f.x)) { const y = f.y + Math.sin(T * 3 + f.x) * 3, c = PETS[KPETS[G.lv][f.t]].c; glow(f.x, y, 18, c, .55); x2.drawImage(fruitSprite(c), Math.round(f.x - 9), Math.round(y - 11)); }
  for (const f of G.loose) if (f.t > 1.5 || (T * 10 | 0) % 2) x2.drawImage(fruitSprite('#ff6b81'), Math.round(f.x - 9), Math.round(f.y - 10));
  for (const q of L.gems) if (!q.got && vis(q.x)) { if (q.h && G.light <= 0 && !G.fuse) { if (Math.sin(T * 2) > .6) { R(q.x - 3, q.y, 7, 1, '#fff'); R(q.x, q.y - 3, 1, 7, '#fff'); } } else { glow(q.x, q.y, 28, '#ffe95a', .8); x2.drawImage(gemSprite(), Math.round(q.x - 10), Math.round(q.y - 10 + Math.sin(T * 3) * 3)); } }
  for (const f of L.foes) if (f.dead <= 0 && vis(f.x)) { const s = foeSprite(f.k, G.freeze > 0 ? 0 : (T * (f.k === 'fly' ? 8 : 5) | 0) % 2, G.freeze > 0 ? '#7fb8ea' : BOSS[G.lv].c); if (f.k === 'walk') { x2.globalAlpha = .3; R(f.x - 12, GY - 1, 24, 2, INK); x2.globalAlpha = 1; } spr(s, f.x - 18, f.y - 33, f.d < 0); }
  // jefe
  if (!b.dead && vis(b.x, 120)) { glow(b.x, b.y - 44, 80, BOSS[G.lv].c2, .45); if (b.inv > 0 && (T * 14 | 0) % 2) x2.globalAlpha = .4; const s = bossSprite(G.lv, G.freeze > 0 || b.inv > .8 ? 2 : b.st === 'tell' ? 1 : (T * 3 | 0) % 2), j = b.st === 'tell' ? Math.sin(T * 60) * 2 : 0; spr(s, b.x - 46 + j, b.y - 87, G.P[b.tg].x < b.x); if (G.freeze > 0) { x2.globalAlpha = .35; R(b.x - 40, b.y - 84, 80, 84, '#bfe6ff'); } x2.globalAlpha = 1; if (b.on && !b.inv > 0) { } }
  for (const s of G.shots) { if (s.k === 'sword') { glow(s.x, s.y, 30, '#8be9fd', .8); spr(swordSprite(), s.x - 20, s.y - 8, s.vx < 0); } else if (s.k === 'wave') { for (let k = 0; k < 4; k++) R(s.x - 8 + k * 4, GY - 6 - (k % 2) * 7 - Math.sin(T * 20 + k) * 2, 4, 12, k % 2 ? BOSS[G.lv].c2 : '#ff4a6e'); } else { glow(s.x, s.y, 18, '#ff4a6e', .7); x2.drawImage(once('orbb', () => mk(16, 16, B => { B.e(8, 8, 6, 6, '#5a1a4a'); B.e(7, 7, 3, 3, '#ff4a6e'); })), Math.round(s.x - 8), Math.round(s.y - 8)); } }
  for (const p of P) if (!p.down && !(p.shadow > 0)) aura(p.i, heroPose(p), p.x, p.y - saltito(), p.n / HP, p.pet, { fl: p.face < 0, max: G.fuse > 0 || G.win > .5, piso: p.on ? 1 : 0 });
  // compañeros que siguen a cada uno
  for (const p of P) if (p.pet != null) { const t = p.tr[0] || [p.x, p.y, p.face, 1], mv = Math.abs(p.vx) > 15 || !p.on, tx = t[0] - (mv ? 0 : p.face * 26), k = p.px === undefined || Math.abs(p.px - tx) > 200 ? 1 : .25; p.px = (p.px ?? tx) + (tx - (p.px ?? tx)) * k; p.py = (p.py ?? t[1]) + (t[1] - (p.py ?? t[1])) * (mv ? 1 : .3); if (PETS[p.pet].cd && p.cd > 0) { } drawPet(p.pet, p.px, p.py, p.face < 0, mv || Math.abs(p.px - tx) > 3, p.idle); }
  // fusión: león y paloma
  const mxx = (P[0].x + P[1].x) / 2, my = (P[0].y + P[1].y) / 2;
  if (G.fuse > 0 || G.win > .8) { const e = G.win ? 1 : Math.min(1, G.fuse, (G.fmax - G.fuse) * 2); glow(mxx, my - 74, 110, '#ffc04a', .45 * e); x2.globalAlpha = .85 * e; spr(lionSprite(), mxx - 48, my - 138 + Math.sin(T * 2) * 3); x2.globalAlpha = 1; const a = T * 1.6; glow(mxx + Math.cos(a) * 62, my - 104 + Math.sin(a * 2) * 12, 26, '#dfe9ff', .8); spr(doveSprite((T * 8 | 0) % 2), mxx + Math.cos(a) * 62 - 20, my - 120 + Math.sin(a * 2) * 12, Math.sin(a) > 0); }
  else if (near(95) && !P.some(p => p.down)) for (let k = 0; k < 9; k++) { const t = (k / 9 + T * .22) % 1, X = P[0].x + (P[1].x - P[0].x) * t, Y = P[0].y + (P[1].y - P[0].y) * t - 56 - Math.sin(t * 3.14) * 16; if (k % 3 === 0) { R(X - 3, Y - 2, 3, 3, '#ff6b81'); R(X + 1, Y - 2, 3, 3, '#ff6b81'); R(X - 2, Y + 1, 5, 1, '#ff6b81'); R(X - 1, Y + 2, 3, 1, '#ff6b81'); } else R(X, Y, 1, 1, '#ffe29a'); }
  for (const p of P.slice().sort((a, c) => c.down - a.down)) drawHero(p);
  for (const p of G.parts) if (!p.s) R(p.x, p.y, p.t > .4 ? 3 : 2, p.t > .4 ? 3 : 2, p.c);
  x2.restore();
  // oscuridad
  const ex = yo() >= 0 ? P[yo()].x : mxx, dk = L.darks.find(d => ex > d.x0 - 40 && ex < d.x1 + 20); G.dk = (G.dk || 0) + ((dk ? 1 : 0) - (G.dk || 0)) * .06;
  if (G.dk > .02) { const D = once('dark', () => canvas(8, 8)); if (D.width !== vw || D.height !== vh) { D.width = vw; D.height = vh; } const x = D.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, vw, vh); x.fillStyle = `rgba(8,5,24,${.93 * G.dk})`; x.fillRect(0, 0, vw, vh); x.globalCompositeOperation = 'destination-out'; const hole = (a, c, r) => { for (const [q, al] of [[1, .35], [.8, .5], [.6, 1]]) { x.globalAlpha = al; x.beginPath(); x.arc(a - cx, c + oy, r * q, 0, 7); x.fill(); } x.globalAlpha = 1; }; const li = G.light > 0 || G.fuse > 0; for (const p of P) hole(p.x, p.y - 20, li ? 210 : 62); for (const f of L.fruits) if (!f.off && vis(f.x)) hole(f.x, f.y, 16); x2.drawImage(D, 0, 0); }
  weather(th.w, cx); return { cx, oy };
}
const PF = '"Press Start 2P",monospace';
function txt(t, x, y, s, c, al = 'left') { g.font = s + 'px ' + PF; g.textAlign = al; g.fillStyle = '#0d0a24'; for (const [a, b] of [[1, 1], [-1, 0], [1, 0], [0, -1], [0, 2]]) g.fillText(t, x + a, y + b); g.fillStyle = c; g.fillText(t, x, y); }
function meter(x, y, w, v, c, h = 7) { g.fillStyle = '#0d0a24'; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = '#3a2f70'; g.fillRect(x, y, w, h); g.fillStyle = c; g.fillRect(x, y, w * Math.max(0, Math.min(1, v)), h); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x, y, w * Math.max(0, Math.min(1, v)), 2); }
function hudPausa(W, H) {
  if (paused()) { g.fillStyle = 'rgba(9,6,28,.72)'; g.fillRect(0, H * .4, W, 78); txt(NET.menu && NET.peer ? NAMES[1 - NET.me] + ' fue al menú' : NET.st === 'dentro' ? 'Esperando a ' + NAMES[1 - NET.me] + '...' : 'Reconectando...', W / 2, H * .4 + 34, 10, '#ffe95a', 'center'); txt('La partida está en pausa', W / 2, H * .4 + 56, 7, '#fff', 'center'); }
}
function hud(cx, oy) {
  const r0 = devicePixelRatio || 1, r = r0 * Math.max(1, Math.min(1.8, cv.width / r0 / 860, cv.height / r0 / 520)), W = cv.width / r, H = cv.height / r, k = K / r; g.setTransform(r, 0, 0, r, 0, 0); g.imageSmoothingEnabled = false;
  const gd = g.createLinearGradient(0, 0, 0, 92); gd.addColorStop(0, 'rgba(9,6,28,.85)'); gd.addColorStop(1, 'rgba(9,6,28,0)'); g.fillStyle = gd; g.fillRect(0, 0, W, 92);
  for (const p of G.P) { const right = p.i, x = right ? W - 10 : 10; txt(NAMES[p.i], x, 18, 8, right ? '#ffb0d6' : '#a9c4ff', right ? 'right' : 'left'); const sep = HP > 5 && W < 400 ? 16 : 19; for (let q = 0; q < HP; q++) { const s = fruitSprite(q < p.n ? right ? '#ff6fa8' : '#6ea0ff' : '#3a2f58'); g.globalAlpha = q < p.n ? 1 : .55; g.drawImage(s, right ? W - 28 - q * sep : 8 + q * sep, 23, 18, 20); } g.globalAlpha = 1; }
  txt(G.reto ? 'RETO ' + (G.t | 0) + ' s' : 'Etapa ' + (G.e + 1) + '/3', W / 2, 17, 7, '#ffd76a', 'center'); for (let q = 0; q < 3; q++) { g.globalAlpha = q < G.gems ? 1 : .3; g.drawImage(gemSprite(), W / 2 - 29 + q * 20, 23, 18, 18); } g.globalAlpha = 1;
  const w = Math.min(190, (W - 50) / 4), gx = q => q < 2 || W < 830 ? 10 + q * (w + 10) : W - (4 - q) * (w + 10); [['Amor', G.love / 100, '#ff6b81'], ['Paz', G.peace / 100, '#8be9fd'], ...(G.reto ? [] : KPETS[G.lv].map((id, i) => [PETS[id].f, G.meters[i] / NEED, PETS[id].c]))].forEach(([n, v, c], q) => { const x = gx(q); txt(n, x, 58, 6, v >= 1 ? '#fff6a0' : '#fff'); meter(x, 63, w, v, c); });
  const S = (x, y) => [(x - cx) * k, (y + oy) * k], b = G.boss;
  for (const p of G.P) { if (p.down) { const [a, c] = S(p.x, p.y - 56); txt(Math.ceil(p.down) + '', a, c - 12, 12, '#ff8a9a', 'center'); meter(a - 24, c - 8, 48, p.down / D_().down, '#ff4a6e', 5); } const [a, c] = S(p.x, 0); if (a < 0 || a > W) { const m = Math.round(Math.abs(p.x - G.P[1 - p.i].x) / 20) + ' m', l = a < 0; txt(l ? '◀' : '▶', l ? 14 : W - 14, 130, 14, p.i ? '#ff8cc0' : '#7fa8ff', 'center'); txt(NAMES[p.i] + ' ' + m, l ? 28 : W - 28, 128, 7, '#fff', l ? 'left' : 'right'); } }
  hudPausa(W, H);
  for (const d of G.L.dyn) if (d.k === 'gate') for (const [x, q] of [[d.a, d.pa], [d.b, d.pb]]) { const [a, e] = S(x, GY - 34); if (!q && a > 0 && a < W) txt('PISA', a, e, 7, '#8be9fd', 'center'); }
  if (SOLO.on && SOLO.stay) { const p = G.P[1 - SOLO.me], [a, e] = S(p.x, p.y - 62); txt('Espera aquí', a, e, 7, '#ffe95a', 'center'); }
  for (const c of G.L.cages) { const [a, e] = S(c.x, GY - 76); if (a > -40 && a < W + 40 && (!c.free || (c.at && G.t - c.at < 3))) txt(PETS[c.id].n, a, e, 8, PETS[c.id].c, 'center'); }
  if (G.L.guia) { const [a, e] = S(G.L.guia, GY - 62), f = G.L.items.filter(q => !q.got).length; if (a > -50 && a < W + 50) txt(G.done ? GUIA[G.lv].n : GUIA[G.lv].n + ' ' + (NITEM - f) + '/' + NITEM, a, e, 7, GUIA[G.lv].c, 'center'); }
  if (G.e === 2 && !G.reto && b.dead) { const [a, e] = S(G.L.portal + 98, GY - 70); txt(GUIA[G.lv].n, a, e - 6, 7, '#ffe95a', 'center'); meter(a - 26, e, 52, G.bar / 6, '#ffe95a', 6); }
  for (const p of G.parts) if (p.s) { const [a, c] = S(p.x, p.y); txt(p.s, a, c, 7, p.c, 'center'); }
  if (b.on && !b.dead) { txt(BOSS[G.lv].n, W / 2, 90, 9, '#ff8a9a', 'center'); meter(W * .2, 96, W * .6, b.hp / b.max, '#ff3b62', 9); const t = G.P[b.tg], o = G.P[1 - b.tg], [a, c] = S(t.x, t.y - 62); txt('¡distrae!', a, c, 7, '#ff8a9a', 'center'); if (!o.down && b.inv <= 0) { const [e, f] = S(b.x, b.y - 98 + Math.sin(T * 7) * 4); txt('▼', e, f, 14, o.i ? '#ff8cc0' : '#7fa8ff', 'center'); const [m, n] = S(o.x, o.y - 62); txt('¡salta!', m, n, 7, '#b8ffb0', 'center'); } }
  if (G.fuse > 0) { txt('Fusión', W / 2, 92, 12, '#ffe95a', 'center'); meter(W * .3, 98, W * .4, G.fuse / G.fmax, '#ffd76a', 8); }
  if (G.t < 3.2) { g.globalAlpha = Math.min(1, 3.2 - G.t); txt(G.reto ? 'Reto del día' : 'Reino ' + (G.lv + 1) + ' · Etapa ' + (G.e + 1), W / 2, H * .36, 10, '#fff', 'center'); txt(THEMES[G.lv].n, W / 2, H * .36 + 24, Math.min(14, W / THEMES[G.lv].n.length * .85), '#ffd76a', 'center'); g.globalAlpha = 1; }
  if (G.win > 1.5) txt(G.reto ? '¡RETO CUMPLIDO!' : G.e < 2 ? '¡ETAPA SUPERADA!' : '¡REINO BENDECIDO!', W / 2, H * .34, 15, '#ffe95a', 'center');
  if (G.fade) { g.fillStyle = `rgba(9,6,28,${1 - Math.abs(G.fade - .8) / .8})`; g.fillRect(0, 0, W, H); }
}

/* ---------- el reino propio ---------- */
function homeInit() { home = V.pets.map((id, k) => ({ id, x: 40 + k * 71 % 420, d: k % 2 ? 1 : -1, t: k, mv: k % 2, idle: 0 })); }
function stepHome(dt) { if (scene) scene.t += dt; for (const a of home || []) { a.t -= dt; if (a.t < 0) { a.mv = !a.mv; a.t = 2 + Math.random() * 5; a.idle = 0; if (Math.random() < .5) a.d *= -1; } if (a.mv) { a.x += a.d * 32 * dt; if (a.x < 20) a.d = 1; if (a.x > vw - 20) a.d = -1; } else a.idle += dt; } }
// el suelo queda justo sobre los botones, para que ellos y sus mascotas siempre se vean
const pisoHome = () => { const c = box.className === 'home' && box.querySelector('.col'), H = cv.clientHeight || 1, y = c && c.offsetHeight ? c.offsetTop / H * vh - 34 : vh * (PORTA ? vh > vw ? .74 : .76 : vh > vw ? .5 : .67); return Math.round(Math.max(118, Math.min(vh - 60, y))) - GY; };
function drawHome() {
  const si = SKY[V.sky][2], pal = THEMES[GND[V.ground][2]].g, oy = pisoHome(); backdrop(si, T * 3, oy + GY); x2.save(); x2.translate(0, oy); if (PORTA) drawPortada(oy);
  const D = V.lug.length ? 0 : V.deco; if (V.lug.length) pintaLugar(X => X > -70 && X < vw + 70, vw / 2 - 750); const put = (k, x) => { const s = dec(k); x2.drawImage(s, Math.round(x - s.width / 2), GY - s.height + 3); };
  if (D === 3 || D === 5) { put('casa', vw * .16); put('casa', vw * .86); } if (D === 2 || D === 5) { put('arbol', vw * .3); put('arbol', vw * .97); if (D === 2) put('arbol', vw * .06); } if (D === 4 || D === 5) { glow(vw * .72, GY - 30, 44, '#8be9fd', .4); put('fuente', vw * .72); }
  { const t = groundTex(pal); for (let y = GY + 240; y + oy < vh; y += 80) for (let x = 0; x < vw; x += 64) x2.drawImage(t, x, y); x2.globalAlpha = .25; R(0, GY + 240, vw, Math.max(0, vh - oy - GY - 240), INK); x2.globalAlpha = 1; } tiles({ x: -10, y: GY, w: vw + 20, h: 240 }, pal, 0); if (D === 1 || D === 5 || D === 2) for (let k = 0; k < 11; k++) put(k % 3 ? 'flor' : 'flor2', 12 + k * vw / 10);
  for (const a of home || []) drawPet(a.id, a.x, GY + (a.id % 3) * 7, a.d < 0, a.mv, a.idle, T * .8);
  const c = vw / 2; for (const i of [0, 1]) { x2.globalAlpha = .3; R(c - 34 + i * 40, GY + 15, 24, 2, INK); x2.globalAlpha = 1; aura(i, 'idle' + ((T * 2 + i * .5 | 0) % 2), c - 21 + i * 40, GY + 17, 1, auraDe(i), { fl: i === 1 }); spr(heroSprite(i, 'idle' + ((T * 2 + i * .5 | 0) % 2)), c - 43 + i * 40, GY - 34, i === 1); }
  const hy = GY - 48 + Math.sin(T * 3) * 2; R(c - 5, hy, 4, 4, '#ff6b81'); R(c + 1, hy, 4, 4, '#ff6b81'); R(c - 4, hy + 4, 8, 2, '#ff6b81'); R(c - 2, hy + 6, 4, 2, '#ff6b81'); x2.restore(); weather(THEMES[si].w, 0); if (PORTA?.on && PORTA.t < .7) { x2.globalAlpha = (1 - PORTA.t / .7) * .85; R(0, 0, vw, vh, '#fff6d8'); x2.globalAlpha = 1; }
}
function draw() {
  sizeNow(); x2.imageSmoothingEnabled = false; let v; if (scene) drawIntro(); else if (mode === 'casa') v = drawCasa(); else if (mode === 'viaje') v = drawViaje(); else if (mode === 'home') drawHome(); else if (G) v = drawWorld();
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(lo, 0, 0, vw * K, vh * K); if (mode === 'play' && v) hud(v.cx, v.oy); else if (mode === 'casa' && v) hudCasa(v.cx, v.oy); else if (mode === 'viaje' && v) hudViaje(v.cx, v.oy); drawVivas();
}

/* ---------- pantallas ---------- */
const el = (t, x, c, p) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; (p || box).append(e); return e; };
const btn = (t, f, c, p) => { const b = el('button', t, c, p); b.type = 'button'; b.onclick = () => { audio(); sfx('click'); f(); }; return b; };
const st = (n, big, p) => { const s = el('div', '★'.repeat(n) + '☆'.repeat(3 - n), 'st' + (big ? ' big' : ''), p); s.setAttribute('aria-label', n + ' de 3 estrellas'); return s; };
function show(cls) { scene = null; if (CASA?.solo != null) { CASA = null; mode = 'home'; } box.innerHTML = ''; box.className = cls || ''; box.style.display = cls === 'home' || cls === 'intro' || cls === 'ficha' ? 'flex' : 'block'; screen = ''; stopVoice(); box.style.background = ''; box.scrollTop = 0; for (const k in keys) keys[k] = false; }
function homeScreen() {
  if (mode === 'play' && !G.win) suspende(); else if (mode === 'viaje') saleV(); else if (mode === 'end') ev('inicio'); stopVoice(); mode = 'home'; closePick(); mainEl.className = 'menu'; homeInit(); music(3, 0); show('home');
  const a = el('div'); el('div', 'LUZ DEL REY', 'logo', a); el('h1', V.name, '', a); el('div', 'Nivel espiritual ' + nivel() + ' · ★ ' + total() + '/15', 'sub', a);
  if (NET.on) el('div', NET.st !== 'dentro' ? 'Conectando...' : NET.peer ? '● ' + NAMES[1 - NET.me] + (hold && !NET.menu && enCurso() ? ' te espera en la partida' : ' está en línea') : '○ Esperando a ' + NAMES[1 - NET.me], 'sub red', a);
  const c = el('div', '', 'col'), pd = pendiente(); const vj = pendV(); if (pd) btn(rotulo(pd), continuar, 'go sigue', c); if (vj) btn('CONTINUAR: ' + MUNDOS[vj.w].n, continuaV, 'go sigue', c); if (ONLINE && !NET.on) btn('JUGAR A DISTANCIA', roomScreen, pd ? '' : 'go', c); if (NET.on) btn(pd ? 'Elegir otro reino' : 'JUGAR', () => NET.peer ? mapScreen() : roomScreen(), pd ? '' : 'go', c); else { const j = el('div', '', 'two jg', c); btn('JUGAR SOLO', soloScreen, 'go solo', j); btn(PC.matches ? 'De a dos en este equipo' : 'De a dos aquí', () => { SOLO.on = false; mapScreen(); }, 'par', j); }
  const x = el('div', '', 'two jg', c); btn('Expediciones', viajesScreen, 'viajes', x); btn('Mi reino', entrarCasa, 'reino', x);
  const t = el('div', '', 'seis', c); if (NET.on) btn('Sala ' + NET.code, roomScreen, '', t); btn(V.reto.d === hoy() ? 'Reto del día ✓' : 'Reto del día', retoScreen, '', t); btn('Personalizar', custom, '', t); btn('Mis mascotas', album, '', t); btn('Cómo jugar', help, '', t);
  btn('Opciones', openOpc, '', t); if (t.children.length === 5) t.classList.add('cinco');
  pieHome(c);
}
function soloScreen() { show(); el('h2', 'Jugar solo'); const c = el('div', '', 'col'); el('p', '¿A quién mueves tú? El juego mueve a tu pareja: te sigue, coopera y te rescata.', '', c); const w = el('div', '', 'two', c); NAMES.forEach((n, i) => { const b = btn('', () => { SOLO.on = true; SOLO.me = i; mapScreen(); }, 'who', w); b.append(portrait(i)); el('div', n, '', b); }); el('p', '¡Ven! lo llama a tu lado, ¡Espera! lo deja quieto y ¡Salta! lo hace saltar.', '', c); btn('Volver', homeScreen, '', c); }
/* ---------- computador ---------- */
const PC = matchMedia('(hover:hover) and (pointer:fine) and (min-width:900px)');
function fullScreen(solo) { const d = document; try { if (d.fullscreenElement) { if (!solo) d.exitFullscreen(); } else d.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.catch(() => {}); } catch (e) {} }
// Horizontal en el teléfono: basta girarlo; el botón lo fuerza donde el navegador lo permite.
const TOUCH = matchMedia('(pointer:coarse)');
async function rotate() {
  const d = document, giro = () => { const t = 'Gira tu teléfono para verlo en horizontal.'; if (mode === 'play') say(t); else { const b = $('girar'); if (b) b.textContent = 'Gira tu teléfono'; } };
  if (LAND.matches) { try { window.screen.orientation?.unlock?.(); } catch (e) {} if (d.fullscreenElement) await d.exitFullscreen().catch(() => {}); return; }
  try { if (!d.fullscreenElement) await d.documentElement.requestFullscreen({ navigationUI: 'hide' }); await window.screen.orientation.lock('landscape'); } catch (e) { giro(); }
}
let screen = '';
LAND.addEventListener?.('change', () => { if (PICK.open && $('girar')) openOpc(); });
function roomChanged() { if (mode === 'home' && box.className === 'home') homeScreen(); else if (screen === 'sala') roomScreen(); if (mode === 'home') homeInit(); }
const link = () => location.origin + '/s/' + NET.code;
function roomScreen(code) {
  show(); screen = 'sala'; el('h2', 'Jugar en línea'); const c = el('div', '', 'col'); code = typeof code === 'string' ? code : '';
  if (NET.st === 'llena') el('p', 'Esa sala ya tiene dos jugadores.', '', c); if (NET.st === 'otro') el('p', 'La sala se abrió en otra pestaña o teléfono.', '', c);
  if (NET.on) {
    el('p', 'Sala', '', c); el('div', NET.code, 'code', c); const w = el('div', '', 'two', c); NAMES.forEach((n, i) => { const d = el('div', '', 'who', w), on = i === NET.me ? NET.st === 'dentro' : NET.peer; d.append(portrait(i, !on)); el('div', n, '', d); el('div', i === NET.me ? on ? 'Tú' : 'Conectando...' : on ? 'En línea' : 'Esperando...', on ? 'si' : 'no', d); });
    if (NET.st !== 'dentro' && NET.try > 2) el('p', 'No se pudo conectar. Puede que esta red bloquee las partidas en vivo: prueba con datos móviles u otro navegador.', '', c);
    if (NET.peer) { el('p', '¡Ya están conectados!', '', c); { const pd = pendiente(); if (pd) btn(rotulo(pd), continuar, 'go sigue', c); btn('ELEGIR REINO', mapScreen, pd ? '' : 'go', c); } } else {
      el('p', 'Mándale el enlace a ' + NAMES[1 - NET.me] + '. Al abrirlo entra directo a esta sala.', '', c); const a = el('a', 'INVITAR POR WHATSAPP', 'wa', c); a.href = 'https://wa.me/?text=' + encodeURIComponent('¡Ven a jugar conmigo a Luz del Rey! ' + link()); a.target = '_blank'; a.rel = 'noopener';
      const b = btn('Copiar enlace', () => navigator.clipboard.writeText(link()).then(() => { b.textContent = '¡Copiado!'; }, () => { b.textContent = link(); }), '', c); }
    btn('Salir de la sala', () => { leave(); homeScreen(); }, '', c);
  } else {
    let who = +(store.get('ldr-who') ?? 0); el('p', '¿Quién eres?', '', c); const w = el('div', '', 'two', c); NAMES.forEach((n, i) => { const b = btn('', () => { who = i; [...w.children].forEach((e, k) => e.setAttribute('aria-pressed', k === i)); }, 'who', w); b.append(portrait(i)); el('div', n, '', b); b.setAttribute('aria-pressed', who === i); });
    const go = k => { NET.st = 'conectando'; connect(k, who); roomScreen(); };
    if (code) { el('p', 'Te invitaron a la sala ' + code, '', c); btn('ENTRAR', () => go(code), 'go', c); }
    btn('CREAR SALA', () => go(newCode()), code ? '' : 'go', c); el('h3', 'O escribe un código', '', c); const i = el('input', '', '', c); i.maxLength = 6; i.placeholder = 'ABC234'; i.autocapitalize = 'characters'; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Código de la sala'); i.oninput = () => { i.value = i.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); }; const e = btn('Unirme', () => { if (/^[A-HJ-NP-Z2-9]{6}$/.test(i.value)) go(i.value); else e.textContent = 'Revisa el código'; }, '', c);
  }
  btn('Volver', homeScreen, '', c);
}
function portrait(i, off) { const k = canvas(44, 54); k.getContext('2d').drawImage(heroSprite(i, off ? 'down' : 'idle0'), 0, 0); if (off) k.className = 'off'; return k; }
function mapScreen() {
  if (NET.on && !NET.peer) return roomScreen(); show(); el('h2', 'Elijan un reino'); const c = el('div', '', 'col');
  THEMES.forEach((t, i) => { const b = btn('', () => V.et[i] ? stageScreen(i) : juega(i, 0), 'map', c), k = canvas(96, 60), x = k.getContext('2d'); b.disabled = i >= V.open; x.drawImage(skyTex(t.sky, 200), 0, 0, 64, 200, 0, 0, 96, 60); layers(i).forEach(([l]) => x.drawImage(l, 180, 60, 260, 270, 0, 0, 96, 72)); b.append(k); const d = el('div', i < V.open ? t.n : 'Bendigan el reino anterior', '', b); if (i < V.open) { st(V.stars[i], 0, d); el('small', V.stars[i] ? 'Bendecido' : 'Etapa ' + (V.et[i] + 1) + ' de 3', '', d); } });
  btn('Volver', homeScreen, '', c);
}
const juega = (lv, e) => { if (PC.matches) fullScreen(1); startMatch(lv, e); };
function stageScreen(lv) { show(); el('h2', THEMES[lv].n); const c = el('div', '', 'col'); ['Rescate de ' + PETS[KPETS[lv][0]].n, 'La misión de ' + GUIA[lv].n, 'Contra ' + BOSS[lv].n].forEach((n, e) => { const b = btn('Etapa ' + (e + 1) + ': ' + n + (V.gem[lv] >> e & 1 ? ' ★' : ''), () => juega(lv, e), e === V.et[lv] ? 'go' : '', c); b.style.fontSize = '9px'; b.disabled = e > V.et[lv]; }); el('p', 'Hay una estrella escondida en cada etapa.', '', c); btn('Volver', mapScreen, '', c); }
function custom() { mode = 'home'; show(); box.style.background = 'rgba(9,6,28,.72)'; el('h2', 'Mi reino'); el('p', 'Tienen ★ ' + total() + '. Cada estrella abre algo nuevo.'); const c = el('div', '', 'col'); const i = el('input', '', '', c); i.value = V.name; i.maxLength = 18; i.setAttribute('aria-label', 'Nombre del reino'); i.oninput = () => { V.name = i.value; save(); }; for (const [n, k, L] of [['Cielo', 'sky', SKY], ['Suelo', 'ground', GND], ['Adornos', 'deco', DECO]]) { el('h3', n, '', c); const r = el('div', '', 'two', c); L.forEach((o, q) => { const lock = total() < o[1], b = btn(lock ? '★ ' + o[1] : o[0], () => { V[k] = q; save(); [...r.children].forEach((e, m) => e.setAttribute('aria-pressed', m === q)); }, '', r); b.disabled = lock; b.setAttribute('aria-pressed', V[k] === q); }); } elegirAura(c); if (ONLINE) { el('h3', 'Progreso', '', c); el('p', '', '', c).id = 'nube'; el('div', '', 'code chica', c).id = 'clave'; el('p', 'Con este código recuperas tu progreso en otro teléfono. No lo compartas.', '', c); const k = el('input', '', '', c); k.maxLength = 10; k.placeholder = 'Tengo un código'; k.autocomplete = 'off'; k.setAttribute('aria-label', 'Código de progreso'); k.oninput = () => { k.value = k.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); }; const rb = btn('Recuperar progreso', async () => { if (!/^[A-HJ-NP-Z2-9]{10}$/.test(k.value)) { rb.textContent = 'Revisa el código'; return; } rb.textContent = 'Buscando...'; try { if (await recoverV(k.value)) custom(); else rb.textContent = 'Ese código no existe'; } catch (e) { rb.textContent = 'Sin conexión, intenta de nuevo'; } }, '', c); nubeLabel(); } btn('LISTO', () => { V.name = V.name.trim() || 'Nuestro Reino'; save(); box.style.background = ''; homeScreen(); }, 'go', c); }
function album() { show(); el('h2', 'Mis mascotas'); const c = el('div', '', 'col'); PETS.forEach((q, i) => { const has = V.pets.includes(i), d = has ? btn('', () => ficha(i), 'card toca2', c) : el('div', '', 'card', c), k = has ? petViva(i) : canvas(46, 38); if (!has) { k.getContext('2d').drawImage(petSprite(i, 'sit'), 0, 0); k.className = 'off'; } d.append(k); const t = el('div', '', '', d), n = el('div', q.n, '', t); n.style.color = q.c; el('p', has ? latidos(i) + ' ' + (HIJOS.includes(i) ? 'Hijo de Aurora. ' : i === 0 ? 'Mamá de Serafiel, Sariel, Querubiel y Jofiel. ' : '') + q.f + ' · ' + q.p + '. ' + q.d : 'Espera en ' + THEMES[KPETS.findIndex(z => z.includes(i))].n + '.', '', t); }); el('h3', 'Recuerdos de los hijos de Aurora: ' + V.kit.length + ' de 4', '', c); HIJOS.forEach((id, k) => { const has = V.kit.includes(k), abre = has && V.pets.includes(id), d = abre ? btn('', () => { ficha(id); pasoFicha(4); }, 'card toca2', c) : el('div', '', 'card', c), q = canvas(46, 38); q.getContext('2d').drawImage(kitSprite(k, 0), 10, 14); if (!has) q.className = 'off'; d.append(q); const t = el('div', '', '', d), n = el('div', PETS[id].n + ' de bebé', '', t); n.style.color = PETS[id].c; el('p', has ? RECUERDO[k] : 'Su recuerdo está en ' + LUGAR[k] + ', muy alto. Se escucha un maullido.', '', t); }); if (V.fin) btn('Ver el final otra vez', verFinal, '', c); btn('Volver', homeScreen, '', c); }
const RULES = ['Esta es una aventura para dos. Cada uno mueve a su personaje, y nadie puede ganar solo.', 'Los frutos son su vida. Se gastan con el tiempo, y los malos los roban.', 'Pueden darse frutos estando cerca. Si tu pareja queda sin fuerzas, tienes quince segundos para darle uno y levantarla.', 'Súbanse uno a la cabeza del otro para llegar más alto.', 'Para liberar a una mascota, pónganse los dos junto a su jaula. Cada mascota les da un poder.', 'Con el botón Cambiar mascota eligen quién los acompaña.', 'La columna de luz violeta es un portal: uno se queda sobre la placa celeste y el otro cruza.', 'Permanezcan juntos para cargar el amor y la paz. Cuando se llenan, aparece la fusión, y vuelan por diez segundos con el León y la Paloma.', 'El jefe mira a uno de los dos. Ese lo distrae, y el otro le salta encima.', 'Cada reino tiene tres etapas: rescatar a una mascota, ayudar al guardián, y vencer al jefe.', 'Al final, los dos llenos, den fruto al guardián hasta completar su barra. Así bendicen a otro reino.', 'El viento de luz los levanta: entren en la columna blanca para subir.', 'El aura muestra su fuerza: brilla con todos los frutos, y se apaga y enrojece al perderlos. La mascota elegida le da su color, y con el aura plena su poder descansa menos.', 'En las Expediciones comparten un vehículo: uno maneja y el otro alumbra. La luz abre pasos y vuelve amigas a las criaturas. En cada posta cambian de puesto.', 'En su reino pueden acariciar, alimentar y vestir a las mascotas, y llenarlo de adornos. Con más amistad, su poder descansa menos.'];
function help() {
  show(); el('h2', 'Cómo jugar'); const c = el('div', '', 'col'); botonLee(c); const ps = RULES.map((t, i) => el('p', i + 1 + '. ' + t, 'regla', c)); LEE.ps = ps; btn('Ver otra vez la introducción', () => intro(() => { homeScreen(); help(); }), '', c);
  if (matchMedia('(pointer:fine)').matches) el('p', 'Teclado: ' + (yo() >= 0 ? 'A D o flechas para moverte, W o ↑ saltar, S dar, Q poder, E cambiar.' : 'A D W, S dar, Q poder, E cambiar. Flechas, ↓ dar, guion poder, punto cambiar.') + ' Espacio: fusión. F: pantalla completa.', '', c);
  btn('Volver', homeScreen, 'go', c);
}
/* ---------- apertura ---------- */
// La apertura se muestra al comenzar la partida; no se repite entre un reino y el siguiente.
// En línea la ven los dos, y el reino parte cuando ambos la terminaron o saltaron.
let vista = false; const INI = { lv: null, yo: false, otro: false };
/** k: escena que se muestra antes (0 la apertura, 1 a 4 la de cada reino); null si no hay */
function startMatch(lv, e = 0, k) {
  k ??= !vista ? 0 : lv && !e && !V.et[lv] && !V.stars[lv] ? lv : null; if (k == null) return newGame(lv, e);
  if (!NET.on) return intro(() => { vista = true; newGame(lv, e); }, k); ev('apertura', lv, e, k); openingNet(lv, e, k);
}
function openingNet(lv, e = 0, k = 0) { Object.assign(INI, { lv, e, yo: false, otro: false }); intro(() => { INI.yo = true; ev('listo'); openingGo(); }, k); }
function openingGo() {
  if (INI.lv == null || !INI.yo) return; if (INI.otro) { if (NET.host) { const lv = INI.lv; NET.rx = false; newGame(lv, INI.e); } return; }
  show(); const c = el('div', '', 'col'); el('h2', 'Todo listo', '', c); el('p', 'Esperando a que ' + NAMES[1 - NET.me] + ' termine de escuchar...', '', c); btn('Volver', () => { INI.lv = null; ev('cancela'); homeScreen(); }, '', c);
}
function openingStop() { if (INI.lv == null) return; INI.lv = null; stopVoice(); homeScreen(); }
function intro(next, k = 0) {
  if (mode === 'play' && !G.win) { hold = true; guardaFoto(); } mode = 'home'; mainEl.className = 'menu'; audio(); show('intro'); closePick(); scene = { t: 0, i: -1, k }; music(NARR, 0);
  const t = el('p', '', 'verso'), end = () => { if (!scene) return; scene = null; stopVoice(); next(); };
  t.setAttribute('aria-live', 'polite'); btn('Saltar', end, 'salta');
  narrate(i => { if (scene) scene.i = i; t.classList.remove('ve'); void t.offsetWidth; t.textContent = i < 0 ? '' : ESC[k].txt[i]; t.classList.add('ve'); }, end, k);
}
function drawIntro() {
  if (scene.k) return drawEscena();
  const S = scene, base = vh - 96, oy = base - GY, li = Math.min(1, S.t / 7), fin = S.i >= 8 ? 1 : 0, c = vw / 2, ly = base - Math.min(250, vh * (LAND.matches ? .5 : .42)); S.g = (S.g || 0) + (fin - (S.g || 0)) * .02;
  backdrop(4, T * 2, base); x2.globalAlpha = .62 * (1 - li * .55); R(0, 0, vw, vh, '#050312'); x2.globalAlpha = 1;
  // rayos y resplandor de lo alto
  x2.save(); x2.globalCompositeOperation = 'lighter'; for (let k = 0; k < 9; k++) { const a = Math.PI / 2 + (k - 4) * .2 + Math.sin(T * .25 + k) * .05, w = 9 + k % 3 * 6; x2.globalAlpha = (.05 + .035 * Math.sin(T * .8 + k * 2)) * li; x2.fillStyle = '#ffdf8a'; for (let q = 40; q < 420; q += 5) x2.fillRect(Math.round(c + Math.cos(a) * q - w * q / 260), Math.round(ly + Math.sin(a) * q), Math.max(2, Math.round(w * q / 130)), 5); } x2.restore();
  glow(c, ly, 150, '#ffc95a', (.45 + .1 * Math.sin(T * 1.3)) * li); glow(c, ly, 90, '#fff0b8', .55 * li);
  x2.globalAlpha = Math.max(0, Math.min(.94, (S.t - 2) / 6)); spr(lionSprite(1), c - 48, ly - 48 + Math.sin(T * .9) * 3); x2.globalAlpha = 1;
  x2.save(); x2.translate(0, oy); tiles({ x: -10, y: GY, w: vw + 20, h: 260 }, THEMES[4].g, 0);
  // los guardianes llegan cuando la voz los nombra
  if (S.i >= 1) { S.p = (S.p || 0) + 1 / 60; [0, 9, 3, 4, 7, 6, 1, 5, 8, 2].forEach((id, k) => { const sd = k % 2 ? 1 : -1, home_ = c + sd * (52 + (k >> 1) * 25), p = Math.min(1, Math.max(0, S.p - k * .25) / 1.6), x = home_ + sd * (1 - p) * 190; drawPet(id, x, GY + (k % 3) * 6, sd > 0, p < 1, 0); }); }
  for (const i of [0, 1]) { const x = c - 18 + i * 36; glow(x, GY - 20, 40, '#ffe08a', .25 * li + S.g * .4); if (S.i === 5) { const w = wingSprite([0, 1, 2, 1][(T * 7 | 0) % 4]); spr(w, x - 31, GY - 52 - Math.sin(T * 2) * 4 - 12); spr(w, x + 1, GY - 52 - Math.sin(T * 2) * 4 - 12, 1); } spr(heroSprite(i, 'idle' + ((T * 2 + i * .5 | 0) % 2)), x - 22, GY - 51 - (S.i === 5 ? 12 + Math.sin(T * 2) * 4 : 0), i === 1); }
  x2.restore(); if (S.i >= 5) { const a = T * .8; spr(doveSprite((T * 7 | 0) % 2), c + Math.cos(a) * 74 - 20, ly + 34 + Math.sin(a * 2) * 12, Math.sin(a) > 0); }
  weather('spark', 0); if (S.g > .02) { x2.globalAlpha = S.g * .25; R(0, 0, vw, vh, '#fff3c4'); x2.globalAlpha = 1; }
}
/** Escenas entre reinos: la pareja avanza por el reino que viene. La 5 es el final, con todos en casa. */
function drawEscena() {
  const S = scene, fin = S.k === 5, ti = fin ? SKY[V.sky][2] : S.k, base = vh - 96, oy = base - GY, c = vw / 2, a_ = Math.min(1, S.t / 2), ly = base - Math.min(240, vh * (LAND.matches ? .5 : .42)), cx = fin ? T * 2 : S.t * 46; backdrop(ti, cx, base);
  glow(c, ly, 140, '#ffc95a', .5 * a_); glow(c, ly, 80, '#fff0b8', .5 * a_); x2.globalAlpha = Math.min(.92, S.t / 3); spr(lionSprite(1), c - 48, ly - 48 + Math.sin(T * .9) * 3); x2.globalAlpha = 1;
  if (!fin) { x2.globalAlpha = .5 * Math.min(1, S.t / 5); spr(bossSprite(S.k, (T * 2 | 0) % 2), vw - 74, base - 86, 1); x2.globalAlpha = 1; }
  x2.save(); x2.translate(-Math.round(fin ? 0 : cx), oy); tiles({ x: -20, y: GY, w: vw + 60 + cx, h: 260 }, THEMES[ti].g, fin ? 0 : cx); x2.restore(); x2.save(); x2.translate(0, oy);
  const pets = fin ? [0, 9, 3, 4, 7, 6, 1, 5, 8, 2] : V.pets; if (fin) [0, 1, 2, 3, 4].forEach((q, n) => { const X = c + (n - 2) * Math.min(64, vw / 5.6); glow(X, GY - 34, 30, '#ffe9a8', .4 * a_); x2.globalAlpha = Math.max(0, Math.min(1, S.t - 13 - n * .5)); spr(guardSprite(q, 1), X - 20, GY - 60); x2.globalAlpha = 1; });
  pets.forEach((id, k) => { const sd = k % 2 ? 1 : -1, X = fin ? c + sd * (46 + (k >> 1) * 26) : c - 50 - k * 27; drawPet(id, X, GY + (k % 3) * 5 + (fin ? 6 : 0), fin && sd > 0, !fin, fin ? 0 : 0); });
  for (const i of [0, 1]) { const X = c - 18 + i * 36, w = fin && S.i >= 3; if (w) { const z = wingSprite([0, 1, 2, 1][(T * 6 | 0) % 4]); spr(z, X - 31, GY - 60); spr(z, X + 1, GY - 60, 1); } glow(X, GY - 20, 36, '#ffe08a', .35); spr(heroSprite(i, fin ? S.i >= 4 && (T * 3 | 0) % 2 ? 'joy' : 'idle0' : 'run' + ((T * 9 + i * 3 | 0) % 6)), X - 22, GY - 51 - (w ? 8 : 0), fin && i === 1); }
  x2.restore(); if (fin) { const a = T * .8; spr(doveSprite((T * 7 | 0) % 2), c + Math.cos(a) * 74 - 20, ly + 34 + Math.sin(a * 2) * 12, Math.sin(a) > 0); } weather(fin ? 'spark' : THEMES[ti].w, cx);
  R(0, 0, vw, Math.max(0, 60 * (1 - a_)), '#050312'); x2.globalAlpha = 1 - a_; R(0, 0, vw, vh, '#050312'); x2.globalAlpha = .45; R(0, 0, vw, 86, '#0d0a24'); x2.globalAlpha = 1;
}
const verFinal = () => intro(() => { V.fin = 1; save(); homeScreen(); }, 5);
function results() { if (G.reto) return retoFin(); closePick(); borraFoto(); hold = false; mode = 'end'; music(FIN); [0, 1, 2].forEach(k => setTimeout(() => { if (mode === 'end') sfx(k < s ? 'estrella' : 'noestrella', k); }, 350 + k * 420)); const i = G.lv, s = 1 + (G.gemb === 7 ? 1 : 0) + (G.downs === 0 ? 1 : 0), was = V.stars[i], tot0 = total(); V.stars[i] = Math.max(was, s); V.open = Math.max(V.open, Math.min(5, i + 2)); if (!V.guard.includes(i)) V.guard.push(i); save(); show(); el('h2', '¡Reino bendecido!'); st(s, 1); el('p', '★ ' + GUIA[i].n + ' y su reino vuelven a dar fruto'); el('p', (G.gemb === 7 ? '★' : '☆') + ' Estrellas ocultas: ' + G.gems + ' de 3'); el('p', (G.downs === 0 ? '★' : '☆') + (G.downs ? ' Quedaron sin fuerzas ' + G.downs + (G.downs > 1 ? ' veces' : ' vez') : ' Nadie quedó sin fuerzas')); const neu = [...SKY, ...GND, ...DECO].filter(o => o[1] > tot0 && o[1] <= total()); if (neu.length) el('p', 'Nuevo para su reino: ' + neu.map(o => o[0]).join(', ') + '.'); if (i === 4 && !was) el('p', 'Los cinco reinos volvieron a dar fruto. Gracias por permanecer juntos.'); const c = el('div', '', 'col'); if (i < 4) btn('SIGUIENTE REINO', () => startMatch(i + 1, 0, i + 1), 'go', c); else btn('VER EL FINAL', verFinal, 'go', c); btn('Ir a mi reino', () => { homeScreen(); entrarCasa(); }, '', c); btn('Repetir', () => newGame(i), '', c); btn('Inicio', homeScreen, '', c); }

/* ---------- controles ---------- */
// Táctil: en cada evento se recalcula qué botones están bajo los dedos que siguen en pantalla.
// Así, si el teléfono pierde un aviso de "dedo levantado", el siguiente toque lo corrige y nada queda trabado.
const pad = $('pad'), dedos = {};
const botones = () => [...pad.querySelectorAll('[data-k]')].map(b => [b, b.getBoundingClientRect()]).filter(q => q[1].width);
function bajo(x, y, L) { let m = null, d = 1e9; for (const [b, r] of L) { const e = b.dataset.k[1] === 'j' ? 26 : 9, dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), q = Math.hypot(dx, dy); if (q <= e && q < d) { d = q; m = b; } } return m; }
function tocar(e) {
  if (!jugable() || PICK.open) { for (const k in dedos) { dedos[k].classList.remove('on'); delete dedos[k]; } return; }
  const L = botones(), vivos = {}, nuevos = e.type === 'touchstart' ? [...e.changedTouches].map(t => t.identifier) : [];
  for (const t of e.touches) {
    const enPad = pad.contains(t.target), enCv = t.target === cv; if (!enPad && !enCv || t.target.closest?.('.cam,#voz')) continue; let b = bajo(t.clientX, t.clientY, L); const antes = dedos[t.identifier], fijo = antes && !antes.classList.contains('mv');
    if (fijo) b = antes; else if (!b && antes) b = antes.dataset.k[1] === 'j' ? antes : null; // el salto no se suelta si el dedo se corre
    if (!b && enCv && yo() >= 0 && LAND.matches && t.clientX > innerWidth * .5 && (nuevos.includes(t.identifier) || antes)) b = pad.querySelector('[data-k="' + yo() + 'j"]');
    if (antes && b && antes !== b && antes.closest('.p') !== b.closest('.p')) b = antes; if (b) vivos[t.identifier] = b;
  }
  const on = new Set(Object.values(vivos)); for (const [b] of L) if (!on.has(b)) { b.classList.remove('on'); if (keys[b.dataset.k]) press(b.dataset.k, false); }
  for (const id of nuevos) if (vivos[id]) press(vivos[id].dataset.k, false); // un toque nuevo siempre cuenta
  for (const b of on) { b.classList.add('on'); press(b.dataset.k, true); } for (const k in dedos) delete dedos[k]; Object.assign(dedos, vivos);
}
for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) addEventListener(n, e => { if (e.cancelable && jugable() && !PICK.open && (e.target === cv || pad.contains(e.target) && !e.target.closest('.cam,#voz'))) e.preventDefault(); tocar(e); }, { passive: false });
// ratón y lápiz
const raton = {}; pad.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; const b = e.target.closest('[data-k]'); if (b) { e.preventDefault(); raton[e.pointerId] = b; b.classList.add('on'); press(b.dataset.k, true); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { const b = raton[e.pointerId]; if (b) { delete raton[e.pointerId]; b.classList.remove('on'); press(b.dataset.k, false); } });
pad.addEventListener('contextmenu', e => e.preventDefault()); cv.addEventListener('contextmenu', e => e.preventDefault());
document.querySelectorAll('.cam').forEach((b, i) => { b.onclick = () => mode === 'casa' ? menuLlamar() : mode === 'viaje' ? elegirV(i) : openPick(i); }); $('elige').onclick = closePick;
const MAP = { KeyA: '0l', KeyD: '0r', KeyW: '0j', KeyS: '0d', KeyQ: '0p', ArrowLeft: '1l', ArrowRight: '1r', ArrowUp: '1j', ArrowDown: '1d', Minus: '1p', Slash: '1p' };
addEventListener('keydown', e => { if (!jugable()) return; if (PICK.open && e.code !== 'Escape' && e.code !== 'KeyP') return; audio(); const k = MAP[e.code], quien = mode === 'casa' ? CASA.me : yo(); if (k) { e.preventDefault(); press(quien >= 0 ? quien + k[1] : k, true); } if (e.repeat) return; if (mode === 'casa') { if (e.code === 'KeyE') menuLlamar(); if (e.code === 'Escape' || e.code === 'KeyP') PICK.open ? closePick() : openOpc(); if (e.code === 'KeyF') fullScreen(); return; } if (mode === 'viaje') { if (e.code === 'KeyE') elegirV(Math.max(0, yo())); if (e.code === 'Escape' || e.code === 'KeyP') PICK.open ? closePick() : openOpc(); if (e.code === 'KeyF') fullScreen(); if (e.code === 'Space') { e.preventDefault(); juntosV(Math.max(0, yo())); } return; } if (e.code === 'KeyE') swapPet(Math.max(0, yo())); if (e.code === 'Period') swapPet(yo() >= 0 ? yo() : 1); if (e.code === 'Escape' || e.code === 'KeyP') PICK.open ? closePick() : openOpc(); if (e.code === 'KeyF') fullScreen(); if (e.code === 'Space') { e.preventDefault(); fuse(); } });
addEventListener('keyup', e => { const k = MAP[e.code]; const quien = mode === 'casa' ? CASA.me : yo(); if (k) press(quien >= 0 ? quien + k[1] : k, false); }); addEventListener('blur', () => { for (const k in keys) press(k, false); });
$('fus').onclick = fuse; $('bHome').onclick = () => { audio(); if (!(G && G.win && mode === 'play') && !(VJ?.fin && mode === 'viaje')) homeScreen(); }; $('bOpc').onclick = () => { audio(); PICK.open ? closePick() : openOpc(); };

document.querySelectorAll('#voz button').forEach((b, n) => { b.onclick = () => { if (mode !== 'play') return; if (NET.on) { cheer(NET.me, n); ev('saludo', n); } else if (SOLO.on) { cheer(SOLO.me, n); const o = 1 - SOLO.me; if (n === 0) { SOLO.stay = 0; SOLO.call = 1; } if (n === 1) { SOLO.stay = 1; say(NAMES[o] + ' se queda ahí. Toca ¡Ven! para que te siga.'); } if (n === 2) { press(o + 'j', true); SOLO.hop = .38; } if (n === 3) setTimeout(() => cheer(o, 3), 500); } }; });
const arranca = () => { homeScreen(); const m = location.pathname.match(/^\/s\/([A-HJ-NP-Z2-9]{6})$/), s = store.get('ldr-sala'); if (ONLINE && m && m[1] !== s) roomScreen(m[1]); else if (ONLINE && s) connect(s, +(store.get('ldr-who') ?? 0)); pullV(); };
/* ---------- portada ---------- */
// El navegador no deja sonar nada hasta el primer toque: ese toque despierta la escena y su melodía, y recién ahí aparece «Comenzar».
let PORTA = null; const conLogo = () => !!document.querySelector('#carga:not(.fuera)');
// Citas breves de la Reina-Valera 1960 ® © Sociedades Bíblicas en América Latina, 1960; renovado © Sociedades Bíblicas Unidas, 1988.
// En cada visita empieza por una distinta.
const PALABRA = [
  ['He aquí que el León de la tribu de Judá, la raíz de David, ha vencido…', 'Apocalipsis 5:5 · RVR1960'],
  ['Levántate, resplandece; porque ha venido tu luz, y la gloria de Jehová ha nacido sobre ti.', 'Isaías 60:1 · RVR1960'],
  ['Jehová es mi luz y mi salvación; ¿de quién temeré? Jehová es la fortaleza de mi vida; ¿de quién he de atemorizarme?', 'Salmos 27:1 · RVR1960'],
  ['Yo soy la luz del mundo; el que me sigue, no andará en tinieblas, sino que tendrá la luz de la vida.', 'Juan 8:12 · RVR1960'],
  ['Mira que te mando que te esfuerces y seas valiente; no temas ni desmayes, porque Jehová tu Dios estará contigo en dondequiera que vayas.', 'Josué 1:9 · RVR1960'],
];
function escribe(d) { // máquina de escribir: lo que falta ya ocupa su lugar, así las palabras no saltan de línea
  let n = 0; try { n = (+localStorage.palabra || 0) % PALABRA.length; } catch (e) {}
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, va = () => {
    if (!d.isConnected) return; const [txt, cita] = PALABRA[n]; n = (n + 1) % PALABRA.length; try { localStorage.palabra = n; } catch (e) {}
    d.innerHTML = ''; d.className = 'palabra'; d.setAttribute('aria-label', txt + ' ' + cita); const t = el('div', '', 'txt', d), a = el('span', '', '', t), c = el('i', '', '', t), b = el('span', txt, 'falta', t), q = el('div', cita, 'cita', d); t.ariaHidden = q.ariaHidden = 'true'; let k = 0;
    const tecla = () => {
      if (!d.isConnected) return; k = quieto ? txt.length : k + 1; a.textContent = txt.slice(0, k); b.textContent = txt.slice(k);
      if (k < txt.length) return setTimeout(tecla, /[,;:?…]/.test(txt[k - 1]) ? 320 : 58);
      d.classList.add('lista'); setTimeout(() => { d.classList.add('sale'); setTimeout(va, 800); }, 9000); // queda para leerse y sigue el próximo
    }; tecla();
  }; va();
}
function portada() {
  mainEl.className = 'menu'; homeInit(); show('home'); PORTA = { on: 0, t: 0 }; music(PORTADA); pista(PORTADA).catch(() => {}); const a = el('div', '', 'porta'); el('div', 'UNA AVENTURA PARA DOS', 'logo', a); el('h1', 'Luz del Rey', '', a); const v = el('div', '', 'palabra', a); const b = el('div', '', 'pie'), t = el('button', PC.matches ? 'HAZ CLIC EN LA PANTALLA' : 'TOCA LA PANTALLA', 'toca', b); t.type = 'button';
  const fin = () => { removeEventListener('keydown', toque); removeEventListener('click', toque); }, vive = () => {
    if (!PORTA || PORTA.on) return; PORTA.on = 1; PORTA.t = 0; box.classList.add('viva'); setTimeout(() => escribe(v), 1500); b.innerHTML = ''; const c = btn('COMENZAR', () => { fin(); PORTA = null; arranca(); }, 'go entra', b); setTimeout(() => c.isConnected && PC.matches && c.focus(), 1400);
  }, toque = e => { if (!PORTA) return fin(); if (conLogo()) return audio(); if (PORTA.on || e.type === 'keydown' && ['Tab', 'Shift'].includes(e.key)) return; audio(); e.preventDefault?.(); vive(); setTimeout(() => sfx('portada'), 120); };
  addEventListener('click', toque); addEventListener('keydown', toque);
  // si el teléfono ya permite sonido (por ejemplo, instalado como app), parte sola
  try { audio(); const sola = () => { if (conLogo()) setTimeout(sola, 100); else if (SND.ctx?.state === 'running') vive(); }; setTimeout(sola, 700); } catch (e) {}
}
/** Luz, León y Paloma de la portada, detrás de la pareja */
function drawPortada(oy) {
  const P = PORTA; P.t += 1 / 60; const e = P.on ? Math.min(1, P.t / 2.6) : 0, c = vw / 2, alto = Math.min(150, GY + oy - 150), y = GY - 60 - Math.max(48, alto * .62) + (vw > vh ? 26 : 0);
  x2.globalAlpha = .55 * (1 - e); if (e < 1) R(-10, -oy, vw + 20, GY + oy, '#070418'); x2.globalAlpha = 1; if (!e) return;
  x2.save(); x2.globalCompositeOperation = 'lighter'; x2.fillStyle = '#ffdf8a'; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283 + P.t * .07, w = .07 + .03 * Math.sin(P.t + k * 2), L = Math.hypot(vw, vh) * .8; x2.globalAlpha = (.07 + .05 * Math.sin(P.t * .9 + k * 1.7)) * e; x2.beginPath(); x2.moveTo(c, y); x2.lineTo(c + Math.cos(a - w) * L, y + Math.sin(a - w) * L); x2.lineTo(c + Math.cos(a + w) * L, y + Math.sin(a + w) * L); x2.fill(); } x2.restore();
  glow(c, y, 150, '#ffc04a', (.55 + .1 * Math.sin(P.t * 2)) * e); glow(c, y, 84, '#fff0b8', .5 * e); x2.globalAlpha = Math.max(0, Math.min(.96, (P.t - .5) / 1.6)); spr(lionSprite(1), c - 48, y - 48 + Math.sin(P.t * 1.1) * 3); x2.globalAlpha = 1;
  const f = Math.max(0, Math.min(1, (P.t - 1.4) / 1.4)); if (f) for (const s of [0, 1]) { const a = P.t * .9 + s * Math.PI, X = c + Math.cos(a) * (74 + (1 - f) * 200), Y = y + 6 + Math.sin(a * 2) * 16; glow(X, Y, 24, '#dfe9ff', .7 * f); spr(doveSprite((T * 8 + s | 0) % 2), X - 20, Y - 17, Math.sin(a) > 0); }
  for (let k = 0; k < 46; k++) { const z = (P.t * (.09 + k % 5 * .025) + k * .217) % 1, X = (k * 67 + Math.sin(P.t + k) * 14) % (vw + 20) - 10, Y = GY - z * (GY + oy); x2.globalAlpha = Math.sin(z * Math.PI) * e; R(X, Y, k % 4 ? 2 : 3, k % 4 ? 2 : 3, k % 3 ? '#ffe08a' : '#ffffff'); } x2.globalAlpha = 1;
}
if (window.SIN_PORTADA) arranca(); else portada();
/* ---------- dibujos que el teléfono borró ---------- */
// En segundo plano el sistema puede vaciar los lienzos guardados. Al volver se descartan y se dibujan otra vez;
// además, cada segundo se mira si un cielo guardado (siempre opaco) quedó transparente.
const FIJOS = new Map(), testigo = canvas(1, 1); let oculto = 0;
function rehace() {
  for (const k in cache) delete cache[k]; if (VJ) VJ.L.tr.clear(); vivaF = -1;
  for (const [c, u] of FIJOS) if (c.isConnected) { const i = new Image(); i.onload = () => { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0); }; i.src = u; }
}
function vacios() { const k = Object.keys(cache).find(k => k.startsWith('sky')); if (!k) return false; const x = testigo.getContext('2d', { willReadFrequently: true }); x.clearRect(0, 0, 1, 1); x.drawImage(cache[k], 0, 0, 1, 1, 0, 0, 1, 1); return x.getImageData(0, 0, 1, 1).data[3] < 250; }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { oculto = Date.now(); FIJOS.clear(); for (const c of document.querySelectorAll('#box canvas,#elige canvas')) if (!VIVAS.some(q => q.k === c)) try { FIJOS.set(c, c.toDataURL()); } catch (e) {} }
  else if (Date.now() - oculto > 4000 || vacios()) rehace();
});
addEventListener('pageshow', e => { if (e.persisted) rehace(); }); for (const c of [cv, lo]) c.addEventListener('contextrestored', rehace);
setInterval(() => { if (!document.hidden && vacios()) rehace(); }, 1000);
requestAnimationFrame(() => requestAnimationFrame(() => { const c = $('carga'); if (c) setTimeout(() => { c.classList.add('fuera'); setTimeout(() => c.remove(), 1000); }, Math.max(0, 3000 - (c.firstElementChild.getAnimations?.()[0]?.currentTime ?? performance.now()))); })); // ya hay algo dibujado; el logo alcanza a verse
let last = performance.now(), acc = 0;
function loop(t) { acc += Math.min(.1, (t - last) / 1000); last = t; let n = 0; while (acc > 1 / 60 && n++ < 6) { step(1 / 60); acc -= 1 / 60; } if (n > 6) acc = 0; draw(); if (!window.NOLOOP) requestAnimationFrame(loop); }
requestAnimationFrame(loop);
cargaCuenta();
