// Controles: palanca o botones en el teléfono, teclas en el computador y mando en ambos.
// En automático se adapta a lo que la persona usa: si toca, aparecen; si escribe, desaparecen.
const FINO = matchMedia('(hover:hover) and (pointer:fine)'), CTL = { auto: '', h: 0 };
const control = () => OPC.ctl && OPC.ctl !== 'auto' ? OPC.ctl : CTL.auto || (FINO.matches ? 'teclado' : 'palanca'), tactil = () => control() !== 'teclado';
const ANA = [0, 0], MIRA = [null, null]; // cuánto se inclina la palanca y hacia dónde apunta
function ponControl(auto) { if (auto) CTL.auto = auto; const c = control(), H = document.documentElement.classList; H.toggle('tec', c === 'teclado'); H.toggle('tac', c !== 'teclado'); H.toggle('pal', c === 'palanca'); H.toggle('bot', c === 'botones'); sueltaPal(); }
/** Alto, en puntos del dibujo, que se deja bajo el suelo para que los controles nunca tapen el juego */
const pie = min => Math.max(min, Math.ceil(CTL.h * (devicePixelRatio || 1) / K));
function midePie() { const jefe = mode === 'play' ? G?.boss.on && !G.boss.dead : mode === 'viaje' && VJ?.S && !VJ.S.mu, h = Math.round((jefe ? 112 : 76) * Math.max(1, Math.min(1.8, cv.clientWidth / 860, cv.clientHeight / 520))); if (h !== CTL.hud) mainEl.style.setProperty('--hud', (CTL.hud = h) + 'px'); CTL.h = tactil() && pad.offsetHeight ? cv.clientWidth > cv.clientHeight && cv.clientHeight < 600 ? Math.min(pad.offsetHeight, mainEl.classList.contains('online') ? 118 : 136) : pad.offsetHeight : 0; }

/* ---------- mensajes: aparecen, se leen y se van ---------- */
let avisoT = 0; const TECLA = [[/toquen Mimar/, 'presionen S'], [/toca Llamar mascota/, 'presiona E'], [/toca Poner/, 'presiona S'], [/toquen Dar fruto/, 'presionen S'], [/Toca ¡Ven!/, 'Presiona 1'], [/¡Toca Juntos!/, '¡Presiona S!'], [/Toquen los dos «¡Juntos!» a la vez/, 'Presionen S los dos a la vez'], [/usa sus botones/, 'usa sus teclas'], [/el botón Cambiar mascota/, 'la tecla E']];
const segun = t => { if (!tactil()) for (const [a, b] of TECLA) t = t.replace(a, yo() < 0 && mode !== 'casa' ? b.replace(/\bS\b/, 'S o ↓') : b); return t; };
function say(t) { t = segun(t); const m = $('msg'); if (m.textContent !== t) m.textContent = t; msgT = 5; $('aviso').classList.add('ve'); clearTimeout(avisoT); avisoT = setTimeout(() => $('aviso').classList.remove('ve'), Math.max(3800, t.length * 75)); }

/* ---------- táctil ---------- */
// Se leen todos los dedos en cada aviso. Así, si el teléfono pierde un "dedo levantado", el siguiente toque lo corrige y nada queda trabado.
const pad = $('pad'), dedos = {}, PALA = {};
const botones = () => [...pad.querySelectorAll('[data-k]')].map(b => [b, b.getBoundingClientRect()]).filter(q => q[1].width);
function bajo(x, y, L) { let m = null, d = 1e9; for (const [b, r] of L) { const e = b.dataset.k[1] === 'j' ? 24 : 7, dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), q = Math.hypot(dx, dy); if (q <= e && q < d) { d = q; m = b; } } return m; }
const palancas = () => control() === 'palanca' ? [...pad.querySelectorAll('.stick')].map(s => [s, s.getBoundingClientRect(), s.closest('.p').getBoundingClientRect()]).filter(q => q[1].width) : [];
function mueve(i, x, y, R) { // x, y: distancia al centro; R: radio
  const d = Math.hypot(x, y), s = pad.querySelector(`.p[data-p="${i}"] .stick`), k = d > R ? R / d : 1; s.firstElementChild.style.transform = `translate(${x * k}px,${y * k}px)`; const h = x / R, v = y / R;
  const alumbra = mode === 'viaje' && VJ && i !== VJ.con, sube = !alumbra && (mode === 'viaje' ? MUNDOS[VJ.w].libre : G?.fuse > 0);
  if (alumbra) { MIRA[i] = d > R * .3 ? Math.max(-1.75, Math.min(1, x < -R * .2 && y > 0 ? 1 : Math.atan2(y, x))) : null; return; }
  MIRA[i] = null; ANA[i] = Math.max(.42, Math.min(1, (Math.abs(h) - .12) / .55)); for (const [t, on] of [['l', h < -.24], ['r', h > .24]]) if (!!keys[i + t] !== on) press(i + t, on);
  if (sube || PALA['s' + i]) { const on = sube && v < -.38; if (on !== !!PALA['s' + i]) { PALA['s' + i] = on; press(i + 'j', on); } }
}
function sueltaPal(id) { for (const q in PALA) if (q[0] !== 's' && (id === undefined || q === String(id))) { const p = PALA[q], i = p.i; delete PALA[q]; p.s.classList.remove('on'); p.s.style.transform = p.s.firstElementChild.style.transform = ''; ANA[i] = 0; MIRA[i] = null; press(i + 'l', false); press(i + 'r', false); if (PALA['s' + i]) { delete PALA['s' + i]; press(i + 'j', false); } } }
function tocar(e) {
  if (!jugable() || PICK.open || !tactil()) { for (const k in dedos) { dedos[k].classList.remove('on'); delete dedos[k]; } return sueltaPal(); }
  const L = botones(), vivos = {}, nuevos = e.type === 'touchstart' ? [...e.changedTouches].map(t => t.identifier) : [], hay = new Set([...e.touches].map(t => String(t.identifier)));
  for (const q in PALA) if (q[0] !== 's' && !hay.has(q)) sueltaPal(q);
  for (const t of e.touches) {
    const enPad = pad.contains(t.target), enCv = t.target === cv, nuevo = nuevos.includes(t.identifier); if (!enPad && !enCv || t.target.closest?.('.cam')) continue;
    if (nuevo && PALA[t.identifier]) sueltaPal(t.identifier); const P = PALA[t.identifier]; if (P) { mueve(P.i, t.clientX - P.x, t.clientY - P.y, P.R); continue; }
    let b = bajo(t.clientX, t.clientY, L); const antes = nuevo ? null : dedos[t.identifier], fijo = antes && !antes.classList.contains('mv');
    if (nuevo && !b) { // la palanca nace donde se apoya el pulgar
      const q = palancas().find(([s, r, c]) => t.clientX > c.left - 14 && t.clientX < Math.max(r.right + 8, c.left + c.width * (yo() >= 0 || mode === 'casa' ? .46 : .5)) && t.clientY > r.top - (yo() >= 0 ? 90 : 20) && !Object.values(PALA).some(p => p.s === s));
      if (q) { const [s, r] = q, R = r.width * .36, cx = r.left + r.width / 2, cy = r.top + r.height / 2, x = Math.max(r.width * .42, t.clientX), y = Math.min(innerHeight - r.height * .36, t.clientY), i = +s.closest('.p').dataset.p; s.classList.add('on'); s.style.transform = `translate(${x - cx}px,${y - cy}px)`; PALA[t.identifier] = { i, s, x, y, R }; mueve(i, t.clientX - x, t.clientY - y, R); continue; }
    }
    if (fijo) b = antes; else if (!b && antes) b = antes.dataset.k[1] === 'j' ? antes : null; // el salto no se suelta si el dedo se corre
    if (!b && enCv && yo() >= 0 && t.clientX > innerWidth * .5 && (nuevo || antes)) b = pad.querySelector('[data-k="' + yo() + 'j"]');
    if (antes && b && antes !== b && antes.closest('.p') !== b.closest('.p')) b = antes; if (b) vivos[t.identifier] = b;
  }
  const on = new Set(Object.values(vivos)); for (const [b] of L) if (!on.has(b)) { b.classList.remove('on'); if (keys[b.dataset.k] && !(b.dataset.k[1] === 'j' && PALA['s' + b.dataset.k[0]])) press(b.dataset.k, false); }
  for (const id of nuevos) if (vivos[id]) press(vivos[id].dataset.k, false); // un toque nuevo siempre cuenta
  for (const b of on) { b.classList.add('on'); press(b.dataset.k, true); } for (const k in dedos) delete dedos[k]; Object.assign(dedos, vivos);
}
for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) addEventListener(n, e => {
  if (n === 'touchstart' && jugable() && !PICK.open && !tactil() && (OPC.ctl || 'auto') === 'auto' && e.target === cv) ponControl('palanca');
  if (e.cancelable && jugable() && !PICK.open && (e.target === cv || pad.contains(e.target) && !e.target.closest('.cam'))) e.preventDefault(); tocar(e);
}, { passive: false });
// ratón y lápiz, cuando se eligen controles en pantalla
const raton = {}; addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' || !jugable() || PICK.open || !tactil() || !(pad.contains(e.target) || e.target === cv)) return; const b = e.target.closest('[data-k]'); if (b) { e.preventDefault(); raton[e.pointerId] = b; b.classList.add('on'); return press(b.dataset.k, true); }
  const s = e.target.closest('.stick'); if (s) { e.preventDefault(); const r = s.getBoundingClientRect(), i = +s.closest('.p').dataset.p; s.classList.add('on'); PALA['r'] = { i, s, x: r.left + r.width / 2, y: r.top + r.height / 2, R: r.width * .36 }; mueve(i, e.clientX - PALA.r.x, e.clientY - PALA.r.y, PALA.r.R); }
});
addEventListener('pointermove', e => { const P = PALA.r; if (P && e.pointerType !== 'touch') mueve(P.i, e.clientX - P.x, e.clientY - P.y, P.R); if (e.pointerType === 'mouse') { const M = mainEl.classList; M.add('raton'); clearTimeout(CTL.m); CTL.m = setTimeout(() => M.remove('raton'), 2600); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerType !== 'touch' && PALA.r) sueltaPal('r'); const b = raton[e.pointerId]; if (b) { delete raton[e.pointerId]; b.classList.remove('on'); press(b.dataset.k, false); } });
pad.addEventListener('contextmenu', e => e.preventDefault()); cv.addEventListener('contextmenu', e => e.preventDefault());

/* ---------- teclado ---------- */
const MAP = { KeyA: '0l', KeyD: '0r', KeyW: '0j', KeyS: '0d', KeyQ: '0p', ArrowLeft: '1l', ArrowRight: '1r', ArrowUp: '1j', ArrowDown: '1d', Minus: '1p', Slash: '1p' };
const quienSoy = () => mode === 'casa' ? CASA.me : yo(), opciones = () => PICK.open ? closePick() : openOpc();
const mascotaDe = i => mode === 'casa' ? menuLlamar() : mode === 'viaje' ? elegirV(i) : openPick(i), juntarse = () => mode === 'viaje' ? juntosV(Math.max(0, yo())) : mode === 'play' && fuse();
addEventListener('keydown', e => {
  if (!jugable() || e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code; if (PICK.open) { if ((c === 'Escape' || c === 'KeyP') && !e.repeat) opciones(); return; } audio(); const k = MAP[c], q = quienSoy();
  if (k) { e.preventDefault(); if (tactil() && (OPC.ctl || 'auto') === 'auto') ponControl('teclado'); press(q >= 0 ? q + k[1] : k, true); } if (c === 'Space') e.preventDefault(); if (e.repeat) return;
  if (c === 'KeyE') mascotaDe(Math.max(0, q)); else if (c === 'Period') mascotaDe(q >= 0 ? q : 1); else if (c === 'Escape' || c === 'KeyP') opciones(); else if (c === 'KeyF') fullScreen(); else if (c === 'Space') juntarse(); else if (/^(Digit|Numpad)[1-4]$/.test(c)) saludo(+c.slice(-1) - 1);
});
addEventListener('keyup', e => { const k = MAP[e.code], q = quienSoy(); if (k) press(q >= 0 ? q + k[1] : k, false); }); addEventListener('blur', () => { for (const k in keys) press(k, false); sueltaPal(); });
const TECLAS = () => { const uno = mode === 'home' || quienSoy() >= 0, casa = mode === 'casa', v = mode === 'viaje'; return uno ? [['A  D', v ? 'Avanzar o apuntar' : 'Caminar'], ['W', v ? 'Saltar, subir o lanzar luz' : 'Saltar'], ['S', casa ? 'Mimar o poner' : v ? '¡Juntos!' : 'Dar fruto'], ['Q', casa ? 'Adornar' : 'Poder de la mascota'], ['E', casa ? 'Llamar mascota' : 'Cambiar mascota'], ...(casa ? [] : [['ESPACIO', v ? '¡Juntos!' : 'Fusión']]), ...(mode === 'home' || mode === 'play' ? [['1 2 3 4', '¡Ven!, ¡Espera!, ¡Salta!, ♥']] : []), ['F', 'Pantalla completa'], ['ESC', 'Opciones']] : [['A D  /  ◀ ▶', 'Caminar'], ['W  /  ▲', 'Saltar'], ['S  /  ▼', v ? '¡Juntos!' : 'Dar fruto'], ['Q  /  -', 'Poder de la mascota'], ['E  /  .', 'Cambiar mascota'], ['ESPACIO', 'Fusión'], ['ESC', 'Opciones']]; };
/** Ayuda breve: las teclas se muestran al empezar, las tres primeras veces */
function guiaTeclas() { if (tactil()) return; const n = +(store.get('ldr-teclas-' + mode) || 0); if (n > 2) return; store.set('ldr-teclas-' + mode, n + 1); const d = $('guia'); d.innerHTML = ''; for (const [k, t] of TECLAS().slice(0, 6)) { const q = el('div', '', '', d); el('kbd', k, '', q); el('span', t, '', q); } d.classList.add('ve'); clearTimeout(CTL.g); CTL.g = setTimeout(() => d.classList.remove('ve'), 9000); }

/* ---------- mando ---------- */
const MANDO = {}; function mandos() {
  if (!navigator.getGamepads || !jugable()) return; const G_ = [...navigator.getGamepads()].filter(Boolean); G_.slice(0, 2).forEach((m, n) => {
    const q = quienSoy(), i = q >= 0 ? q : n, a = MANDO[n] ||= {}, b = k => !!m.buttons[k]?.pressed, x = m.axes[0] || 0, y = m.axes[1] || 0, h = { l: x < -.3 || b(14), r: x > .3 || b(15), j: b(0), d: b(2), p: b(1) };
    const una = (k, f) => { const v = b(k); if (v && !a[k]) f(); a[k] = v; }; una(9, opciones); if (PICK.open) return; una(3, () => mascotaDe(i)); una(5, juntarse); if (n && q >= 0) return;
    for (const k in h) if (h[k] !== !!a[k]) { a[k] = h[k]; press(i + k, h[k]); if (k === 'l' || k === 'r') ANA[i] = 0; } if (Math.abs(x) > .3) ANA[i] = Math.min(1, Math.abs(x) * 1.15); if (mode === 'viaje' && VJ && i !== VJ.con) MIRA[i] = Math.hypot(x, y) > .4 ? Math.max(-1.75, Math.min(1, Math.atan2(y, x))) : null;
  });
}

const lema = () => { const t = mode === 'casa' ? V.name : mode === 'viaje' && VJ ? NAMES[Math.max(0, yo())] + (yo() < 0 ? '' : VJ.con === yo() ? ': maneja' : ': alumbra') : 'Luz del Rey'; $('lema').textContent = mode === 'viaje' && yo() < 0 ? MUNDOS[VJ.w].n : t; };

/* ---------- botones fijos ---------- */
document.querySelectorAll('.cam').forEach((b, i) => { b.onclick = () => mascotaDe(i); }); $('elige').onclick = () => closePick();
$('fus').onclick = () => juntarse(); $('bHome').onclick = () => { audio(); if (!(G && G.win && mode === 'play') && !(VJ?.fin && mode === 'viaje')) homeScreen(); }; $('bOpc').onclick = () => { audio(); opciones(); };
function saludo(n) { if (mode !== 'play') return; if (NET.on) { cheer(NET.me, n); ev('saludo', n); } else if (SOLO.on) { cheer(SOLO.me, n); const o = 1 - SOLO.me; if (n === 0) { SOLO.stay = 0; SOLO.call = 1; } if (n === 1) { SOLO.stay = 1; say(NAMES[o] + ' se queda ahí. Toca ¡Ven! para que te siga.'); } if (n === 2) { press(o + 'j', true); SOLO.hop = .38; } if (n === 3) setTimeout(() => cheer(o, 3), 500); } }
document.querySelectorAll('#voz button').forEach((b, n) => { b.onclick = () => saludo(n); });
function menuControles() {
  const c = caja('Controles', 'opc prin'), g_ = el('div', '', 'two', c), n = el('p', '', '', c), O = [['auto', 'Automático', 'Palanca en el teléfono y teclas en el computador. Cambia solo según lo que uses.'], ['palanca', 'Palanca', 'Apoya el pulgar a la izquierda y arrástralo. A la derecha, los botones.'], ['botones', 'Botones', 'Dos flechas para caminar, y los botones a la derecha.'], ['teclado', 'Solo teclas', 'Nada en la pantalla. Para teclado o mando.']];
  const pinta = () => { [...g_.children].forEach((b, i) => b.setAttribute('aria-pressed', (OPC.ctl || 'auto') === O[i][0])); n.textContent = O.find(o => o[0] === (OPC.ctl || 'auto'))[2]; }; for (const o of O) btn(o[1], () => { OPC.ctl = o[0]; CTL.auto = ''; saveOpc(); ponControl(); pinta(); }, '', g_); pinta();
  el('h3', 'Teclas', '', c); const t = el('div', '', 'teclas', c); for (const [k, d] of TECLAS()) { el('kbd', k, '', t); el('span', d, '', t); } el('p', 'Con mando: A salta, X da fruto, B usa el poder, Y cambia la mascota, RB fusiona y Start abre las opciones.', '', c); btn('Volver', openOpc, 'go', c);
}
FINO.addEventListener?.('change', () => ponControl()); ponControl();
requestAnimationFrame(loop);
