// El mapa de cada día se puede terminar, solo o de a dos. Antes: npm run dev. Uso: node pruebas/retos.cjs [días]
let pw; try { pw = require('playwright'); } catch { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
(async () => {
  const b = await pw.chromium.launch({ args: ['--no-proxy-server'] }), p = await b.newPage({ viewport: { width: 390, height: 780 } }); let bad = 0; p.on('pageerror', e => { console.log('ERROR', e.message); bad++; });
  await p.addInitScript(() => { window.NOLOOP = window.SIN_PORTADA = 1; }); await p.goto(process.env.URL || 'http://127.0.0.1:8787'); await p.addScriptTag({ path: require('path').join(__dirname, 'robot.js') });
  for (let k = 0; k < (+process.argv[2] || 30); k++) {
    const r = await p.evaluate(k => { const d = new Date(); d.setDate(d.getDate() + k); const h = hoy(d); V.pets = []; newGame(semilla(h) % 5, 0, { reto: h }); let t = 0; while (mode === 'play' && t < 200) { t += 1 / 60; robot(1 / 60); step(1 / 60); } return [mode === 'end', h, t | 0, G.downs, mode === 'end' ? '' : robotLog().slice(-170)]; }, k);
    if (!r[0]) { bad++; console.log('FALLA', r.slice(1).join(' ')); } else if (k < 3) console.log('BIEN ', r.slice(1, 4).join(' '));
  } console.log(bad ? bad + ' con problemas' : 'Todos los días se pueden terminar'); await b.close(); process.exit(bad ? 1 : 0);
})();
