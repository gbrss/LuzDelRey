// La portada: no suena sin permiso, el primer toque despierta su melodía y «Comenzar» pasa al menú con la suya. Antes: npm run dev
let pw; try { pw = require('playwright'); } catch { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
let bad = 0; const ok = (n, v) => { console.log(v ? 'BIEN ' : 'FALLA', n); if (!v) bad++; };
(async () => {
  for (const pol of ['document-user-activation-required', 'no-user-gesture-required']) {
    const b = await pw.chromium.launch({ args: ['--no-proxy-server', '--autoplay-policy=' + pol] }), p = await (await b.newContext({ viewport: { width: 390, height: 700 }, isMobile: true, hasTouch: true })).newPage(); p.setDefaultTimeout(12000); p.on('pageerror', e => { console.log('ERROR', e.message); bad++; }); await p.goto(process.env.URL || 'http://127.0.0.1:8787');
    if (pol[0] === 'd') { await p.waitForTimeout(1200); ok('espera el primer toque', await p.evaluate(() => PORTA.on === 0) && await p.isVisible('text=TOCA LA PANTALLA')); await p.touchscreen.tap(195, 300); } else ok('si el teléfono ya permite sonido, parte sola', await p.waitForFunction(() => PORTA?.on === 1).then(() => true, () => false));
    ok('suena la melodía de la portada', await p.waitForFunction(() => SND.cur?.id === PORTADA && SND.ctx.state === 'running').then(() => true, () => false)); await p.waitForTimeout(1700); ok('sigue en la portada', await p.evaluate(() => !!PORTA)); await p.tap('text=COMENZAR'); ok('al comenzar cambia a la melodía del inicio', await p.waitForFunction(() => !PORTA && SND.cur?.id === HOME).then(() => true, () => false)); await b.close();
  } process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FALLA', e.message.slice(0, 300)); process.exit(1); });
