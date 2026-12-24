// Partida en línea. Cada teléfono simula a su propio jugador (respuesta inmediata) y recibe al otro.
// El anfitrión manda además una foto del mundo para que jefes, enemigos y barras coincidan.
const NET = { on: false, me: 0, host: true, peer: false, away: false, code: '', st: 'fuera', seq: 0, got: 0, rx: false, ws: null, tp: 0, ts: 0, try: 0, last: 0, heard: 0, menu: false };
const ONLINE = !!document.querySelector('meta[name="en-linea"]');
const mine = p => !NET.on || p.i === NET.me, auth = () => !NET.on || NET.host, paused = () => NET.on && (!NET.peer || NET.away || NET.menu || document.hidden || ((mode === 'play' || mode === 'viaje') && Date.now() - NET.heard > 2500));
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
const newCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(6)); return [...r].map(v => A[v % 32]).join(''); };
const raw = o => { if (NET.ws && NET.ws.readyState === 1) NET.ws.send(JSON.stringify(o)); };
function ev(...a) { if (NET.on && !NET.rx && NET.peer) raw({ k: 'e', q: ++NET.seq, a }); }
const r1 = v => Math.round(v * 10) / 10;

function connect(code, who) {
  leave(1); let id = store.get('ldr-id'); if (!id) { id = crypto.randomUUID(); store.set('ldr-id', id); }
  NET.on = true; SOLO.on = false; NET.code = code; NET.me = who; NET.st = 'conectando'; NET.quit = 0; store.set('ldr-sala', code); store.set('ldr-who', who);
  const ws = NET.ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws/' + code + '?who=' + who + '&id=' + id); NET.last = Date.now();
  ws.onmessage = e => { if (ws !== NET.ws) return; NET.last = Date.now(); if (e.data === 'pong') return; let m; try { m = JSON.parse(e.data); } catch (x) { return; } receive(m); };
  ws.onclose = e => { if (ws !== NET.ws || NET.quit) return; NET.peer = false; if (e.code === 4001 || e.code === 4002) { NET.quit = 1; NET.st = e.code === 4002 ? 'llena' : 'otro'; NET.on = false; if (mode !== 'home') homeScreen(); return roomChanged(); } NET.st = 'reconectando'; roomChanged(); setTimeout(() => { if (ws === NET.ws && !NET.quit) connect(code, NET.me); }, Math.min(8000, 600 * 2 ** NET.try++)); };
}
function leave(keep) { const w = NET.ws; NET.ws = null; if (w) { w.onclose = null; w.close(); } NET.peer = false; if (!keep) { NET.on = false; NET.quit = 1; NET.st = 'fuera'; NET.code = ''; store.set('ldr-sala', ''); if (location.pathname.startsWith('/s/')) history.replaceState(null, '', '/'); } mainEl.classList.toggle('online', false); }
setInterval(() => { if (!NET.on || !NET.ws) return; if (Date.now() - NET.last > 14000 && NET.ws.readyState < 2) { const w = NET.ws; w.onclose({ code: 0 }); w.onclose = null; w.close(); return; } if (NET.ws.readyState === 1) NET.ws.send('ping'); }, 4000);
document.addEventListener('visibilitychange', () => { if (NET.on) raw({ k: 'aus', on: document.hidden }); });

function juntaExtra(o) {
  const mx = (k, n) => { if (Array.isArray(o[k])) V[k] = V[k].map((v, i) => Math.max(v, Math.min(n, +o[k][i] || 0))); }; mx('et', 2); mx('am', 50); mx('exp', 4); if (Array.isArray(o.gem)) V.gem = V.gem.map((v, i) => v | (o.gem[i] & 7));
  for (const [k, n] of [['guard', 5], ['kit', 4]]) if (Array.isArray(o[k])) V[k] = [...new Set([...o[k], ...V[k]])].filter(i => i >= 0 && i < n); if (Array.isArray(o.aura)) V.aura = [0, 1].map(i => +o.aura[i] || 0); if (Array.isArray(o.acc)) V.acc = V.acc.map((v, i) => +o.acc[i] || 0); if (Array.isArray(o.lug)) V.lug = o.lug.slice(0, MAXLUG);
  const a = V.reto, b = o.reto; if (b && b.d) V.reto = a.d === b.d ? { d: a.d, t: a.t && b.t ? Math.min(a.t, b.t) : a.t || b.t, g: Math.max(a.g, b.g), r: Math.max(a.r, b.r) } : b.d > a.d ? { ...b } : a; V.fin = Math.max(V.fin, +o.fin || 0); ordena();
}
function mergeV(o) { if (!o) return; V.stars = V.stars.map((s, i) => Math.max(s, +o.stars?.[i] || 0)); V.pets = [...new Set([...(o.pets || []), ...V.pets])].filter(i => PETS[i]); V.open = Math.max(V.open, +o.open || 1); juntaExtra(o); V.spirit = Math.max(V.spirit, +o.spirit || 1); if (typeof o.name === 'string') V.name = o.name.slice(0, 18); for (const [k, L] of [['sky', SKY], ['ground', GND], ['deco', DECO]]) if (L[o[k]]) V[k] = o[k]; }
/* ---------- progreso personal ---------- */
// Se guarda siempre, con sala o sin ella. 'ldr-pend' recuerda cambios hechos sin internet.
const newKey = () => newCode() + newCode().slice(0, 4), NUBE = { key: store.get('ldr-clave') || '', st: '', t: 0 };
const nube = (o, k = NUBE.key) => fetch('/api/progreso/' + k, o).then(async r => { if (!r.ok) throw 0; return (await r.json()).V; });
const hayAvance = () => total() > 0 || V.pets.length > 0 || V.name !== 'Nuestro Reino';
function syncV() { if (!ONLINE) return; store.set('ldr-pend', '1'); clearTimeout(NUBE.t); NUBE.t = setTimeout(pushV, 700); }
async function pushV() {
  clearTimeout(NUBE.t); if (!ONLINE || !hayAvance()) return; if (!NUBE.key) store.set('ldr-clave', NUBE.key = store.get('ldr-visita') || newKey());
  const enviado = JSON.stringify(V); try { await nube({ method: 'PUT', body: enviado, keepalive: true }); NUBE.st = 'ok'; if (JSON.stringify(V) === enviado) store.set('ldr-pend', ''); } catch (e) { NUBE.st = 'espera'; } nubeLabel();
}
async function pullV() { if (!ONLINE) return; if (store.get('ldr-pend') === '1' || !NUBE.key) return pushV(); try { const v = await nube(); NUBE.st = 'ok'; if (v) { mergeV(v); try { localStorage.setItem('frutos2', JSON.stringify(V)); } catch (e) {} if (mode === 'home' && box.className === 'home') homeScreen(); } } catch (e) { NUBE.st = 'espera'; } }
async function recoverV(k) { const v = await nube({}, k); if (!v) return false; store.set('ldr-clave', NUBE.key = k); mergeV(v); save(); return true; }
function nubeLabel() { const e = $('nube'); if (e) e.textContent = NUBE.st === 'ok' ? '✓ Progreso guardado' : NUBE.key ? 'Sin conexión: se guardará al volver internet.' : 'Se guardará cuando avancen.'; const c = $('clave'); if (c) c.textContent = NUBE.key || '- - -'; }
addEventListener('online', () => { if (store.get('ldr-pend') === '1') pushV(); }); addEventListener('pagehide', () => { if (store.get('ldr-pend') === '1') pushV(); });
const shareV = () => { if (NET.on && !NET.rx) raw({ k: 'reino', V }); };

function receive(m) {
  if (m.k === 'llena') { const w = NET.ws; leave(); NET.st = 'llena'; w.close(); return screen === 'sala' ? roomScreen() : roomChanged(); }
  NET.heard = Date.now();
  if (m.k === 'hola') { NET.try = 0; NET.me = m.who; store.set('ldr-who', m.who); NET.host = m.host; NET.peer = m.peer; NET.away = false; NET.st = 'dentro'; NET.seq = NET.got = 0; NET.rx = true; mergeV(m.V); save(); NET.rx = false; shareV(); if (mode !== 'play' && mode !== 'viaje') vista = false; NET.menu = false; if (hold && enCurso() || VJ?.hold) raw({ k: 'menu', on: true }); return roomChanged(); }
  if (m.k === 'par') { NET.peer = m.on; sfx(m.on ? 'llega' : 'seva'); NET.away = NET.menu = false; NET.seq = NET.got = 0; if (!m.on) openingStop(); else if (mode !== 'play') vista = false; if (!m.on) NET.host = true; else { shareV(); if (!mandaV()) mandaPartida(); } return roomChanged(); }
  if (m.k === 'aus') { NET.away = m.on; return roomChanged(); }
  if (m.k === 'reino') { NET.rx = true; mergeV(m.V); save(); NET.rx = false; if (mode === 'home') homeInit(); if (mode === 'home' && box.className === 'home') homeScreen(); return; }
  if (m.k === 'v' || m.k === 'va') return redV(m); if (m.k === 'vsigue') return recibeV(m);
  if (m.k === 'sigue' || m.k === 'retoma') return m.k === 'retoma' && enCurso() ? undefined : recibePartida(m);
  if (m.k === 'menu') { NET.menu = !!m.on; if ((mode === 'play' || mode === 'viaje') && !m.on) say('¡' + NAMES[1 - NET.me] + ' volvió!'); return roomChanged(); }
  if (m.k === 'casa') { if (CASA && Array.isArray(m.p)) { const antes = CASA.o; CASA.o = { p: m.p, at: performance.now() }; if (!antes && mode === 'casa') { CASA.P[1 - CASA.me].x = m.p[0]; say('¡' + NAMES[1 - NET.me] + ' llegó a su reino!'); sfx('llega'); } } return; }
  if (m.k === 'mimo' || m.k === 'llama') { if (mode === 'casa') m.k === 'mimo' ? mimar(m.id, m.a, 1) : llamar(m.id, 1); return; }
  if (m.k === 'p') return peerState(m.p);
  if (m.k === 's') return !NET.host && snapshot(m);
  if (m.k === 'e') { NET.got = m.q; NET.rx = true; try { EV[m.a[0]]?.(...m.a.slice(1)); } finally { NET.rx = false; } }
}

/* ---------- jugador remoto ---------- */
function peerState(a) { if (!G) return; const p = G.P[1 - NET.me], first = !p.net; p.net = a; p.age = 0; [, , , , p.face, , p.n, p.down, p.inv, p.dash, p.shadow, p.wing, p.idle] = a; if (p.pet !== a[13]) { p.pet = a[13]; p.tr = []; } if (first) { p.x = a[0]; p.y = a[1]; } }
function remoteMove(p, dt, list) {
  p.inv -= dt; p.shadow -= dt; p.dash -= dt; p.wing -= dt; p.idle += dt; if (p.down) p.down = Math.max(.01, p.down - dt); const a = p.net; if (!a) return; p.age += dt; const x0 = p.x, ex = Math.min(.18, p.age), on = a[5];
  const tx = a[0] + a[2] * ex, ty = on ? a[1] : Math.min(a[1] + a[3] * ex + 900 * ex * ex, a[1] + 60); if (Math.hypot(tx - p.x, ty - p.y) > 130) { p.x = tx; p.y = ty; } else { p.x += (tx - p.x) * Math.min(1, dt * 16); p.y += (ty - p.y) * Math.min(1, dt * 18); }
  p.vx = a[2]; p.vy = a[3]; p.ddx = p.x - x0; p.on = null;
  if (on) { const o = G.P[1 - p.i], s = list.find(s => p.x + HW > s.x && p.x - HW < s.x + s.w && Math.abs(p.y - s.y) < 14); if (on === 2 && Math.abs(p.x - o.x) < 22 && Math.abs(p.y - o.y + PH) < 24) { p.on = 'head'; p.y = o.y - PH; } else if (s) { p.on = s; if (s.dy !== undefined) p.y = s.y; } else p.on = { k: 'x' }; }
  p.tr.push([p.x, p.y, p.face, p.on ? 1 : 0]); if (p.tr.length > 22) p.tr.shift();
}
function netTick(dt) {
  if (!NET.on || !NET.peer || !G) return; NET.tp -= dt; NET.ts -= dt; const p = G.P[NET.me];
  if (NET.tp <= 0) { NET.tp = .05; raw({ k: 'p', p: [r1(p.x), r1(p.y), Math.round(p.vx), Math.round(p.vy), p.face, p.on ? p.on === 'head' ? 2 : 1 : 0, p.n, r1(p.down), r1(Math.max(0, p.inv)), r1(Math.max(0, p.dash)), r1(Math.max(0, p.shadow)), r1(Math.max(0, p.wing || 0)), r1(p.idle), p.pet] }); }
  if (NET.host && NET.ts <= 0) { NET.ts = .1; const L = G.L, b = G.boss; raw({ k: 's', q: NET.got, t: r1(G.t * 10) / 10, v: [G.love, G.peace, G.fuse, G.shield, G.freeze, G.light].map(r1), m: G.meters, g: G.gems, d: G.downs, c: G.check, b: [r1(b.x), r1(b.y), Math.round(b.vx), Math.round(b.vy), b.on, r1(b.dead), b.st, r1(b.t), b.tg, r1(b.inv), b.hp, r1(b.sw)], f: L.foes.map(f => [Math.round(f.x), f.d, Math.max(0, Math.round(f.dead))]), r: L.fruits.map(f => Math.ceil(f.off)), j: L.gems.map(q => q.got), z: L.items.map(q => q.got), w: [G.done, G.bar], y: G.dyn0.map(d => d.k === 'duo' ? r1(d.y) : d.k === 'step' ? d.on : d.k === 'crumb' ? r1(d.t) : d.k === 'rock' ? d.hp : 0), i: L.ice.map(c => [Math.round(c.y), c.s, r1(c.t), Math.round(c.v || 0)]), o: G.shots.filter(s => s.k !== 'sword').map(s => [Math.round(s.x), Math.round(s.y), Math.round(s.vx), Math.round(s.vy), s.g, r1(s.t), s.k]) }); }
}
function snapshot(s) {
  if (!G || mode !== 'play' || s.q < NET.seq) return; const L = G.L, b = G.boss, p = G.P[NET.me], e = s.t - G.t; G.t += Math.abs(e) > .4 ? e : e * .15;
  [G.love, G.peace, G.fuse, G.shield, G.freeze, G.light] = s.v; G.meters = s.m; if (s.z) s.z.forEach((a, i) => { if (L.items[i] && a) L.items[i].got = 1; }); if (s.w) { G.done = Math.max(G.done, s.w[0]); G.bar = Math.max(G.bar, s.w[1]); } G.downs = s.d; G.check = s.c;
  const was = b.on; let x, y; [x, y, b.vx, b.vy, b.on, b.dead, b.st, b.t, b.tg, b.inv, b.hp, b.sw] = s.b; b.x += (x - b.x) * (Math.abs(x - b.x) > 60 ? 1 : .5); b.y += (y - b.y) * .6; if (b.on && !was && !b.dead) bossMusic();
  s.f.forEach((a, i) => { const f = L.foes[i]; if (!f) return; f.x += (a[0] - f.x) * (Math.abs(a[0] - f.x) > 40 ? 1 : .4); f.d = a[1]; if (!!a[2] !== f.dead > 0) f.dead = a[2]; });
  s.r.forEach((a, i) => { const f = L.fruits[i]; if (f && Math.abs(f.off - a) > 1.5) f.off = a; }); s.j.forEach((a, i) => { if (L.gems[i]) L.gems[i].got = a; });
  s.y.forEach((a, i) => { const d = G.dyn0[i]; if (!d) return; if (d.k === 'duo') { const dy = (a - d.y) * .5; d.y += dy; if (p.on === d) p.y += dy; } if (d.k === 'step') d.on = a; if (d.k === 'crumb' && Math.abs(d.t - a) > .3) d.t = a; if (d.k === 'rock') d.hp = a; });
  s.i.forEach((a, i) => { const c = L.ice[i]; if (c) [c.y, c.s, c.t, c.v] = a; }); G.shots = G.shots.filter(q => q.k === 'sword').concat(s.o.map(a => ({ x: a[0], y: a[1], vx: a[2], vy: a[3], g: a[4], t: a[5], k: a[6] })));
  if (NET.fresh) { NET.fresh = 0; p.x = p.safe = G.check + 20; p.y = GY; p.inv = 2; G.t = s.t; L.cages.forEach(c => { if (V.pets.includes(c.id)) c.free = 1; }); }
}

/* ---------- lo que hizo el otro ---------- */
const him = () => G.P[1 - NET.me], EV = {
  apertura(lv, e, k) { if (THEMES[lv]) openingNet(lv, e, k); }, gatito(k) { takeKit(k); }, listo() { INI.otro = true; openingGo(); }, cancela() { openingStop(); }, ir(lv, e, o) { if (THEMES[lv]) newGame(lv, e, o); }, item(i) { takeItem(i); }, mision() { cumplida(); }, bendice() { sumaBendicion(him()); }, dif(i) { if (DIF[i]) { G.dif = i; say('Dificultad: ' + DIF[i].n + '.'); } }, inicio() { if (mode === 'end') homeScreen(); },
  dar(mult) { const p = G.P[NET.me]; gotFruit(him(), p, mult); },
  poder(id, x, y, f) { const p = him(); p.x = x; p.y = y; p.face = f; G.cds[id] = descanso(id); usePower(p, id); }, fusion() { startFusion(); },
  foe(i) { const f = G.L.foes[i]; if (f && f.dead <= 0) killFoe(f); }, fruto(i) { takeFruit(him(), i); }, gema(i) { takeGem(i); }, altar(i) { lightAltar(G.L.altars[i]); },
  golpe(i) { hitBoss(G.P[i] || null); }, jaula(i) { freeCage(G.L.cages[i]); }, gana() { win(); }, cae() { G.downs++; sfx('down'); say('¡' + NAMES[1 - NET.me] + ' quedó sin fuerzas! Acércate y dale un fruto.'); }, falla() { fail(); },
  suelta(x, y, f, id) { dropFruit(x, y, f, id); }, toma(id) { G.loose = G.loose.filter(q => q.id !== id); }, bon() { startBoss(); }, saludo(n) { cheer(1 - NET.me, n); }
};
