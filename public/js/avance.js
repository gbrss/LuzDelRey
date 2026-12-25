// Dificultad, nivel espiritual, misiones de los guardianes, opciones emergentes y vibración.
const DIF = [
  { n: 'Suave', d: 'Los frutos duran más y los malos van lento.', drain: 80, foe: .75, down: 22, hp: -1, jefe: .85, inv: 2.3 },
  { n: 'Normal', d: 'Como fue pensado.', drain: 45, foe: 1, down: 15, hp: 0, jefe: 1, inv: 1.7 },
  { n: 'Valiente', d: 'Menos tiempo para rescatar y jefes más duros.', drain: 32, foe: 1.25, down: 11, hp: 1, jefe: 1.15, inv: 1.4 }];
const OPC = { mus: 10, fx: 10, voz: 10, vib: true, dif: 1, ctl: 'auto' };
try { if (localStorage.getItem('frutos-snd') === '0') OPC.mus = 0; Object.assign(OPC, JSON.parse(localStorage.getItem('ldr-op') || '{}')); } catch (e) {}
const saveOpc = () => store.set('ldr-op', JSON.stringify(OPC));
const vib = p => { if (OPC.vib && navigator.vibrate && TOUCH.matches) try { navigator.vibrate(p); } catch (e) {} };
const D_ = () => DIF[G?.dif ?? 1];

/* ---------- nivel espiritual ---------- */
// Sube con los frutos llenos (hasta 11), cada guardián bendecido (5) y cada recuerdo de los hijos de Aurora (4) y cada expedición (5).
const nivel = () => V.spirit + V.guard.length + V.kit.length + V.exp.filter(Boolean).length;
const DONES = [[4, 'Un fruto más de vida'], [7, 'La fusión dura 13 segundos'], [10, 'Las mascotas descansan menos'], [13, 'Otro fruto más de vida'], [16, 'La fusión dura 16 segundos'], [20, 'Luz plena: dar fruto nunca te lo quita']];
const vidaMax = n => 5 + (n >= 4) + (n >= 13), fusionMax = n => n >= 16 ? 16 : n >= 7 ? 13 : 10;
const corazones = id => Math.min(5, V.am[id] / 10 | 0);
const descanso = id => PETS[id].cd * ((G?.niv ?? nivel()) >= 10 ? .75 : 1) * (1 - corazones(id) * .06);
Object.defineProperty(window, 'HP', { get: () => G ? G.hp : 5 });
function subio(antes) { const n = nivel(), d = DONES.find(d => d[0] > antes && d[0] <= n); return d ? ' Nuevo don: ' + d[1].toLowerCase() + '.' : ''; }

/* ---------- misiones ---------- */
const GUIA = [
  { n: 'Natán', cosa: 'semillas de luz', c: '#7ee081' }, { n: 'Noa', cosa: 'campanas', c: '#ffd76a' }, { n: 'Eliam', cosa: 'gotas de agua', c: '#8be9fd' },
  { n: 'Abigail', cosa: 'plumas', c: '#ffffff' }, { n: 'Ezra', cosa: 'llaves', c: '#ffb84a' }];
const itemSprite = i => once('it' + i, () => mk(18, 20, B => {
  if (i === 0) { B.e(9, 13, 5, 5, '#b5763a'); B.l(9, 8, 9, 3, 2, '#3fae5c'); B.e(12, 4, 3, 2, '#7ee081'); B.e(6, 5, 3, 2, '#7ee081'); B.r(7, 11, 2, 3, '#ffe95a'); }
  if (i === 1) { B.r(8, 2, 3, 3, '#a5611f'); B.e(9, 9, 5, 5, '#ffd23f'); B.r(3, 12, 13, 3, '#ffd23f'); B.r(8, 15, 3, 3, '#a5611f'); B.r(6, 6, 2, 4, '#fff6c0'); }
  if (i === 2) { B.t(9, 2, 5, 9, '#5ab8f0'); B.e(9, 12, 5, 5, '#5ab8f0'); B.r(6, 11, 2, 4, '#e4fbff'); }
  if (i === 3) { for (let k = 0; k < 6; k++) B.l(4 + k * 2, 16 - k * 2, 8 + k * 1.6, 16 - k * 2.4, 3, k % 2 ? '#e6eeff' : '#ffffff'); B.l(3, 18, 14, 4, 1, '#9db0dc'); }
  if (i === 4) { B.e(6, 6, 5, 5, '#ffcf4a'); B.r(5, 5, 3, 3, '#7a5520'); B.l(9, 9, 15, 16, 3, '#ffcf4a'); B.r(13, 15, 4, 2, '#ffcf4a'); }
}));
const NITEM = 4;
/** Lo que falta para terminar la etapa, o '' */
function falta() {
  const L = G.L, c = L.cages.find(c => !c.free); if (c) return 'Falta rescatar a ' + PETS[c.id].n + '.';
  if (L.guia && !G.done) return GUIA[G.lv].n + ' necesita ayuda: hablen con ' + (G.lv === 1 || G.lv === 3 ? 'ella' : 'él') + ' antes de seguir.';
  if (G.e === 2) { const i = KPETS[G.lv].findIndex((_, i) => G.meters[i] < NEED); if (i >= 0) return 'Falta llenar el fruto ' + PETS[KPETS[G.lv][i]].f + ': ' + G.meters[i] + ' de ' + NEED + '.'; }
  return '';
}
const conGuardian = p => G.e === 2 && !G.reto && G.boss.dead && Math.abs(p.x - G.L.portal - 98) < 62;
function bendecir(p) {
  const f = falta(); if (f) return say(f); if (G.bar === 0 && G.P.some(q => q.n < HP)) return say('Para bendecir a otro reino, los dos deben estar llenos.');
  if (p.n <= 1) return say('Junta más frutos y sigue llenando a ' + GUIA[G.lv].n + '.'); p.n--; ev('bendice'); sumaBendicion(p);
}
function sumaBendicion(p) { if (G.bar >= 6) return; G.bar++; const x = G.L.portal + 98; sfx('give'); vib(20); burst(x, GY - 26, '#ffe95a', 22); pop(x, GY - 62, G.bar + '/6', '#ffe95a'); say(G.bar < 6 ? '¡' + GUIA[G.lv].n + ' recupera su color! ' + G.bar + ' de 6.' : '¡' + GUIA[G.lv].n + ' está lleno de luz!'); }
function takeItem(i) { const q = G.L.items[i]; if (!q || q.got) return; q.got = 1; sfx('lever'); burst(q.x, q.y, GUIA[G.lv].c, 18); const n = G.L.items.filter(q => q.got).length; say(GUIA[G.lv].cosa[0].toUpperCase() + GUIA[G.lv].cosa.slice(1) + ': ' + n + ' de ' + NITEM + '.'); }
function cumplida() { if (G.done) return; G.done = 1; G.love = Math.min(100, G.love + 25); for (const p of G.P) if (!p.down) p.n = HP; sfx('plenitud'); vib([20, 40, 20]); burst(G.L.guia, GY - 30, '#ffe95a', 50, 180); say(GUIA[G.lv].n + ': ¡Gracias! El portal está abierto para ustedes.'); msgT = 8; }
function stepMision(mu) {
  const L = G.L; for (const q of L.items) if (!q.got && mu.some(p => Math.abs(p.x - q.x) < 20 && Math.abs(p.y - 20 - q.y) < 34)) { const i = L.items.indexOf(q); ev('item', i); takeItem(i); }
  if (L.guia && !G.done) { const c = G.P.find(p => !p.down && Math.abs(p.x - L.guia) < 48); if (c) { const f = L.items.filter(q => !q.got).length; if (!f) { if (auth()) { ev('mision'); cumplida(); } } else if (G.t - (G.habla || -9) > 6) { G.habla = G.t; say(GUIA[G.lv].n + ': ¿Me ayudan? Perdí mis ' + GUIA[G.lv].cosa + '. Faltan ' + f + '.'); } } }
  if (G.bar >= 6 && !G.win && auth()) { ev('gana'); win(); }
}
/** Pasa a la etapa siguiente llevando frutos, amor y paz */
function pasaEtapa() { if (!auth()) return; const n = { m: G.meters, d: G.downs, a: [r1(G.love), r1(G.peace)], n: G.P.map(p => Math.max(3, p.n)), pets: G.P.map(p => p.pet) }; newGame(G.lv, G.e + 1, { c: n, dif: G.dif, niv: nivel() }); }

/* ---------- opciones emergentes ---------- */
function caja(titulo, cls) { const E = $('elige'); for (const k in keys) press(k, false); PICK.open = true; E.innerHTML = ''; E.style.display = 'grid'; const c = el('div', '', 'caja ' + (cls || ''), E); c.onclick = e => e.stopPropagation(); el('h2', titulo, '', c); return c; }
function openOpc() {
  const c = caja('Opciones', 'opc prin'), G_ = mode === 'play'; PICK.ver = openOpc; if (G_ && G.mision) el('p', 'Misión: ' + G.mision, 'mision', c); const m_ = el('div', '', 'cols', c), A = el('div', '', 'lado', m_), B = el('div', '', 'lado', m_);
  const barra = (n, k) => { const l = el('label', '', 'vol', A); el('span', n, '', l); const i = el('input', '', '', l), v = el('b', OPC[k] * 10 + '%', '', l); i.type = 'range'; i.min = 0; i.max = 10; i.value = OPC[k]; i.setAttribute('aria-label', 'Volumen de ' + n.toLowerCase()); i.oninput = () => { OPC[k] = +i.value; v.textContent = OPC[k] * 10 + '%'; volumen(); saveOpc(); }; i.onchange = () => { audio(); if (k === 'fx') sfx('fruit'); }; };
  barra('Música', 'mus'); barra('Efectos', 'fx'); barra('Voz', 'voz');
  const t = el('div', '', 'two', A); if (navigator.vibrate && TOUCH.matches) { const b = btn('Vibración: ' + (OPC.vib ? 'sí' : 'no'), () => { OPC.vib = !OPC.vib; saveOpc(); b.textContent = 'Vibración: ' + (OPC.vib ? 'sí' : 'no'); vib(60); }, '', t); }
  if (TOUCH.matches) btn(LAND.matches ? 'Ver en vertical' : 'Ver en horizontal', rotate, '', t).id = 'girar'; else btn('Pantalla completa', () => fullScreen(), '', t);
  btn('Cómo jugar', () => { const d = caja('Cómo jugar', 'opc'); botonLee(d); LEE.ps = RULES.map((q, i) => el('p', i + 1 + '. ' + q, 'lee', d)); btn('Volver', openOpc, '', d); }, '', t); btn('Nivel espiritual', verNivel, '', t); if (t.children.length % 2) t.lastChild.style.gridColumn = '1/-1';
  if (ONLINE && mode !== 'play' && mode !== 'viaje') btn(CTA.yo ? 'Mi cuenta: ' + CTA.yo.nombre.split(' ')[0] : 'Guardar mi progreso en una cuenta', cajaCuenta, 'cta', B);
  if (ONLINE && !INST.ya) btn('Añadir a la pantalla de inicio', instalar, 'inst', B);
  btn('Controles: ' + ({ palanca: 'palanca', botones: 'botones', teclado: 'solo teclas' }[OPC.ctl] || 'automático'), menuControles, 'cta', B);
  el('h3', 'Dificultad', '', B); const f = el('div', '', 'tres', B), nota = el('p', DIF[OPC.dif].d, '', B); DIF.forEach((d, i) => { const b = btn(d.n, () => { OPC.dif = i; saveOpc(); [...f.children].forEach((e, k) => e.setAttribute('aria-pressed', k === i)); nota.textContent = d.d; if (G_) { G.dif = i; ev('dif', i); } }, '', f); b.setAttribute('aria-pressed', (G_ ? G.dif : OPC.dif) === i); });
  if (G_) { if (NET.on) el('p', 'En línea la partida sigue mientras miras esto.', 'nota', c); const q = el('div', '', 'two', c), r = btn('Reiniciar etapa', () => { if (r.dataset.si) { closePick(); newGame(G.lv, G.e, { ...G.o, dif: G.dif }); } else { r.dataset.si = 1; r.textContent = '¿Seguro? Toca otra vez'; } }, '', q); btn('Ir al menú', () => { closePick(); if (!G.win) homeScreen(); }, '', q); }
  if (mode === 'viaje') btn('Ir al menú', () => { closePick(); if (!VJ?.fin) homeScreen(); }, '', c);
  btn(G_ || mode === 'viaje' ? 'SEGUIR JUGANDO' : 'LISTO', closePick, 'go', c);
}
function verNivel() { const n = nivel(), c = caja('Nivel espiritual ' + n, 'opc'); el('p', 'Sube al llenar frutos, bendecir guardianes, encontrar los recuerdos de los hijos de Aurora y completar expediciones.', '', c); for (const [k, d] of DONES) { const p = el('p', (n >= k ? '★ ' : '☆ ') + 'Nivel ' + k + ': ' + d + '.', n >= k ? 'don' : 'nodon', c); p.style.textAlign = 'left'; } btn('Volver', openOpc, '', c); }
