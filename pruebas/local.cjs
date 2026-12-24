// Juega los cinco reinos en el modo de un mismo teléfono, a toda velocidad. Antes: npm run dev
let pw; try { pw = require('playwright'); } catch { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
(async () => {
  const b = await pw.chromium.launch({ args: ['--no-proxy-server'] }), p = await b.newPage({ viewport: { width: 390, height: 780 } }); let bad = 0; p.on('pageerror', e => { console.log('ERROR', e.message); bad++; });
  await p.addInitScript(() => { window.NOLOOP = window.SIN_PORTADA = 1; }); await p.goto(process.env.URL || 'http://127.0.0.1:8787'); await p.addScriptTag({ path: require('path').join(__dirname, 'robot.js') });
  const r = await p.evaluate(() => [0, 1, 2, 3, 4].map(lv => { newGame(lv); let t = 0; while (mode === 'play' && t < 700) { t += 1 / 60; robot(1 / 60); step(1 / 60); } return [mode === 'end', lv + 1, t | 0, G.downs, V.pets.length]; }));
  for (const [ok, lv, t, d, n] of r) { console.log((ok ? 'BIEN ' : 'FALLA') + ' reino ' + lv, t + 's', 'sin fuerzas:', d, 'animales:', n); if (!ok) bad++; } await b.close(); process.exit(bad ? 1 : 0);
})();
