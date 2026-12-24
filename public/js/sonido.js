// Música chiptune original y efectos, sintetizados en vivo.
// "Himno de la Luz" es el tema principal; los reinos lo varían o tienen su propia melodía.
const SND = { on: true, ctx: null, song: null, next: 0, bar: 0 };
try { SND.on = localStorage.getItem('frutos-snd') !== '0'; } catch (e) {}
const VOL = .55, N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = s => { const m = s.match(/^([A-G])([#b]?)(\d)$/); return 12 * (+m[3] + 1) + N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }, hz = n => 440 * 2 ** ((n - 69) / 12);

/* Cada compás: "acorde/bajo | nota:pulsos ..." ; '-' es silencio */
const A1 = ['C|G4:1 E5:1.5 D5:.5 C5:1', 'G/B|D5:2 B4:1 G4:1', 'Am|A4:1 C5:1 E5:1.5 D5:.5', 'Em/G|B4:3 G4:1', 'F|A4:1 F5:1.5 E5:.5 D5:1', 'C/E|E5:2 C5:1 G4:1', 'Dm|F4:1 A4:1 D5:1.5 C5:.5', 'Gsus|C5:2 B4:2'];
const A2 = [...A1.slice(0, 5), 'C/E|G5:2 E5:1 C5:1', 'Fm|F5:1.5 Eb5:.5 D5:1 C5:1', 'C|C5:3 -:1'];
const B1 = ['F|C5:1 A5:2 G5:1', 'G|G5:1.5 F5:.5 D5:2', 'Em|B4:1 G5:2 F5:1', 'Am|E5:3 C5:1', 'Dm|D5:1 F5:1 A5:1.5 G5:.5', 'Fm|F5:1 Ab5:2 G5:1', 'C/G|E5:1.5 G5:.5 C6:2', 'G|B5:1.5 A5:.5 G5:2'];
const HYMN = [...A1, ...A2, ...B1, ...A2];
const NANA = ['Am|E5:2 C5:1', 'F|A4:2 C5:1', 'C|G5:2 E5:1', 'G|D5:3', 'Dm|F5:1.5 E5:.5 D5:1', 'Am|E5:1 C5:1 A4:1', 'E|B4:1 G#4:1 B4:1', 'Am|A4:3', 'F|A5:2 F5:1', 'G|G5:2 D5:1', 'C|E5:1 G5:1 C6:1', 'Am|A5:3', 'Dm|F5:1.5 G5:.5 A5:1', 'Am/E|E5:2 C5:1', 'E|D5:1 C5:1 B4:1', 'Am|A4:3'];
const CAMINO = ['Am|A4:1 B4:.5 C5:.5 E5:2', 'G|D5:1.5 C5:.5 B4:2', 'F|C5:1 D5:.5 E5:.5 A5:2', 'C|G5:2 E5:2', 'F|F5:1.5 E5:.5 C5:2', 'C/E|E5:1.5 D5:.5 C5:2', 'Dm|D5:1 F5:1 E5:1 D5:1', 'E|E5:2 G#4:1 B4:1', 'F|A5:2 G5:1 F5:1', 'G|G5:1.5 A5:.5 B5:2', 'Em|G5:1 E5:1 B4:2', 'Am|C5:3 E5:1', 'F|F5:1 A5:2 G5:1', 'C/G|E5:2 G5:2', 'E|D5:1 C5:1 B4:2', 'Am|A4:3 -:1'];
const PRUEBA = ['Cm|G4:1 Eb5:1.5 D5:.5 C5:1', 'Gm/Bb|D5:2 Bb4:1 G4:1', 'Ab|Ab4:1 C5:1 Eb5:1.5 D5:.5', 'Eb/G|Bb4:3 G4:1', 'Fm|Ab4:1 F5:1.5 Eb5:.5 D5:1', 'Cm|Eb5:2 C5:1 G4:1', 'Ab|C5:1 Eb5:1 Ab5:1.5 G5:.5', 'G|G5:2 B4:2'];
// notas por pulso de arpegio, instrumento y ambiente de cada canción
const SONGS = [
  { m: HYMN, bpm: 88, key: 2, beats: 4, lead: 'dulce', arp: 1, drum: 1 },                 // Bosque
  { m: NANA, bpm: 84, key: 0, beats: 3, lead: 'caja', arp: 1, pad: 1.2, echo: 1.4 },       // Cumbres
  { m: CAMINO, bpm: 80, key: -2, beats: 4, lead: 'flauta', arp: 1, drum: .7 },            // Desierto
  { m: [...B1, ...A2, ...A1, ...A2], bpm: 76, key: 5, beats: 4, lead: 'caja', arp: 1, pad: 1.1, echo: 1.3 }, // Nubes
  { m: [...HYMN], bpm: 72, key: 3, beats: 4, lead: 'dulce', arp: 1, pad: 1.7, second: 1, drum: .6 },  // Ciudad de Luz
  { m: HYMN, bpm: 68, key: 0, beats: 4, lead: 'dulce', arp: 1, pad: 1.4, second: 1 },      // Inicio
  { m: PRUEBA, bpm: 126, key: 0, beats: 4, lead: 'dulce', arp: 1, drum: 1.6, boss: 1 },   // Jefes
  { m: [...A1, ...A2], bpm: 52, key: -3, beats: 4, lead: 'nada', arp: .5, pad: 1.8 }       // Narración
];
const TRI = { '': [0, 4, 7], m: [0, 3, 7], sus: [0, 5, 7] };
function chord(s) { const [c, b] = s.split('/'), m = c.match(/^([A-G][#b]?)(m|sus)?$/), pc = midi(m[1] + '0') % 12; return { pc, t: TRI[m[2] || ''].map(i => pc + i), bass: b ? midi(b + '0') % 12 : pc }; }
const SCORE = SONGS.map(s => s.m.map(l => { const [c, r] = l.split('|'); let t = 0; return { c: chord(c), n: r.split(' ').map(x => { const [p, d] = x.split(':'), o = { t, d: +d, n: p === '-' ? null : midi(p) }; t += +d; return o; }) }; }));

function build_(a) {
  const G = (v, to) => { const g = a.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, lim = a.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 6; lim.connect(a.destination);
  SND.g = G(SND.on ? VOL : 0, lim); SND.mus = G(1, SND.g); SND.fx = G(1, SND.g); SND.voz = G(1.1, a.destination);
  const wave = d => { const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) im[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * d); return a.createPeriodicWave(re, im); }; SND.w = { p12: wave(.125), p25: wave(.25), p50: wave(.5) };
  // sala: eco con repeticiones suaves y una reverberación larga
  const len = a.sampleRate * 3 | 0, ir = a.createBuffer(2, len, a.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < len; i++) { const t = i / a.sampleRate; y += ((Math.random() * 2 - 1) - y) * (.5 * Math.exp(-t * 1.2) + .05); d[i] = y * Math.exp(-t * 2.1) * Math.min(1, t * 40); } }
  const rev = a.createConvolver(); rev.buffer = ir; const rg = G(.9, SND.mus); rev.connect(rg); SND.rev = G(1, rev);
  const dl = a.createDelay(2), fb = G(.34), lp = a.createBiquadFilter(), eg = G(.4, SND.mus); lp.frequency.value = 2200; dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(eg); lp.connect(SND.rev); SND.dl = dl; SND.echo = G(1, dl);
  const nb = a.createBuffer(1, a.sampleRate, a.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; SND.noise = nb;
}
function audio() { if (!SND.ctx) try { SND.ctx = new (window.AudioContext || window.webkitAudioContext)(); build_(SND.ctx); if (SND.song) SND.mus.gain.value = GAIN[SND.song.id]; if (SND.song) SND.next = SND.ctx.currentTime + .15; } catch (e) {} if (SND.ctx && SND.ctx.state !== 'running') SND.ctx.resume().catch(() => {}); }
// El navegador solo permite sonido tras un toque, y puede volver a pausarlo: cualquier toque lo reactiva.
for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => audio(), { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden && SND.ctx && SND.ctx.state !== 'running') SND.ctx.resume().catch(() => {}); });
/** Una nota: onda, ataque, caída hasta 's', soltura, vibrato que entra tarde, brillo, paneo y envíos a sala y eco. */
function note(f, t, d, o) {
  const a = SND.ctx, v = a.createGain(), end = t + d + (o.r || .1), pan = a.createStereoPanner ? a.createStereoPanner() : null, lp = a.createBiquadFilter(); lp.frequency.value = o.lp || 6000; lp.Q.value = .3;
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(o.v, t + o.a); v.gain.setTargetAtTime(o.v * o.s, t + o.a, o.k || .15); v.gain.setTargetAtTime(0, t + Math.max(o.a, d), (o.r || .1) / 3);
  for (const dt of o.det || [0]) { const s = a.createOscillator(); if (SND.w[o.w]) s.setPeriodicWave(SND.w[o.w]); else s.type = o.w; s.frequency.value = f; s.detune.value = dt; if (o.vib && d > .45) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = 5.1; lg.gain.setValueAtTime(0, t); lg.gain.setValueAtTime(0, t + .28); lg.gain.linearRampToValueAtTime(o.vib, t + .7); l.connect(lg); lg.connect(s.detune); l.start(t); l.stop(end); } s.connect(lp); s.start(t); s.stop(end); }
  lp.connect(v); let out = v; if (pan) { pan.pan.value = o.pan || 0; v.connect(pan); out = pan; } out.connect(SND.mus); if (o.rv) { const g = a.createGain(); g.gain.value = o.rv; out.connect(g); g.connect(SND.rev); } if (o.ec) { const g = a.createGain(); g.gain.value = o.ec; out.connect(g); g.connect(SND.echo); }
}
function hiss(t, d, v, f) { const a = SND.ctx, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = SND.noise; b.type = 'bandpass'; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + d); s.connect(b); b.connect(g); g.connect(SND.mus); s.start(t, Math.random() * .5, d + .05); }
const LEAD = {
  dulce: { w: 'p25', a: .025, s: .62, r: .22, v: .105, vib: 13, lp: 3000, rv: .32, ec: .3 }, flauta: { w: 'p50', a: .05, s: .75, r: .25, v: .085, vib: 17, lp: 2300, rv: .4, ec: .32 },
  caja: { w: 'triangle', a: .006, s: .18, k: .35, r: .7, v: .26, vib: 0, lp: 5000, rv: .5, ec: .42 }, nada: null
};
function playBar(id, i, t, first) {
  const s = SONGS[id], B = SCORE[id], b = B[i], q = 60 / s.bpm, K = s.key, L = LEAD[s.lead], pass = Math.floor(i / 8), c = b.c, intro = first < (s.boss ? 0 : 2);
  // bajo de triángulo, cálido
  const bass = 36 + (c.bass + K + 24) % 12 + ((c.bass + K + 24) % 12 < 3 ? 12 : 0), bn = (m, at, d, v = .24) => note(hz(m), t + at * q, d * q, { w: 'triangle', a: .012, s: .6, r: .16, v, lp: 900 });
  if (s.boss) for (let k = 0; k < 8; k++) bn(bass + (k % 4 === 3 ? 12 : 0), k / 2, .4, .22); else if (s.beats === 3) { bn(bass, 0, 2.6); } else { bn(bass, 0, 2.3); bn(bass + (c.bass === c.pc ? 7 : 12), 2.5, 1.3, .15); }
  // arpegio en corcheas que sube y baja, como agua
  const base = 60, tones = c.t.map(x => { let n = base + (x + K + 120) % 12; return n < 62 ? n + 12 : n; }).sort((x, y) => x - y), up = [tones[0] - 12, tones[1] - 12, tones[2] - 12, tones[0], tones[1], tones[0], tones[2] - 12, tones[1] - 12], n = s.beats * 2;
  for (let k = 0; k < n; k++) note(hz(up[k % 8]), t + k * q / 2, q * .42, { w: 'p12', a: .008, s: .3, k: .1, r: .16, v: (.038 + (k ? 0 : .01)) * s.arp * (k % 2 ? .82 : 1), lp: 2300, pan: k % 2 ? .32 : -.32, rv: .25, ec: .14 });
  // coro suave
  if (s.pad) for (const [j, m] of tones.entries()) note(hz(m), t, s.beats * q * .98, { w: 'triangle', det: [-7, 7], a: .5, s: .9, r: .9, v: .022 * s.pad, lp: 1500, pan: (j - 1) * .5, rv: .7 });
  if (!intro && L) for (const m of b.n) if (m.n != null) {
    const at = t + m.t * q, d = m.d * q * .95, soft = pass % 2 ? 1 : .92; note(hz(m.n + K + (s.lead === 'caja' ? 12 : 0)), at, d, { ...L, v: L.v * soft * (s.boss ? .85 : 1), ec: L.ec * (s.echo || 1) });
    // segunda voz: la nota del acorde que queda debajo de la melodía
    if ((s.second || pass === 2 || pass === 3) && m.d >= 1) { const u = m.n + K; let h = null; for (const x of c.t) for (let o = 3; o < 8; o++) { const y = 12 * o + (x + K + 120) % 12; if (y <= u - 3 && (h == null || y > h)) h = y; } if (h != null && u - h < 10) note(hz(h), at, d, { w: 'p50', a: .05, s: .7, r: .25, v: .032, lp: 1900, pan: .25, rv: .4 }); }
  }
  // destello de campana al abrir cada frase
  if (i % 8 === 0 && !s.boss) [12, 19, 24].forEach((x, k) => note(hz(tones[0] + x), t + k * q * .25, .1, { w: 'sine', a: .004, s: .05, k: .3, r: 1.2, v: .035, pan: .4 - k * .4, rv: .8, ec: .3 }));
  if (s.drum && !intro) for (let k = 0; k < s.beats; k++) { if (s.boss) { if (k % 2 === 0) note(70, t + k * q, .06, { w: 'sine', a: .003, s: .2, r: .12, v: .3, lp: 400 }); else hiss(t + k * q, .13, .05, 1800); hiss(t + (k + .5) * q, .03, .02, 7000); } else { hiss(t + (k + .5) * q, .045, .011 * s.drum, 7500); if (k === 2) hiss(t + k * q, .1, .013 * s.drum, 2600); } }
  return s.beats * q;
}
const GAIN = [2.4, 1.7, 2.5, 1.5, 2.2, 2.2, 2, 1.1]; // iguala el volumen entre canciones
const HOME = 5, BOSSM = 6, NARR = 7;
function music(k, root, boss) { const id = k == null ? null : boss ? BOSSM : root === 0 && k === 3 && mode === 'home' ? HOME : k; if (id == null) { SND.song = null; return; } if (SND.song && SND.song.id === id) return; SND.song = { id }; SND.bar = 0; if (SND.ctx) { const t = SND.ctx.currentTime, g = SND.mus.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + .25); g.linearRampToValueAtTime(GAIN[id], t + .5); SND.next = t + .3; } }
setInterval(() => {
  const a = SND.ctx, s = SND.song; if (!a || !s || !SND.on || document.hidden || a.state !== 'running') return; if (SND.next < a.currentTime) SND.next = a.currentTime + .06;
  while (SND.next < a.currentTime + .4) { const B = SCORE[s.id], w = SONGS[s.id].boss ? 0 : 2, f = SND.bar++, i = f < w ? 0 : (f - w) % B.length; SND.dl.delayTime.value = 45 / SONGS[s.id].bpm; SND.next += playBar(s.id, i, SND.next, f); }
}, 120);

/* ---------- efectos ---------- */
function tone(f, t, d, type = 'square', v = .12, f2) { const a = SND.ctx, o = a.createOscillator(), g = a.createGain(), l = a.createBiquadFilter(); l.frequency.value = 4200; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(l); l.connect(g); g.connect(SND.fx); o.start(t); o.stop(t + d + .02); }
const FX = {
  jump: t => tone(260, t, .16, 'square', .045, 620), fruit: t => [880, 1175, 1568].forEach((f, i) => tone(f, t + i * .05, .12, 'triangle', .13)), gem: t => [784, 988, 1319, 1976].forEach((f, i) => tone(f, t + i * .07, .28, 'triangle', .16)),
  hurt: t => tone(320, t, .3, 'sawtooth', .09, 70), stomp: t => tone(180, t, .16, 'square', .11, 50), give: t => [523, 659, 784].forEach((f, i) => tone(f, t + i * .06, .24, 'triangle', .17)), power: t => [392, 587, 880, 1175].forEach((f, i) => tone(f, t + i * .04, .18, 'triangle', .12)),
  rock: t => { for (let i = 0; i < 6; i++) tone(120 - i * 12, t + i * .03, .12, 'sawtooth', .1, 40); }, free: t => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * .09, .3, 'triangle', .15)), down: t => [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * .13, .3, 'triangle', .17)),
  win: t => [523, 659, 784, 1047, 880, 1047, 1319].forEach((f, i) => tone(f, t + i * .14, .5, 'triangle', .16)), fuse: t => { for (let i = 0; i < 12; i++) tone(262 * 2 ** ([0, 4, 7, 12, 16, 19, 24, 19, 24, 28, 31, 36][i] / 12), t + i * .06, .5, 'triangle', .13); }, tell: t => tone(90, t, .45, 'sawtooth', .1, 170), click: t => tone(660, t, .06, 'triangle', .1), door: t => tone(140, t, .2, 'square', .05, 280)
};
const sfx = n => { if (SND.ctx && SND.on) FX[n](SND.ctx.currentTime); };
function toggleSound() { SND.on = !SND.on; if (SND.g) SND.g.gain.value = SND.on ? VOL : 0; try { localStorage.setItem('frutos-snd', SND.on ? '1' : '0'); } catch (e) {} }
