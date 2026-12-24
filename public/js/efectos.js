// Efectos de sonido: poderes, animales, jefes, trampas y eventos. Todo sintetizado, sin archivos.
// volumen de cada efecto, medido para que se oiga sobre la música sin tapar lo importante
const FXG = {aire: 4, jump: 8.9, land: 4.0, bounce: 5.0, fruit: 3.2, gem: 1.8, lost: 10.0, give: 2.5, plenitud: 2.0, altar: 1.6, lever: 2.8, gate: 5.6, gate2: 2.5, hurt: 10.0, down: 2.0, tic: 20, latido: 1.8, revive: 1.8, falla: 2.2, p0: 1.8, p1: 2.0, p2: 4.5, p3: 6.3, p4: 2.2, p5: 2.5, p6: 8.9, p7: 1.4, p8: 1.6, p9: 10.0, finpoder: 3.5, animal: 5.0, free: 2.5, fuse: 1.6, finfusion: 2.2, stomp: 8.9, tell: 2.8, charge: 3.5, slam: 7.9, impacto: 2.2, shoot: 7.9, tink: 8.9, golpejefe: 4.5, muerejefe: 2.0, rock: 3.5, cruje: 20, cae: 5.6, hielo1: 20, hielo2: 4.0, rayo: 6.3, inicio: 1.8, win: 2.8, estrella: 1.8, noestrella: 7.1, bendice: 2.5, sube: 3.2, click: 8.9, llega: 2.8, seva: 3.5, c0: 10.0, c1: 11.2, c2: 14.1, c3: 2.0};
const FXT = {}; let bus = null, busK = 1;
const sfx = (n, x) => { if (!SND.ctx || !SND.on || !FX[n] || SND.ctx.state !== 'running') return; const t = SND.ctx.currentTime; if (t - (FXT[n] || -1) < .05) return; FXT[n] = t; suena(n, t + .005, x); };
function suena(n, t, x) { busK = FXG[n] || 1; bus = SND.ctx.createGain(); bus.gain.value = busK; bus.connect(SND.fx); FX[n](t, x); bus = null; busK = 1; }
/** Tono con deslizamiento: f a f2; o.w onda, o.v volumen, o.a ataque, o.lp brillo, o.rv eco de sala, o.p paneo */
function tn(f, t, d, o = {}) {
  const a = SND.ctx, s = a.createOscillator(), g = a.createGain(), l = a.createBiquadFilter(), w = o.w || 'triangle', v = o.v || .14; if (SND.w[w]) s.setPeriodicWave(SND.w[w]); else s.type = w; l.frequency.value = o.lp || 4500; if (o.q) { l.type = 'bandpass'; l.Q.value = o.q; }
  s.frequency.setValueAtTime(f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + d * (o.m ? .4 : 1)); if (o.m) s.frequency.exponentialRampToValueAtTime(o.m, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.a || .006)); g.gain.exponentialRampToValueAtTime(.0005, t + d); s.connect(l); l.connect(g); sale(g, o); s.start(t); s.stop(t + d + .03);
}
function sale(g, o) { const a = SND.ctx; let e = g; if (o.p && a.createStereoPanner) { e = a.createStereoPanner(); e.pan.value = o.p; g.connect(e); } e.connect(bus || SND.fx); if (o.rv) { const r = a.createGain(); r.gain.value = o.rv * busK; e.connect(r); r.connect(SND.fxr); } }
/** Ruido filtrado: soplos, golpes, cristales */
function rd(t, d, v, f, f2, o = {}) { const a = SND.ctx, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = SND.noise; s.loop = true; b.type = o.t || 'bandpass'; b.Q.value = o.q || .9; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.a || .008)); g.gain.exponentialRampToValueAtTime(.0004, t + d); s.connect(b); b.connect(g); sale(g, o); s.start(t, Math.random() * .6); s.stop(t + d + .03); }
const st_ = n => 523.25 * 2 ** (n / 12), arp = (t, ns, dt, d, o) => ns.forEach((n, i) => tn(st_(n), t + i * dt, d, o));
const campana = (t, n, v = .12, d = 1.1) => { for (const [k, a] of [[1, 1], [2.01, .5], [3.02, .25]]) tn(st_(n) * k, t, d / k ** .4, { w: 'sine', v: v * a, rv: .7, lp: 9000 }); };
const maullido = (t, k = 1, d = .36) => { for (const [w, v, q] of [['sawtooth', .16, 1100], ['p25', .07, 2300]]) tn(520 * k, t, d, { w, v, f2: 900 * k, m: 470 * k, a: .04, lp: q * k ** .5, q: 1.6, rv: .15 }); };
const ladrido = (t, k = 1) => [0, .17].forEach(z => { tn(430 * k, t + z, .11, { w: 'sawtooth', v: .17, f2: 210 * k, lp: 1500 }); rd(t + z, .07, .11, 900 * k, 500); });
const rugido = (t, d = 1.1, v = .2) => { for (const f of [62, 78, 93]) tn(f, t, d, { w: 'sawtooth', v, f2: f * 1.7, m: f * .7, a: .16, lp: 720, rv: .5 }); rd(t, d, v * .9, 260, 150, { a: .15, q: .7, rv: .4 }); };
const VOZ_ANIMAL = [.95, 1.1, 1.05, 1.35, 1, 1.3, 1.15, .85, 1.25, 1];

const FX = {
  /* moverse */
  jump: t => { tn(250, t, .17, { w: 'p50', v: .06, f2: 590, lp: 2600 }); rd(t, .07, .025, 1800, 3200); }, land: t => { tn(120, t, .08, { v: .11, f2: 62 }); rd(t, .06, .035, 500, 260); }, bounce: t => { tn(190, t, .42, { w: 'p50', v: .1, f2: 880, lp: 2400, rv: .2 }); tn(380, t + .05, .34, { v: .09, f2: 1500 }); },
  /* frutos y premios */
  fruit: t => arp(t, [9, 14, 19], .05, .15, { v: .13, rv: .15 }), gem: t => [7, 11, 16, 23].forEach((n, i) => campana(t + i * .08, n, .08, .8)), lost: t => arp(t, [7, 3], .08, .13, { w: 'p50', v: .06 }), give: t => arp(t, [0, 4, 7, 12], .06, .3, { v: .14, rv: .35 }),
  plenitud: t => { arp(t, [0, 4, 7, 12, 16, 19, 24], .07, .5, { v: .12, rv: .5 }); [0, 7, 12, 16].forEach(n => tn(st_(n - 12), t + .5, 1.4, { v: .07, a: .08, rv: .6 })); },
  altar: t => { campana(t, 0, .13, 1.8); campana(t + .16, 7, .1, 1.6); rd(t, .5, .035, 700, 2600, { a: .1 }); }, lever: t => { tn(300, t, .07, { w: 'square', v: .06 }); arp(t + .09, [7, 12, 19], .07, .3, { v: .11, rv: .3 }); }, gate: t => { rd(t, .3, .05, 300, 1500); tn(st_(-5), t, .35, { v: .09, f2: st_(7), rv: .3 }); }, gate2: t => { tn(st_(5), t, .3, { v: .08, f2: st_(-8) }); tn(80, t + .22, .14, { v: .16, f2: 50 }); },
  /* daño y rescate */
  hurt: t => { tn(330, t, .28, { w: 'sawtooth', v: .1, f2: 80, lp: 1800 }); rd(t, .14, .07, 1200, 400); }, down: t => arp(t, [4, 0, -4, -9], .16, .5, { v: .15, rv: .5 }), tic: t => tn(st_(12), t, .07, { w: 'p50', v: .05 }), latido: t => [0, .17].forEach((z, i) => tn(68, t + z, .16, { w: 'sine', v: i ? .2 : .28, f2: 44 })), revive: t => { arp(t, [-5, 0, 4, 7, 12, 16], .08, .55, { v: .14, rv: .5 }); campana(t + .5, 19, .09); }, falla: t => { arp(t, [0, -1, -5, -8, -12], .2, .7, { v: .13, rv: .6 }); },
  /* poderes, uno por animal */
  p0: t => { [0, 7, 12].forEach((n, i) => tn(st_(n - 12), t + i * .05, 1.1, { v: .1, a: .12, rv: .5 })); tn(st_(0), t, .5, { w: 'sine', v: .1, f2: st_(12), rv: .4 }); rd(t, .5, .03, 2500, 6000, { a: .2 }); },   // Aurora: escudo
  p1: t => { [24, 21, 19, 16, 12, 9].forEach((n, i) => campana(t + i * .07, n, .055, 1.2)); rd(t, 1.1, .06, 5200, 700, { a: .1, q: 2, rv: .4 }); },                                                              // Amatista: calma
  p2: t => { rd(t, .22, .13, 1200, 7000, { q: 1.6 }); tn(1400, t + .03, .5, { w: 'p12', v: .06, f2: 2900, lp: 8000, rv: .4 }); tn(2100, t + .06, .7, { w: 'sine', v: .06, rv: .6 }); },                              // Mikael: espada
  p3: t => { [0, .13].forEach(z => rd(t + z, .13, .12, 420, 1300, { a: .03 })); tn(st_(0), t, .36, { v: .1, f2: st_(16), rv: .35 }); },                                                                               // Serafiel: alas
  p4: t => { arp(t, [-5, 0, 4, 7, 11, 14, 19], .045, .4, { v: .1, rv: .5 }); [0, .2].forEach(z => tn(620, t + .35 + z, .19, { w: 'sine', v: .11, f2: 780, m: 560, a: .03, rv: .3 })); },                               // Castiel: rescate
  p5: t => { [0, .09, .18].forEach((z, i) => { tn(130 - i * 12, t + z, .13, { w: 'square', v: .09, f2: 60, lp: 700 }); rd(t + z, .06, .07, 700, 300); }); [0, 5, 7].forEach(n => tn(st_(n), t + .22, .7, { v: .07, rv: .5 })); }, // Querubiel: muro
  p6: t => { tn(st_(7), t, .8, { w: 'p50', v: .08, f2: st_(-17), lp: 1100, rv: .5 }); rd(t, .9, .07, 3800, 240, { a: .25, q: 1.4, rv: .4 }); },                                                                       // Jofiel: sombra
  p7: t => { [[0, 0], [4, .1], [7, .2], [11, .3], [14, .42]].forEach(([n, z]) => tn(st_(n), t + z, .9, { w: 'sine', v: .12, a: .05, rv: .6 })); tn(st_(-12), t, 1.2, { v: .08, a: .2 }); },                            // Sariel: sanar
  p8: t => { campana(t, 12, .13, 2); campana(t + .1, 19, .08, 1.6); rd(t, .8, .04, 1500, 8000, { a: .4 }); tn(st_(0), t, .8, { v: .07, f2: st_(12), a: .3, rv: .4 }); },                                             // Luna: luz
  p9: t => { rd(t, .34, .17, 380, 3600, { a: .02, q: 1.2 }); tn(140, t, .3, { w: 'sawtooth', v: .08, f2: 520, lp: 1300 }); },                                                                                       // Estrella: embestida
  finpoder: t => arp(t, [12, 7], .09, .2, { w: 'sine', v: .07 }), animal: (t, id) => PETS[id]?.dog ? ladrido(t, VOZ_ANIMAL[id]) : maullido(t, VOZ_ANIMAL[id]),
  free: (t, id) => { arp(t, [0, 4, 7, 12, 7, 12, 16, 24], .085, .35, { v: .12, rv: .4 }); rd(t, .12, .09, 3000, 1200); if (id != null) setTimeout(() => sfx('animal', id), 750); },
  fuse: t => { rugido(t + .1, 1.3, .17); arp(t, [0, 4, 7, 12, 16, 19, 24, 28, 31, 36], .07, .7, { v: .11, rv: .6 }); [0, 4, 7, 12].forEach(n => tn(st_(n), t + .8, 2, { v: .06, a: .15, rv: .7 })); }, finfusion: t => arp(t, [24, 19, 16, 12, 7, 0], .07, .4, { v: .08, rv: .4 }),
  /* enemigos y jefes */
  stomp: t => { tn(210, t, .15, { w: 'square', v: .09, f2: 55, lp: 1500 }); arp(t + .05, [12, 7, 3], .035, .08, { w: 'p50', v: .04 }); }, tell: t => { tn(82, t, .6, { w: 'sawtooth', v: .13, f2: 165, a: .1, lp: 900, rv: .3 }); tn(87, t, .6, { w: 'sawtooth', v: .1, f2: 175, a: .1, lp: 900 }); }, charge: t => { rd(t, .8, .13, 180, 900, { a: .06 }); tn(70, t, .8, { w: 'sawtooth', v: .12, f2: 130, lp: 600 }); }, slam: t => tn(110, t, .5, { w: 'p50', v: .1, f2: 420, lp: 1400 }),
  impacto: t => { tn(95, t, .55, { w: 'sine', v: .34, f2: 32 }); rd(t, .4, .16, 420, 90, { t: 'lowpass', rv: .4 }); }, shoot: t => [0, .07, .14].forEach((z, i) => tn(700 - i * 90, t + z, .2, { w: 'p25', v: .07, f2: 210, lp: 2400, rv: .2 })), tink: t => { tn(1900, t, .16, { w: 'p12', v: .07, lp: 8000, rv: .2 }); tn(2750, t, .1, { w: 'sine', v: .06 }); }, golpejefe: t => { tn(170, t, .28, { w: 'square', v: .13, f2: 48, lp: 1300 }); rd(t, .2, .13, 1500, 300); arp(t + .06, [12, 16, 19], .05, .2, { v: .1, rv: .3 }); },
  muerejefe: t => { [0, .16, .32, .5, .7].forEach((z, i) => { tn(150 - i * 18, t + z, .3, { w: 'sawtooth', v: .12, f2: 40, lp: 900 }); rd(t + z, .25, .12, 700, 160); }); [0, 4, 7, 12, 16].forEach((n, i) => tn(st_(n), t + 1.05 + i * .08, 2, { v: .09, a: .06, rv: .7 })); campana(t + 1.5, 24, .1, 2); },
  /* trampas */
  rock: t => { for (let i = 0; i < 7; i++) { tn(130 - i * 12, t + i * .045, .15, { w: 'square', v: .09, f2: 45, lp: 700 }); rd(t + i * .045, .1, .1, 1100 - i * 110, 260); } }, cruje: t => [0, .09, .16].forEach(z => rd(t + z, .04, .07, 1500, 700, { q: 3 })), cae: t => tn(420, t, .35, { v: .07, f2: 90 }), hielo1: t => [0, .06, .1].forEach((z, i) => tn(2300 + i * 500, t + z, .06, { w: 'p12', v: .035, lp: 9000 })), hielo2: t => { rd(t, .25, .09, 5200, 2300, { q: 1.5, rv: .3 }); [30, 26, 33].forEach((n, i) => tn(st_(n), t + i * .03, .25, { w: 'sine', v: .04, rv: .3 })); }, rayo: t => { tn(110, t, .4, { w: 'sawtooth', v: .05, f2: 240, lp: 1800 }); rd(t, .3, .035, 3200, 1500, { q: 3 }); },
  aire: t => rd(t, 1.2, .06, 500, 1900, { a: .3, q: 1.2, rv: .3 }),
  /* partida */
  inicio: t => { campana(t, -5, .11, 2); arp(t + .15, [0, 7, 12], .14, .7, { v: .1, rv: .5 }); }, win: t => { [[0, 0, .2], [0, .18, .2], [0, .36, .2], [5, .54, .5], [9, .9, .35], [7, 1.2, .25], [9, 1.42, .25], [12, 1.65, 1.5]].forEach(([n, z, d]) => { tn(st_(n), t + z, d + .15, { w: 'p25', v: .1, lp: 3200, rv: .4 }); tn(st_(n - 5), t + z, d + .15, { v: .09, rv: .3 }); }); [0, 4, 7, 12].forEach(n => tn(st_(n - 12), t + 1.65, 2, { v: .06, a: .08, rv: .6 })); }, estrella: (t, i = 0) => { campana(t, [12, 16, 19][i] || 12, .15, 1.4); arp(t, [24 + i * 3, 28 + i * 3], .05, .15, { w: 'sine', v: .06 }); }, noestrella: t => tn(st_(-5), t, .25, { v: .08, f2: st_(-9) }), bendice: t => arp(t, [[12, 19], [16, 23], [19, 28], [24, 31]][Math.random() * 4 | 0], .06, .4, { w: 'sine', v: .05, rv: .6 }), sube: t => arp(t, [0, 4, 7, 12], .09, .4, { v: .1, rv: .4 }),
  click: t => tn(st_(7), t, .07, { v: .1, f2: st_(12) }), llega: t => arp(t, [0, 7, 12], .1, .35, { v: .13, rv: .3 }), seva: t => arp(t, [12, 7, 0], .1, .35, { v: .1, rv: .3 }),
  c0: t => arp(t, [7, 12], .09, .16, { w: 'p50', v: .07 }), c1: t => arp(t, [7, 7], .13, .1, { w: 'p50', v: .07 }), c2: t => tn(st_(0), t, .2, { w: 'p50', v: .08, f2: st_(12) }), c3: t => { tn(st_(4), t, .3, { w: 'sine', v: .13, rv: .4 }); tn(st_(9), t + .13, .5, { w: 'sine', v: .13, rv: .5 }); }
};

/** Mira qué cambió desde el cuadro anterior y hace sonar lo que está a la vista. Sirve igual para anfitrión e invitado. */
function escucha(dt) {
  if (!SND.ctx || !G) return; const E = G.ear || (G.ear = { st: '', ice: [], beam: [], cr: [], air: [0, 0], tic: 0, lat: 0, t: {} }), b = G.boss, L = G.L, oye = x => x > cam - 40 && x < cam + vw + 40, propio = p => yo() < 0 || p.i === yo();
  if (b.st !== E.st) { if (b.on && !b.dead) { if (E.st === 'slam') sfx('impacto'); if (['tell', 'charge', 'slam', 'shoot'].includes(b.st)) sfx(b.st); } E.st = b.st; }
  L.ice.forEach((c, i) => { if (c.s !== E.ice[i]) { if (oye(c.x)) { if (c.s === 1) sfx('hielo1'); if (c.s === 3) sfx('hielo2'); } E.ice[i] = c.s; } });
  L.beams.forEach((m, i) => { const on = (G.t + m.p) % 3 < 1.2 && G.freeze <= 0; if (on !== E.beam[i]) { if (on && oye(m.x)) sfx('rayo'); E.beam[i] = on; } });
  G.dyn0.forEach((d, i) => { if (d.k !== 'crumb') return; const s = d.t > 1 ? 2 : d.t > 0 ? 1 : 0; if (s !== E.cr[i]) { if (oye(d.x) && s) sfx(s === 1 ? 'cruje' : 'cae'); E.cr[i] = s; } });
  for (const p of G.P) { if (!p.on) E.air[p.i] += dt; else { if (E.air[p.i] > .28 && p.on !== 'head' && oye(p.x)) sfx('land'); E.air[p.i] = 0; } }
  for (const [k, n] of [['shield', 'finpoder'], ['freeze', 'finpoder'], ['light', 'finpoder'], ['fuse', 'finfusion']]) { const v = G[k] > 0; if (E.t[k] && !v && !G.fade) sfx(n); E.t[k] = v; }
  const caido = G.P.find(p => p.down > 0); if (caido) { E.tic -= dt; if (E.tic <= 0) { E.tic = caido.down < 5 ? .5 : 1; sfx('tic'); } }
  if (!G.win && G.P.some(p => p.n === 1 && !p.down && propio(p))) { E.lat -= dt; if (E.lat <= 0) { E.lat = 1.5; sfx('latido'); } }
  if (G.win > .6) { E.lat -= dt; if (E.lat <= 0) { E.lat = .16; sfx('bendice'); } }
}
