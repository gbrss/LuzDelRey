// Ningún texto debe salirse de su botón, en varios tamaños de pantalla. Antes: npm run dev
let pw; try { pw = require('playwright'); } catch { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
(async () => {
  const b = await pw.chromium.launch({ args: ['--no-proxy-server'] }); let bad = 0;
  for (const [w, h, t] of [[320, 600, 1], [360, 740, 1], [390, 780, 1], [430, 900, 1], [1280, 720, 0]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: !!t, hasTouch: !!t, deviceScaleFactor: 2 })).newPage(); await p.addInitScript(() => { window.SIN_PORTADA = 1; }); await p.goto(process.env.URL || 'http://127.0.0.1:8787'); await p.evaluate(() => document.fonts.ready);
    const r = await p.evaluate(() => { const mal = []; V.pets = PETS.map((_, i) => i); for (const solo of [true, false]) { SOLO.on = solo; SOLO.me = 0; newGame(0); for (const id of [null, ...V.pets]) { G.P[0].pet = G.P[1].pet = id; petButtons(); for (const e of document.querySelectorAll('#pad button, #pad b')) { const B = e.getBoundingClientRect(); if (!B.width) continue; const g = document.createRange(); g.selectNodeContents(e); for (const q of g.getClientRects()) if (q.width && !(e.querySelector('i') && q.width === 0) && (q.left < B.left + (e.tagName === 'B' ? 0 : 2) || q.right > B.right - (e.tagName === 'B' ? 0 : 2) || q.top < B.top - 1 || q.bottom > B.bottom + 1)) mal.push((solo ? 'uno' : 'dos') + ': ' + (e.textContent || e.className) + ' ' + [q.left - B.left, B.right - q.right, q.top - B.top, B.bottom - q.bottom].map(Math.round)); } } } return [...new Set(mal)]; });
    console.log(r.length ? 'FALLA' : 'BIEN ', w + 'x' + h, r.slice(0, 6).join(' | ')); bad += r.length;
    if (w === 360) { await p.evaluate(() => { SOLO.on = true; newGame(0); G.P[0].pet = 9; petButtons(); }); await p.screenshot({ path: '/tmp/bo1.png' }); await p.evaluate(() => { SOLO.on = false; newGame(0); G.P[0].pet = 2; G.P[1].pet = 9; petButtons(); }); await p.screenshot({ path: '/tmp/bo2.png' }); }
  } await b.close(); process.exit(bad ? 1 : 0);
})();
