// Juega los reinos en línea con dos navegadores reales. Antes: npm run dev
// Uso: node pruebas/en-linea.cjs [reinos, por ejemplo 0,1,2,3,4]
let pw; try { pw = require('playwright'); } catch { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const URL0 = process.env.URL || 'http://127.0.0.1:8787', LAG = +(process.env.LAG || 70), path = require('path');
(async () => {
  const b = await pw.chromium.launch({ args: ['--no-proxy-server'] }), pages = [];
  for (let i = 0; i < 2; i++) { const c = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 1 }), p = await c.newPage(); p.on('pageerror', e => console.log('ERROR', i, e.message)); await p.addInitScript(l => { (window.SIN_PORTADA = 1, localStorage.setItem('ldr-intro', '1')); const s = WebSocket.prototype.send; WebSocket.prototype.send = function (m) { setTimeout(() => { if (this.readyState === 1) s.call(this, m); }, l); }; }, LAG); pages.push(p); }
  const [A, B] = pages; let bad = 0;
  await A.goto(URL0); await A.click('text=JUGAR A DISTANCIA'); await A.click('text=CREAR SALA'); await A.waitForFunction(() => NET.st === 'dentro'); const code = await A.evaluate(() => NET.code);
  await B.goto(URL0 + '/s/' + code); await B.click('text=ENTRAR'); await B.waitForFunction(() => NET.peer); await A.waitForFunction(() => NET.peer);
  console.log('sala', code, 'jugadores', await A.evaluate(() => NET.me), await B.evaluate(() => NET.me)); if (process.env.FOTO) { await A.screenshot({ path: process.env.FOTO + '-sala.png' }); }
  for (const p of pages) { await p.addScriptTag({ path: path.join(__dirname, 'robot.js') }); await p.evaluate(() => { const s = window.step; window.step = dt => { if (!paused()) robot(dt); s(dt); }; }); }
  for (const lv of (process.argv[2] || '0,1,2,3,4').split(',').map(Number)) {
    await A.evaluate(lv => { if (lv) for (let k = 0; k < lv; k++) for (const i of KPETS[k]) if (!V.pets.includes(i)) V.pets.push(i); save(); newGame(lv); }, lv); const t0 = Date.now(); let dist = 0, foto = 0;
    while (Date.now() - t0 < 200000) {
      await A.waitForTimeout(500); const q = await Promise.all(pages.map(p => p.evaluate(() => ({ mode, x: G.P.map(p => p.x), t: G.t, down: G.downs }))));
      if (q.every(v => v.mode === 'end')) break; if (q[0].mode === 'play' && q[1].mode === 'play') dist = Math.max(dist, Math.abs(q[0].x[1] - q[1].x[1]));
      if (process.env.FOTO && !foto && q[0].t > 9) { foto = 1; await A.screenshot({ path: process.env.FOTO + lv + 'a.png' }); await B.screenshot({ path: process.env.FOTO + lv + 'b.png' }); }
    }
    const r = await Promise.all(pages.map(p => p.evaluate(() => [mode, G.meters.join('/'), G.downs, V.stars.join(''), V.pets.length, G.P.map(p => p.x | 0).join(','), robotLog()]))); const ok = r.every(v => v[0] === 'end'); if (!ok) bad++;
    console.log((ok ? 'BIEN ' : 'FALLA') + ' reino ' + (lv + 1), ((Date.now() - t0) / 1000 | 0) + 's', 'desfase máx', dist | 0, 'px', JSON.stringify(ok ? r.map(v => v.slice(0, 5)) : r));
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
