// Cortes de conexión, regreso a media partida, sala llena y cambio de anfitrión. Antes: npm run dev
let pw; try { pw = require('playwright'); } catch { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const U = process.env.URL || 'http://127.0.0.1:8787'; let bad = 0; const ok = (n, v) => { console.log(v ? 'BIEN ' : 'FALLA', n); if (!v) bad++; };
(async () => {
  const b = await pw.chromium.launch({ args: ['--no-proxy-server'] }), nueva = async () => { const p = await (await b.newContext({ viewport: { width: 390, height: 780 } })).newPage(); await p.addInitScript(() => (window.SIN_PORTADA = 1, localStorage.setItem('ldr-intro', '1'))); p.on('pageerror', e => { console.log('ERROR', e.message); bad++; }); return p; };
  const A = await nueva(), B = await nueva(), C = await nueva();
  await A.goto(U); await A.click('text=JUGAR A DISTANCIA'); await A.click('text=CREAR SALA'); await A.waitForFunction(() => NET.st === 'dentro'); const code = await A.evaluate(() => NET.code);
  await B.goto(U + '/s/' + code); await B.click('text=ENTRAR'); await B.waitForFunction(() => NET.peer); ok('personajes distintos', await A.evaluate(() => NET.me) !== await B.evaluate(() => NET.me));
  await C.goto(U + '/s/' + code); await C.click('text=ENTRAR'); await C.waitForTimeout(700); ok('la sala admite solo a dos', await C.evaluate(() => NET.st === 'llena' && !NET.on)); ok('los dos siguen conectados', await A.evaluate(() => NET.peer) && await B.evaluate(() => NET.peer));
  await A.evaluate(() => newGame(0)); await B.waitForFunction(() => mode === 'play'); await A.evaluate(() => { lightAltar(G.L.altars[0]); ev('altar', 0); G.meters = [3, 2]; }); await A.waitForTimeout(500);
  await B.reload(); await B.waitForTimeout(100); await B.waitForFunction(() => mode === 'play' && NET.peer, null, { timeout: 8000 }); await B.waitForTimeout(500);
  ok('vuelve a la misma partida', await B.evaluate(() => G.meters.join() === '3,2' && G.check === G.L.altars[0].x && Math.abs(G.P[NET.me].x - G.check) < 60));
  await B.context().setOffline(true); await B.evaluate(() => NET.ws.close()); await A.waitForFunction(() => paused(), null, { timeout: 8000 }); const t = await A.evaluate(() => G.t); await A.waitForTimeout(500); ok('la partida se pausa al caerse uno', await A.evaluate(() => G.t) === t); await A.screenshot({ path: '/tmp/pausa.png' });
  await B.context().setOffline(false); await A.waitForFunction(() => !paused(), null, { timeout: 20000 }); await A.waitForTimeout(600); ok('continúa al volver', await A.evaluate(() => G.t) > t);
  await A.close(); await B.waitForFunction(() => !NET.peer); ok('el otro queda de anfitrión', await B.evaluate(() => NET.host));
  await B.evaluate(() => { V.stars[0] = 3; V.name = 'Reino de prueba'; save(); }); await B.waitForTimeout(300); await B.close();
  await C.evaluate(() => localStorage.clear()); await C.goto(U + '/s/' + code); await C.click('text=ENTRAR'); await C.waitForTimeout(700); ok('el reino queda guardado en la sala', await C.evaluate(() => V.stars[0] === 3 && V.name === 'Reino de prueba')); await C.evaluate(() => homeScreen()); await C.waitForTimeout(300); await C.screenshot({ path: '/tmp/casa.png' });
  // un teléfono con menos avance no borra lo guardado
  await C.evaluate(() => { raw({ k: 'reino', V: { ...V, stars: [1, 2, 0, 0, 0], pets: [4, 99, 'x'] } }); }); await C.waitForTimeout(400); await C.evaluate(() => localStorage.clear()); await C.goto(U + '/s/' + code); await C.click('text=ENTRAR'); await C.waitForTimeout(700);
  ok('el avance solo suma', await C.evaluate(() => V.stars.join() === '3,2,0,0,0' && V.pets.join() === '4'));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FALLA', e.message); process.exit(1); });
