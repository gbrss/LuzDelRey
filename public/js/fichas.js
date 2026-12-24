// Ficha de cada mascota: su historia animada, las interacciones, y el avatar y la tarjeta para compartir.
const HIST = [
  ['En lo más alto de las Cumbres, Aurora cuidaba a sus cuatro gatitos del viento helado.', 'El Rencor dispersó a Serafiel, Sariel, Querubiel y Jofiel. Pudo llenarse de rabia, pero eligió esperar.', 'El Superior vio su paciencia y la volvió escudo: nada frío tocó ya lo que ella ama.', 'Ahora camina con ustedes, segura de que cada hijo volverá a casa.'],
  ['Amatista nació con varios colores, como un atardecer que no supo decidirse.', 'La Envidia alborotó las nubes y todos gritaban. Ella se sentó, y respiró.', 'De su calma nació un frío suave, que detiene al enemigo sin hacerle daño.', 'Cuando todo se acelera, ella les recuerda que también se gana esperando.'],
  ['Mikael dormía en la cumbre más alta. Decían que era flojo. Él decía que confiaba.', 'El Rencor apagó las estrellas y todos huyeron. Mikael siguió durmiendo tranquilo.', 'Soñó con una espada de luz, y al despertar la tenía entre las patas.', 'Por eso descansa sin miedo: sabe quién cuida el reino mientras duerme.'],
  ['El viento llevó a Serafiel, hijo de Aurora, hasta el bosque. Era pequeño, y soñaba alto.', 'El Miedo le dijo que los gatos no vuelan. Se rio tanto que el Miedo quedó sin palabras.', 'Con cada risa le creció una pluma, hasta tener dos alas de pura alegría.', 'Desde entonces salta una vez más que todos, por si la luna queda cerca.'],
  ['En la Ciudad de Luz nadie se detenía. Castiel se detenía siempre.', 'El Orgullo dejaba atrás a los cansados. Castiel volvía por cada uno.', 'Su bondad abrió un camino de luz: donde alguien cae, él llega primero.', 'Si uno de ustedes queda sin fuerzas, él ya viene corriendo.'],
  ['El viento subió a Querubiel, hijo de Aurora, hasta las nubes. Eligió la que nadie quería.', 'La Envidia buscó algo que quitarle, y no encontró nada de qué presumir.', 'Por su humildad se volvió muro: firme abajo, para que otros suban.', 'Cuando se paran sobre su luz, él sonríe sin que nadie lo note.'],
  ['El viento llevó a Jofiel, hijo de Aurora, a la ciudad. Es negro como la noche, y sus ojos son dos lámparas.', 'El Orgullo lo encerró en lo oscuro, creyendo que ahí se perdería.', 'Pero quien lleva luz por dentro no teme a la sombra: la usa de abrigo.', 'Él los ayuda a cruzar los días difíciles sin que el enemigo los vea.'],
  ['El viento dejó a Sariel, hijo de Aurora, en el desierto. El sol le acarició la cara.', 'La Amargura hería a todos los que pasaban. Él no devolvió ni un rasguño.', 'Por responder con suavidad, sus patas aprendieron a sanar.', 'Basta que se recueste cerca para que vuelvan las fuerzas.'],
  ['Luna cruzaba el desierto de noche, buscando viajeros perdidos.', 'La Amargura cubrió la arena de oscuridad, para que nadie hallara el camino.', 'Ella movió la cola, y de tanto cariño empezó a brillar como su nombre.', 'Hoy alumbra lo escondido, y hasta lo más triste parece menos lejos.'],
  ['Dicen que la mancha en el lomo de Estrella es donde una estrella se acostó a dormir.', 'El Miedo cerró el bosque con rocas enormes, y todos dieron la vuelta.', 'Ella dio gracias por tener patas fuertes, y corrió. Las rocas se hicieron polvo.', 'Agradece todo: el hueso, la lluvia y, sobre todo, volver a verlos.']];
const LEMA = ['Quien espera con amor, no espera sola.', 'Respira. También así se gana.', 'Descansa quien confía.', 'La risa también tiene alas.', 'Vuelvo por ti.', 'Sube, yo te sostengo.', 'Mi luz va por dentro.', 'Lo suave también sana.', 'Te alumbro el camino.', 'Gracias por volver a casa.'];
const pasos = id => tiene(id) ? 5 : 4, frase = (id, h) => h === 4 ? RECUERDO[HIJOS.indexOf(id)] : id === 0 && h === 3 && HIJOS.every(k => V.pets.includes(k)) ? 'Sus cuatro hijos volvieron a casa. Ahora camina con ustedes, y con ellos.' : HIST[id][h];
const reinoDe = id => KPETS.findIndex(k => k.includes(id));

function ficha(id) {
  show('ficha'); const me = yoCasa(); for (const k in keys) keys[k] = false; closePick();
  CASA = { solo: id, lv: reinoDe(id), h: 0, ht: 0, me, t: 0, P: [0, 1].map(i => ({ i, x: i === me ? 556 : 524, y: GY, vx: 0, vy: 0, face: 1, on: 1, idle: 0 })), o: null, parts: [], ball: null, pone: null, tp: 0, cd: {}, A: [{ id, x: 600, y: 0, d: 1, st: 'idle', t: 9, idle: 0, mv: 0 }] }; mode = 'casa'; mainEl.className = 'menu'; music(CASA.lv, THEMES[CASA.lv].root); sfx('animal', id);
  const a = el('div', '', 'cuento'); a.setAttribute('role', 'button'); a.setAttribute('aria-label', 'Avanzar la historia de ' + PETS[id].n); const h = el('h2', PETS[id].n + ' · ' + PETS[id].f, '', a); h.style.color = PETS[id].c; el('div', latidos(id), 'cor', a).id = 'fcor'; const p = el('p', '', '', a); p.id = 'fhis'; p.setAttribute('aria-live', 'polite'); el('div', '', 'pasos', a).id = 'fpas'; a.onclick = () => pasoFicha((CASA.h + 1) % pasos(id));
  const c = el('div', '', 'pieficha'), m = el('div', '', 'mim', c), A = CASA.A[0]; MIMOS.forEach((n, k) => btn(n, () => { if (CASA.h !== 3) pasoFicha(3); if (k === 6) return menuVestir(A); if (k === 7) return foto_(A); if (A.st === 'busca') return; mimar(id, k); $('fcor').textContent = latidos(id); $('fhis').textContent = $('msg').textContent; CASA.ht = -4; }, '', m));
  const t = el('div', '', 'tresb', c); btn('Avatar', () => avatar(id), 'solo', t); btn('Tarjeta', () => tarjeta(id), 'go', t); btn('Volver', () => { homeInit(); album(); music(3, 0); }, '', t); pasoFicha(0);
}
function pasoFicha(h) { const C = CASA; C.h = h; C.ht = 0; C.fx = 0; if (h > 3 && !tiene(C.solo)) return pasoFicha(0); $('fhis').textContent = frase(C.solo, h); $('fpas').textContent = Array.from({ length: pasos(C.solo) }, (_, k) => k).map(k => k === h ? '●' : '○').join(''); if (h === 4) sfx('miau'); if (h === 1) sfx('tell'); if (h === 2) sfx('p' + C.solo); if (h === 3) { sfx('give'); C.P[C.me].x = 470; C.P[1 - C.me].x = 438; } }
function stepFicha(dt) {
  const C = CASA; C.ht += dt; if (C.ht > 6.5 && !PICK.open && (C.h < 3 || (C.h === 3 && tiene(C.solo)))) pasoFicha(C.h + 1); if (C.h === 3 && C.ht > 0 && C.ht < .1 && C.t > 4) $('fhis').textContent = frase(C.solo, 3);
  if (C.h === 2 && Math.random() < dt * 16) cparts(600 + (Math.random() - .5) * 60, GY - 10, PETS[C.solo].c, 1, 50); if (C.h === 3) for (const [i, x] of [[C.me, 556], [1 - C.me, 524]]) { const p = C.P[i], e = x - p.x; p.vx = Math.abs(e) > 2 ? 90 : 0; if (i !== C.me && p.vx) p.x += Math.min(e, 90 * dt); else if (p.vx) p.x += Math.min(e, 90 * dt); p.face = 1; }
}
const fichaOy = () => { const a = box.querySelector('.cuento'), b = box.querySelector('.pieficha'), H = cv.clientHeight || 1; const y = a && b ? (b.offsetTop - 16) / H * vh : vh * .6; return Math.round(y - 14 - GY); };
// detrás de la mascota: el peligro, la oscuridad y la luz que baja
function fondoFicha(C) {
  const t = C.ht; if (C.h === 1) { x2.globalAlpha = Math.min(.55, t * .4); R(cam - 20, -GY, vw + 40, 3 * GY, '#0a0520'); x2.globalAlpha = Math.min(.95, t); const s = bossSprite(C.lv, (T * 3 | 0) % 2); spr(s, 600 + Math.max(34, 130 - t * 40), GY - 88 + Math.sin(T * 3) * 2, 1); x2.globalAlpha = 1; }
  if (C.h === 2) { for (let k = 0; k < 5; k++) { x2.globalAlpha = .1 + .05 * Math.sin(T * 2 + k); x2.fillStyle = '#fff3c4'; for (let q = 0; q < 300; q += 5) x2.fillRect(600 - 8 - q * .12 + (k - 2) * (6 + q * .06), GY - 300 + q, 14 + q * .05, 5); } x2.globalAlpha = 1; glow(600, GY - 20, 60, PETS[C.solo].c, .6); glow(600, GY - 20, 90, '#ffe9a8', .35 + .1 * Math.sin(T * 3)); }
}
// delante: el fruto que recibe y su poder
function frenteFicha(C) {
  const id = C.solo, c = PETS[id].c, t = C.ht; if (C.h !== 2) return; const y = Math.min(GY - 52, GY - 190 + t * 55) + Math.sin(T * 3) * 2; glow(600, y, 24, c, .8); x2.drawImage(fruitSprite(c), 591, Math.round(y - 10)); if (t < 2.6) return; const s = Math.min(1, (t - 2.6) * 1.5); x2.globalAlpha = s;
  if (id === 0) for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283 + T; R(600 + Math.cos(a) * 34, GY - 20 + Math.sin(a) * 30, 3, 3, '#f0dcff'); }
  if (id === 1) for (let k = 0; k < 10; k++) { const a = k * .63 + T * .6; const X = 600 + Math.cos(a) * 46, Y = GY - 24 + Math.sin(a) * 26; R(X - 3, Y, 7, 1, '#bfe6ff'); R(X, Y - 3, 1, 7, '#bfe6ff'); }
  if (id === 2) { const X = 622 + (t * 90) % 130; glow(X, GY - 20, 26, '#8be9fd', .8); spr(swordSprite(), X - 20, GY - 28); }
  if (id === 3) { const w = wingSprite((T * 8 | 0) % 3); spr(w, 566, GY - 56); spr(w, 602, GY - 56, 1); }
  if (id === 4) for (let k = 0; k < 12; k++) R(480 + ((k * 22 + T * 120) % 250), GY - 6 - Math.sin(k) * 3, 8, 2, k % 2 ? '#7ee081' : '#eaffea');
  if (id === 5) { glow(640, GY - 22, 40, '#f5a3ff', .6); R(626, GY - 44, 30, 44, INK); R(628, GY - 42, 26, 40, '#e6b3ff'); R(628, GY - 42, 26, 4, '#fff'); R(639, GY - 34, 4, 26, '#fff6c0'); R(633, GY - 27, 16, 4, '#fff6c0'); }
  if (id === 6) { x2.globalAlpha = s * .5; for (let k = 0; k < 3; k++) spr(petSprite(6, 'sit'), 577 - 14 - k * 13, GY - 37); x2.globalAlpha = s; }
  if (id === 7) for (let k = 0; k < 6; k++) { const z = (T * .5 + k / 6) % 1, X = 572 + k * 11, Y = GY - 10 - z * 50; R(X - 1, Y - 3, 3, 7, '#7ee081'); R(X - 3, Y - 1, 7, 3, '#7ee081'); }
  if (id === 8) { glow(600, GY - 30, 110, '#ffd76a', .5); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283 + T * .4; for (let q = 40; q < 70; q += 6) R(600 + Math.cos(a) * q, GY - 26 + Math.sin(a) * q * .8, 3, 3, '#fff0a0'); } }
  if (id === 9) { for (let k = 0; k < 14; k++) { const z = (T * .9 + k * .17) % 1; R(636 + z * 60 * Math.cos(k), GY - 20 - z * 44 + z * z * 60, 5 - z * 3, 5 - z * 3, k % 2 ? '#a096ad' : '#c3bbd0'); } }
  x2.globalAlpha = 1;
}

/* ---------- avatar y tarjeta ---------- */
/** Dibuja con las funciones del juego sobre otro lienzo */
function enLienzo(k, fn) { const a = x2; x2 = k.getContext('2d'); x2.imageSmoothingEnabled = false; try { fn(); } finally { x2 = a; } }
const AVC = [['#ffd76a', '#ff8a5c'], ['#8be9fd', '#4b58c8'], ['#ffb0d6', '#a0409a'], ['#a8f0b0', '#2a8a78'], ['#d7b8ff', '#5a2f9c']], AVQ = ['Sola la mascota', 'Conmigo', 'Los tres'];
function pintaAvatar(id, col, q) {
  const n = [36, 58, 70][q], z = Math.floor(800 / n), p = canvas(n, n), me = yoCasa(), k = canvas(n * z, n * z), x = k.getContext('2d');
  enLienzo(p, () => {
    const [a, b] = AVC[col]; x2.drawImage(skyTex([a, a, b, b], n), 0, 0, 64, n, 0, 0, n, n); for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283; for (let r = n * .3; r < n; r += 3) { x2.globalAlpha = .16; R(n / 2 + Math.cos(an) * r, n * .56 + Math.sin(an) * r, 3, 3, '#ffffff'); } } x2.globalAlpha = 1; glow(n / 2, n * .56, n * .5 | 0, '#fff6d8', .55);
    const dog = PETS[id].dog, [hx, hy] = dog ? [31, 11] : [25, 12], pon = (X, Y) => drawPet(id, X + 23 - hx, Y + 37 - hy, false, false, 0);
    if (q === 0) pon(18, 22); else { const h = (i, X, fl) => spr(heroSprite(i, 'joy'), X - 22, n - 47, fl); if (q === 2) { h(me, 19); h(1 - me, 51, true); pon(35, 53); } else { h(me, 19); pon(39, 34); } }
  });
  x.imageSmoothingEnabled = false; x.drawImage(p, 0, 0, k.width, k.height); return k;
}
function avatar(id, col = reinoDe(id), q = 0) {
  comparte(pintaAvatar(id, col, q), PETS[id].n, 'Avatar de ' + PETS[id].n, c => {
    const f = el('div', '', 'avc', c); AVC.forEach(([a, b], i) => { const o = btn('', () => avatar(id, i, q), '', f); o.style.background = 'linear-gradient(' + a + ',' + b + ')'; o.setAttribute('aria-label', 'Fondo ' + (i + 1)); o.setAttribute('aria-pressed', i === col); });
    const t = el('div', '', 'tres', c); AVQ.forEach((n, i) => btn(i ? n : 'Solo ' + PETS[id].n, () => avatar(id, col, i), '', t).setAttribute('aria-pressed', i === q));
  });
}
function parte(x, t, ancho) { const l = ['']; for (const w of t.split(' ')) { const s = (l[l.length - 1] + ' ' + w).trim(); if (x.measureText(s).width > ancho && l[l.length - 1]) l.push(w); else l[l.length - 1] = s; } return l; }
function pintaTarjeta(id) {
  const lv = reinoDe(id), W = 1080, H = 1350, k = canvas(W, H), x = k.getContext('2d'), p = canvas(98, 78), q = PETS[id];
  enLienzo(p, () => {
    const th = THEMES[lv]; x2.drawImage(skyTex(th.sky, 200), 0, 0, 98, 150, 0, 0, 98, 78); layers(lv).forEach(([l], n) => x2.drawImage(l, 200 + n * 12, 60, 196, 230, 0, -6, 98, 115)); glow(49, 40, 44, q.c, .6); glow(49, 40, 30, '#fff6d8', .5); tiles({ x: -4, y: 64, w: 110, h: 60 }, th.g, 0); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; R(49 + Math.cos(a) * 34, 40 + Math.sin(a) * 27, 1, 1, i % 2 ? '#ffffff' : q.c); }
    drawPet(id, 49, 66, false, false, 0); if (id === 0) [0, 1, 2, 3].forEach(n => drawKit(n, 12 + n * 9 + (n > 1 ? 50 : 0), 70, n > 1, 0)); x2.drawImage(fruitSprite(q.c), 76, 8);
  });
  const F = (z, c, t, X, Y, al = 'center') => { x.font = z + 'px ' + PF; x.textAlign = al; x.fillStyle = c; x.fillText(t, X, Y); };
  x.fillStyle = '#ffd76a'; x.fillRect(0, 0, W, H); x.fillStyle = '#7a5520'; x.fillRect(14, 14, W - 28, H - 28); x.fillStyle = '#1d1547'; x.fillRect(26, 26, W - 52, H - 52); x.fillStyle = q.c; x.fillRect(46, 46, W - 92, 118); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(46, 46, W - 92, 10); F(46, '#1c1230', q.n.toUpperCase(), 78, 128, 'left'); F(24, '#1c1230', '♥'.repeat(corazones(id)) + '♡'.repeat(5 - corazones(id)), W - 78, 122, 'right');
  x.imageSmoothingEnabled = false; x.fillStyle = '#0d0a24'; x.fillRect(46, 178, W - 92, 794); x.drawImage(p, 54, 186, 972, 778);
  F(26, q.c, q.f + ' · ' + q.p, W / 2, 1030); x.font = '19px ' + PF; parte(x, q.d, 900).forEach((l, i) => F(19, '#ffffff', l, W / 2, 1076 + i * 34)); const lem = '«' + LEMA[id] + '»'; x.font = '23px ' + PF; parte(x, lem, 920).forEach((l, i) => F(23, '#ffe29a', l, W / 2, 1172 + i * 40));
  x.fillStyle = '#4a3d86'; x.fillRect(80, 1244, W - 160, 4); F(17, '#cfd6ff', V.name + ' · Luz del Rey', W / 2, 1284); F(13, '#a89ad0', location.host, W / 2, 1310); return k;
}
const tarjeta = id => comparte(pintaTarjeta(id), PETS[id].n, 'Tarjeta de ' + PETS[id].n);
