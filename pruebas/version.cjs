// Abre desde lo guardado, funciona sin internet y pasa a la versión nueva en la misma apertura. Antes: npm run dev
let pw; try { pw = require('playwright'); } catch { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const fs = require('fs'), path = require('path'), SW = path.join(__dirname, '../public/sw.js'), JS = path.join(__dirname, '../public/js/cuenta.js'), U = 'http://127.0.0.1:8787'; let bad = 0; const ok = (n, v) => { console.log(v ? 'BIEN ' : 'FALLA', n); if (!v) bad++; };
(async () => {
  const sw = fs.readFileSync(SW, 'utf8'), js = fs.readFileSync(JS, 'utf8'), b = await pw.chromium.launch({ args: ['--no-proxy-server'] });
  try {
    const c = await b.newContext({ viewport: { width: 390, height: 780 } }), p = await c.newPage(); p.on('pageerror', e => { console.log('ERROR', e.message); bad++; });
    await p.goto(U); await p.waitForFunction(() => navigator.serviceWorker.controller); await p.waitForTimeout(1500);
    const carga = () => p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return Math.round(n.loadEventEnd); });
    const cdp = await c.newCDPSession(p); await p.reload(); await p.waitForTimeout(500); const m = await carga(); console.log('     carga guardada:', m, 'ms'); ok('abre desde lo guardado', await p.evaluate(() => performance.getEntriesByType('resource').filter(r => r.name.includes('/js/')).every(r => r.workerStart > 0)));
    await p.waitForTimeout(800); fs.writeFileSync(JS, js + '\nwindow.VERSION_NUEVA = 1;\n'); fs.writeFileSync(SW, sw.replace(/luzdelrey-\d+/, 'luzdelrey-prueba')); await p.waitForTimeout(2500);
    await p.goto(U); const t = await p.waitForFunction(() => window.VERSION_NUEVA === 1, null, { timeout: 15000 }).then(() => 1, () => 0); ok('la versión nueva entra en la misma apertura', t);
    await p.waitForTimeout(1500); ok('y se queda en la portada', await p.evaluate(() => !!PORTA && !!document.querySelector('.porta'))); ok('borra la versión anterior', await p.evaluate(async () => (await caches.keys()).sort().join() === 'ldr-audio,luzdelrey-prueba'));
    await c.setOffline(true); await p.goto(U); ok('abre sin internet', await p.evaluate(() => !!document.querySelector('.porta'))); await p.goto(U + '/s/ABCDEF').catch(() => {}); ok('también desde el enlace de una sala', await p.evaluate(() => !!document.querySelector('.porta')));
  } finally { fs.writeFileSync(SW, sw); fs.writeFileSync(JS, js); }
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FALLA', e.message); process.exit(1); });
