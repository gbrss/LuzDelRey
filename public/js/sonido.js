// Sonido retro hecho con osciladores: efectos y una melodía propia por reino.
const SND = { on: true, ctx: null, song: null, next: 0, i: 0 };
try { SND.on = localStorage.getItem('frutos-snd') !== '0'; } catch (e) {}
function audio() { if (!SND.ctx) try { SND.ctx = new (window.AudioContext || window.webkitAudioContext)(); SND.g = SND.ctx.createGain(); SND.g.gain.value = SND.on ? .5 : 0; SND.g.connect(SND.ctx.destination); } catch (e) {} if (SND.ctx && SND.ctx.state === 'suspended') SND.ctx.resume(); }
function tone(f, t, d, type = 'square', v = .12, f2) { const a = SND.ctx, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(SND.g); o.start(t); o.stop(t + d + .02); }
const FX = {
  jump: t => tone(260, t, .16, 'square', .07, 620), fruit: t => [880, 1175, 1568].forEach((f, i) => tone(f, t + i * .05, .1, 'square', .07)), gem: t => [784, 988, 1319, 1976].forEach((f, i) => tone(f, t + i * .07, .2, 'triangle', .2)),
  hurt: t => tone(320, t, .3, 'sawtooth', .13, 70), stomp: t => tone(180, t, .16, 'square', .15, 50), give: t => [523, 659, 784].forEach((f, i) => tone(f, t + i * .06, .18, 'triangle', .2)), power: t => [392, 587, 880, 1175].forEach((f, i) => tone(f, t + i * .04, .16, 'square', .06)),
  rock: t => { for (let i = 0; i < 6; i++) tone(120 - i * 12, t + i * .03, .12, 'sawtooth', .13, 40); }, free: t => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * .09, .2, 'square', .08)), down: t => [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * .13, .25, 'triangle', .2)),
  win: t => [523, 523, 523, 698, 880, 784, 880, 1047].forEach((f, i) => tone(f, t + i * .13, .3, 'square', .09)), fuse: t => { for (let i = 0; i < 12; i++) tone(262 * 2 ** (i * 2 / 12), t + i * .05, .3, 'triangle', .16); }, tell: t => tone(90, t, .45, 'sawtooth', .14, 170), click: t => tone(660, t, .06, 'square', .06), door: t => tone(140, t, .2, 'square', .08, 280)
};
const sfx = n => { if (SND.ctx && SND.on) FX[n](SND.ctx.currentTime); };
const CH = [[0, 5, 7, 0], [0, 8, 3, 10], [0, 1, 5, 0], [0, 9, 5, 7], [0, 5, 10, 7]], MN = [0, 1, 1, 0, 0], MEL = [4, 2, 0, 2, 4, 4, 4, -1, 2, 2, 5, -1, 4, 2, 1, -1, 0, 2, 4, 6, 5, 4, 2, -1, 1, 2, 3, 1, 2, -1, 0, -1];
function music(k, root, boss) { SND.song = { k, root, boss }; SND.i = 0; if (SND.ctx) SND.next = SND.ctx.currentTime + .1; }
setInterval(() => {
  const a = SND.ctx, s = SND.song; if (!a || !s || !SND.on || document.hidden) return; if (SND.next < a.currentTime) SND.next = a.currentTime + .05;
  while (SND.next < a.currentTime + .25) {
    const i = SND.i++, bar = (i >> 3) % 4, r = CH[s.k][bar] + s.root, hz = n => 130.81 * 2 ** (n / 12), sc = MN[s.k] || s.boss ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], t = SND.next, st = s.boss ? .13 : .19;
    if (i % 2 === 0) tone(hz(r - 12 + (i % 4 ? 7 : 0)), t, st * 1.8, 'triangle', .17);
    tone(hz(r + 12 + [0, MN[s.k] || s.boss ? 3 : 4, 7, 12][i % 4]), t, st * .8, 'square', .018);
    const m = MEL[(i + (i >> 5) * 8) % 32]; if (m >= 0) tone(hz(s.root + 24 + sc[m % 7]), t, st * 1.6, 'square', .038);
    if (s.boss && i % 2) tone(70, t, .05, 'square', .09, 30);
    SND.next += st;
  }
}, 90);
function toggleSound() { SND.on = !SND.on; if (SND.g) SND.g.gain.value = SND.on ? .5 : 0; try { localStorage.setItem('frutos-snd', SND.on ? '1' : '0'); } catch (e) {} }
