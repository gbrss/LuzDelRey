// Pausar y retomar una partida. Ir al menú no la termina: queda en memoria (se vuelve al punto exacto)
// y además guardada en el teléfono, por si el sistema cierra la página (se vuelve al último altar).
let hold = false, fotoT = 0;
const modo = () => NET.on ? 'red-' + NET.code : SOLO.on ? 'solo' + SOLO.me : 'dos';
const enCurso = () => !!G && !G.win && (mode === 'play' || hold) && G.modo === modo();
const ranura = m => m.startsWith('red-') ? 'ldr-partida-red' : 'ldr-partida';

function foto() {
  const L = G.L; return { modo: G.modo, lv: G.lv, e: G.e, o: { ...G.o, c: null, dif: G.dif, niv: G.niv }, it: L.items.map(q => q.got), done: G.done, bar: G.bar, t: r1(G.t), check: G.check, m: G.meters, g: L.gems.map(q => q.got ? 1 : 0), d: G.downs, a: [r1(G.love), r1(G.peace)], n: G.P.map(p => p.n), pets: G.P.map(p => p.pet), c: L.cages.map(c => c.free ? 1 : 0), y: G.dyn0.map(d => d.k === 'step' ? d.on : d.k === 'rock' ? d.hp : 0), b: G.boss.dead ? 1 : 0 };
}
const guardaFoto = () => { if (G && !G.win && (mode === 'play' || hold)) store.set(ranura(G.modo), JSON.stringify(foto())); };
const borraFoto = () => store.set(ranura(G.modo), '');
function leeFoto(k) { try { const f = JSON.parse(store.get(k)); return f && THEMES[f.lv] && f.o && Array.isArray(f.m) && Array.isArray(f.y) ? f : null; } catch (e) { return null; } }

/** Lo que se puede continuar desde el menú: { lv, vivo } o null */
function pendiente() {
  if (hold && G && !G.win && (NET.on ? G.modo === modo() : !G.modo.startsWith('red-'))) return { lv: G.lv, e: G.e, reto: G.reto, vivo: true, modo: G.modo };
  const f = leeFoto(NET.on ? 'ldr-partida-red' : 'ldr-partida'); return f && (!NET.on || f.modo === modo()) ? { lv: f.lv, e: f.e, reto: f.o.reto, f, modo: f.modo } : null;
}
/** Rearma una partida desde su foto, con los dos en el último altar */
function rearma(f) {
  const rx = NET.rx; NET.rx = true; newGame(f.lv, f.e, f.o); NET.rx = rx; const L = G.L, b = G.boss;
  G.t = f.t; G.check = f.check; G.meters = f.m.slice(0, 2); G.downs = f.d; [G.love, G.peace] = f.a; L.gems.forEach((q, i) => { q.got = f.g[i] || 0; }); cuentaGemas(); L.items.forEach((q, i) => { q.got = f.it[i] || 0; }); G.done = f.done; G.bar = f.bar;
  L.cages.forEach((c, i) => { if (f.c[i]) c.free = 1; }); G.dyn0.forEach((d, i) => { if (d.k === 'step') d.on = f.y[i]; if (d.k === 'rock') d.hp = f.y[i]; }); if (f.b) { b.dead = 1; b.on = 1; }
  G.P.forEach((p, i) => { p.x = p.safe = G.check + i * 30; p.n = Math.max(2, f.n[i] || 0); p.inv = 2; if (PETS[f.pets[i]]) p.pet = f.pets[i]; }); cam = Math.max(0, G.check - 150); petButtons();
}
function entra() {
  hold = false; screen = ''; scene = null; stopVoice(); for (const k in keys) keys[k] = false; mode = 'play'; mainEl.className = yo() >= 0 ? 'online j' + yo() : ''; box.style.display = 'none'; box.className = '';
  const b = G.boss; if (b.on && !b.dead) music(G.lv, 0, 1); else music(G.lv, THEMES[G.lv].root); petButtons(); sizeNow(); if (NET.on) { NET.heard = Date.now(); raw({ k: 'menu', on: false }); }
  say(NET.on && NET.menu ? NAMES[1 - NET.me] + ' sigue en el menú.' : '¡Sigan donde quedaron!');
}
function continuar() {
  const q = pendiente(); if (!q) return homeScreen(); if (!NET.on) { SOLO.on = q.modo.startsWith('solo'); if (SOLO.on) SOLO.me = +q.modo[4] || 0; }
  if (PC.matches) fullScreen(1); if (!q.vivo) { rearma(q.f); if (NET.on) raw({ k: 'retoma', f: q.f }); } entra();
}
/** Pasa la partida al menú sin terminarla */
function suspende() { hold = true; guardaFoto(); if (NET.on) raw({ k: 'menu', on: true }); }
addEventListener('pagehide', guardaFoto); document.addEventListener('visibilitychange', () => { if (document.hidden) guardaFoto(); });

/* mensajes entre los dos teléfonos */
function mandaPartida() { if (enCurso()) { raw({ k: 'sigue', f: foto(), menu: hold }); if (hold) raw({ k: 'menu', on: true }); } }
function recibePartida(m) {
  if (enCurso() && G.lv === m.f.lv && G.e === m.f.e) { NET.fresh = 1; if (mode === 'play') G.t = m.f.t; return; } // ya la tengo: la foto del anfitrión la pone al día
  if (!THEMES[m.f?.lv]) return; rearma(m.f); if (m.menu) { hold = true; mode = 'home'; homeScreen(); } else entra();
}
const rotulo = p => 'CONTINUAR: ' + (p.reto ? 'Reto del día' : THEMES[p.lv].n + ', etapa ' + (p.e + 1));
