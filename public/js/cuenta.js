// Cuenta de Google, añadir a la pantalla de inicio y tiempo de juego.
const CTA = { google: store.get('ldr-google') === '1', yo: null, aviso: '', p: 0, v: 0, s: 0, j: 0, vivo: Date.now() }; try { CTA.yo = JSON.parse(store.get('ldr-cuenta')); } catch (e) {}
const saca = (...k) => { for (const q of k) try { localStorage.removeItem(q); } catch (e) {} };
const visita = () => { if (NUBE.key) return NUBE.key; let k = store.get('ldr-visita'); if (!k) store.set('ldr-visita', k = newKey()); return k; };
{ const q = new URLSearchParams(location.search), a = q.get('cuenta'); if (a) { CTA.vuelve = a; window.SIN_PORTADA = 1; CTA.aviso = { no: 'No se inició la sesión. Pueden seguir jugando igual.', vencio: 'Pasó mucho tiempo. Toca Continuar con Google otra vez.', error: 'Google no pudo confirmar la cuenta. Prueba otra vez.', pronto: 'El inicio de sesión se activará pronto.' }[a] || ''; history.replaceState(null, '', location.pathname); } }
const pide = async (que, o) => { const r = await fetch('/api/cuenta' + que, { method: o ? 'POST' : 'GET', body: o && JSON.stringify(o), cache: 'no-store' }); if (!r.ok) throw r.status; return r.json(); };
const refrescaHome = () => { if (mode === 'home' && !PORTA) { homeInit(); if (box.className === 'home') homeScreen(); } }; // con la portada abierta no se toca: el menú sale al comenzar

async function cargaCuenta() {
  if (!ONLINE) return; try {
    const r = await pide(''), antes = CTA.yo; CTA.google = r.google; store.set('ldr-google', r.google ? '1' : ''); if (!r.yo) { CTA.yo = null; saca('ldr-cuenta'); return refrescaHome(); }
    if (antes?.correo !== r.yo.correo) {
      const d = await pide('/vincular', { clave: visita(), V: hayAvance() ? V : null }), habia = hayAvance(); store.set('ldr-clave', NUBE.key = d.clave); saca('ldr-visita'); store.set('ldr-pend', ''); store.set('ldr-cuenta', JSON.stringify(r.yo));
      if (d.V) { Object.assign(V, d.V); store.set('frutos2', JSON.stringify(V)); NUBE.st = 'ok'; } else if (habia) { saca('frutos2', 'frutos1', 'ldr-partida', 'ldr-viaje'); return location.reload(); }
      CTA.aviso = '¡Hola, ' + r.yo.nombre.split(' ')[0] + '! Tu progreso ya queda guardado en tu cuenta.'; if (NET.on) shareV();
    }
    CTA.yo = r.yo; store.set('ldr-cuenta', JSON.stringify(r.yo)); refrescaHome();
  } catch (e) { if (CTA.vuelve === 'si') { CTA.aviso = 'No se pudo cargar tu cuenta. Revisa la conexión y abre el juego otra vez.'; refrescaHome(); } }
}
function entrarGoogle(b) { if (!navigator.onLine) { b.textContent = 'Necesitas internet'; return; } b.textContent = 'Abriendo Google...'; location.href = '/auth/google?a=' + (NET.on && NET.code ? 's' + NET.code : ''); }
function cajaCuenta() {
  const c = caja(CTA.yo ? 'Tu cuenta' : 'Guarda tu progreso', 'opc cuenta'); PICK.ver = cajaCuenta;
  if (!CTA.yo) {
    el('p', 'Entra con Google y tus estrellas, mascotas y reino te seguirán a cualquier teléfono. Lo que ya llevas se guarda en tu cuenta.', '', c);
    if (CTA.google) { const b = btn('Continuar con Google', () => entrarGoogle(b), 'google', c); } else el('p', 'El inicio de sesión se activará pronto.', 'don', c);
  } else {
    const d = el('div', '', 'quien', c); if (CTA.yo.foto) { const i = el('img', '', '', d); i.alt = ''; i.referrerPolicy = 'no-referrer'; i.onerror = () => i.remove(); i.src = CTA.yo.foto; } const t = el('div', '', '', d); el('b', CTA.yo.nombre, '', t); el('small', CTA.yo.correo, '', t);
    el('p', '', 'don', c).id = 'nube'; nubeLabel(); if (CTA.yo.admin) btn('Panel de administración', () => location.href = '/admin', '', c);
    const s = btn('Cerrar sesión', async () => { s.textContent = 'Guardando...'; await pushV(); if (store.get('ldr-pend') === '1' && hayAvance()) { s.textContent = 'Sin conexión: intenta luego'; return; } try { await pide('/salir', {}); olvida(); } catch (e) { s.textContent = 'No se pudo: intenta luego'; } }, '', c);
    const x = btn('Eliminar mi cuenta', async () => { if (!x.dataset.si) { x.dataset.si = 1; x.textContent = 'Se borra todo tu progreso. Toca otra vez para confirmar'; return; } try { await pide('/borrar', {}); olvida(); } catch (e) { x.textContent = 'No se pudo: intenta luego'; } }, 'borrar', c);
  }
  const a = el('a', 'Privacidad', 'priv', c); a.href = '/privacidad'; btn('Volver', mode === 'home' ? closePick : openOpc, 'go', c);
}
function olvida() { leave(); clearTimeout(NUBE.t); saca('ldr-cuenta', 'ldr-clave', 'ldr-visita', 'ldr-pend', 'frutos1', 'frutos2', 'ldr-partida', 'ldr-viaje'); location.replace('/'); }
/** Pie del menú: la cuenta y el engranaje de administración */
function pieHome(c) {
  if (!ONLINE) return; const d = el('div', '', 'pieh', c);
  if (CTA.yo || CTA.google) { const b = btn(CTA.yo ? '● ' + CTA.yo.nombre.split(' ')[0] : 'Continuar con Google', cajaCuenta, CTA.yo ? 'dentro' : 'google', d); } else el('span', 'Luz del Rey · Kadmiel', '', d);
  btn('⚙', () => location.href = '/admin', 'engr', d).setAttribute('aria-label', 'Panel de administración');
  if (CTA.aviso) { const t = CTA.aviso; CTA.aviso = ''; setTimeout(() => { if (mode !== 'home') return; const k = caja(CTA.yo ? 'Tu cuenta' : 'Aviso', 'opc'); el('p', t, '', k); btn('LISTO', closePick, 'go', k); if (CTA.yo) sfx('estrella', 2); }, 60); }
}

/* ---------- pantalla de inicio ---------- */
const INST = { e: null, ya: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); INST.e = e; }); addEventListener('appinstalled', () => { INST.ya = true; INST.e = null; if (PICK.open && PICK.ver === openOpc) openOpc(); });
async function instalar() {
  if (INST.e) { const e = INST.e; INST.e = null; e.prompt(); try { await e.userChoice; } catch (x) {} return; }
  const u = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(u) || /Mac/.test(u) && navigator.maxTouchPoints > 1, c = caja('Añadir a inicio', 'opc'); const i = el('img', '', 'icono', c); i.src = '/img/icono-192.png'; i.alt = '';
  const P = ios ? ['Toca el botón Compartir del navegador: el cuadrado con una flecha hacia arriba.', 'Baja y elige «Agregar a inicio».', 'Toca «Agregar». El juego quedará junto a tus aplicaciones.'] : TOUCH.matches ? ['Abre el menú del navegador: los tres puntos.', 'Elige «Agregar a pantalla principal» o «Instalar aplicación».', 'Confirma. El juego quedará junto a tus aplicaciones.'] : ['Busca el icono de instalar al final de la barra de direcciones, o abre el menú del navegador.', 'Elige «Instalar Luz del Rey».'];
  P.forEach((t, k) => el('p', k + 1 + '. ' + t, 'paso', c)); btn('Volver', openOpc, 'go', c);
}

/* ---------- tiempo de juego ---------- */
if (ONLINE) {
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => CTA.vivo = Date.now(), { passive: true, capture: true });
  let n = 0; const late = () => { if (!CTA.s && !CTA.p && !CTA.v) return; const o = { c: visita(), s: CTA.s, j: CTA.j, p: CTA.p, v: CTA.v, a: INST.ya ? 1 : 0 }; try { if (navigator.sendBeacon('/api/pulso', JSON.stringify(o))) CTA.s = CTA.j = CTA.p = CTA.v = 0; } catch (e) {} };
  setInterval(() => { if (document.hidden || Date.now() - CTA.vivo > 12e4) return; CTA.s++; if (NET.on && NET.peer) CTA.j++; if (++n === 8 || n % 90 === 0) late(); }, 1000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) late(); }); addEventListener('pagehide', late);
}
