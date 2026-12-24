// Juega un reino en línea con el audio encendido y revisa que los dos oigan los eventos. Antes: npm run dev
let pw; try { pw = require('playwright'); } catch { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const U = process.env.URL || 'http://127.0.0.1:8787', path = require('path');
(async () => {
  const b = await pw.chromium.launch({ args: ['--no-proxy-server', '--autoplay-policy=no-user-gesture-required'] }), P = []; let bad = 0; const ok = (n, v) => { console.log(v ? 'BIEN ' : 'FALLA', n); if (!v) bad++; };
  for (let i = 0; i < 2; i++) { const p = await (await b.newContext({ viewport: { width: 390, height: 780 } })).newPage(); p.on('pageerror', e => { console.log('ERROR', e.message); bad++; }); await p.addInitScript(() => { window.SIN_PORTADA = 1; }); P.push(p); }
  const [A, B] = P; await A.goto(U); await A.click('text=JUGAR A DISTANCIA'); await A.click('text=CREAR SALA'); await A.waitForFunction(() => NET.st === 'dentro'); await B.goto(U + '/s/' + await A.evaluate(() => NET.code)); await B.click('text=ENTRAR'); await B.waitForFunction(() => NET.peer);
  for (const p of P) { await p.addScriptTag({ path: path.join(__dirname, 'robot.js') }); await p.evaluate(() => { audio(); window.OIDO = {}; window.CANTO = new Set(); const f = window.suena; window.suena = (n, t, x) => { OIDO[n] = (OIDO[n] || 0) + 1; f(n, t, x); }; const s = window.step; window.step = dt => { if (!paused()) robot(dt); if (SND.song) CANTO.add(SND.song.id); s(dt); }; }); }
  await A.evaluate(() => { V.pets = [3, 9]; save(); newGame(0, 2); }); for (const p of P) await p.waitForFunction(() => mode === 'end', null, { timeout: 75000 }); await A.waitForTimeout(2000);
  const o = await Promise.all(P.map(p => p.evaluate(() => [OIDO, [...CANTO, SND.song.id], SND.ctx.state])));
  o.forEach(([s, c, e], i) => { const f = ['inicio', 'jump', 'land', 'fruit', 'altar', 'lever', 'gate', 'rock', 'tell', 'charge', 'golpejefe', 'muerejefe', 'plenitud', 'win', 'estrella'].filter(k => !s[k]); ok((i ? 'invitado' : 'anfitrión') + ': ' + Object.keys(s).length + ' efectos distintos' + (f.length ? ', faltan ' + f : ''), !f.length); ok('  música del reino, del jefe y de la victoria', [0, 8, 6].every(k => c.includes(k)) && e === 'running'); });
  const d = await A.evaluate(() => new Set(SONGS.slice(0, 5).concat(SONGS.slice(8)).map(s => s.m.join())).size); ok('dieciséis melodías distintas (reinos, jefes, expediciones y portada)', d === 16); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FALLA', e.message); process.exit(1); });
