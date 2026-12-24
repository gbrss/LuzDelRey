// La introducción al comenzar la partida, en individual y en línea. Antes: npm run dev
let pw; try { pw = require('playwright'); } catch { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const U = process.env.URL || 'http://127.0.0.1:8787'; let bad = 0; const ok = (n, v) => { console.log(v ? 'BIEN ' : 'FALLA', n); if (!v) bad++; };
(async () => {
  const b = await pw.chromium.launch({ args: ['--no-proxy-server'] }), nueva = async () => { const p = await (await b.newContext({ viewport: { width: 390, height: 780 } })).newPage(); p.on('pageerror', e => { console.log('ERROR', e.message); bad++; }); await p.addInitScript(() => { window.SIN_PORTADA = 1; }); return p; };
  const intro = p => p.waitForFunction(() => scene && VOZ.src && scene.i >= 0, null, { timeout: 8000 }).then(() => true, () => false), juega = p => p.waitForFunction(() => mode === 'play' && !scene, null, { timeout: 5000 }).then(() => true, () => false);
  const S = await nueva(); await S.goto(U); await S.click('text=JUGAR SOLO'); await S.click('#box .who'); await S.click('#box .map'); ok('individual: suena la introducción', await intro(S)); await S.click('text=Saltar'); ok('individual: comienza el reino', await juega(S) && await S.evaluate(() => SOLO.on && !VOZ.src));
  await S.evaluate(() => { V.open = 2; homeScreen(); mapScreen(); }); await S.click('#box .map >> nth=1'); ok('no se repite en el siguiente reino', await S.evaluate(() => mode === 'play'));
  await S.reload(); await S.click('text=De a dos'); await S.click('#box .map'); ok('de a dos en un equipo: también sale', await intro(S));
  const A = await nueva(), B = await nueva(); await A.goto(U); await A.click('text=JUGAR A DISTANCIA'); await A.click('text=CREAR SALA'); await A.waitForFunction(() => NET.st === 'dentro'); await B.goto(U + '/s/' + await A.evaluate(() => NET.code)); await B.click('text=ENTRAR'); await A.waitForFunction(() => NET.peer); await B.waitForFunction(() => NET.peer);
  await B.click('text=ELEGIR REINO'); await B.click('#box .map'); ok('en línea: la ven los dos', await intro(A) && await intro(B));
  await A.click('text=Saltar'); await A.waitForSelector('text=Esperando a que'); ok('en línea: quien salta espera al otro', await B.evaluate(() => !!scene)); await B.click('text=Saltar'); ok('en línea: parten juntos', await juega(A) && await juega(B) && await A.evaluate(() => G.lv === 0));
  await A.evaluate(() => homeScreen()); await B.waitForFunction(() => mode === 'home'); await A.reload(); await A.waitForFunction(() => NET.peer); await A.evaluate(() => mapScreen()); await A.click('#box .map'); ok('en línea: vuelve a salir al reconectar', await intro(A) && await intro(B)); await A.close(); await B.waitForFunction(() => !scene && box.className === 'home'); ok('si uno se va, el otro vuelve al inicio', true);
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FALLA', e.message); process.exit(1); });
