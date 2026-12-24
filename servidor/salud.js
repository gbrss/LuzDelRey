// Autoprueba: abre una sala con dos jugadores, pasa un mensaje entre ellos y confirma el guardado en D1.
// El código lleva un 0, que las salas reales nunca usan.
import { leer } from './progreso.js';
const CODIGO = 'SALUD0';

async function entrar(env, id) {
  const r = await env.SALAS.get(env.SALAS.idFromName(CODIGO)).fetch('https://sala/ws/' + CODIGO + '?who=0&id=' + id, { headers: { Upgrade: 'websocket' } });
  const ws = r.webSocket, cola = [], espera = []; if (!ws) throw new Error('La sala no aceptó la conexión');
  ws.addEventListener('message', e => { const m = JSON.parse(e.data), i = espera.findIndex(x => x.k === m.k); if (i >= 0) espera.splice(i, 1)[0].ok(m); else cola.push(m); }); ws.accept();
  const recibir = k => new Promise((ok, no) => { const i = cola.findIndex(m => m.k === k); if (i >= 0) return ok(cola.splice(i, 1)[0]); espera.push({ k, ok }); setTimeout(() => no(new Error('Sin respuesta: ' + k)), 4000); });
  return { ws, recibir };
}

export async function salud(env) {
  const t = Date.now(), abiertos = [];
  try {
    const a = await entrar(env, 'salud-a'); abiertos.push(a.ws); const ha = await a.recibir('hola');
    const b = await entrar(env, 'salud-b'); abiertos.push(b.ws); const hb = await b.recibir('hola');
    const marca = 1 + Math.floor(Math.random() * 1e6) % 3; a.ws.send(JSON.stringify({ k: 'reino', V: { name: 'Autoprueba', stars: [marca, 0, 0, 0, 0], pets: [3] } }));
    const m = await b.recibir('reino'); await new Promise(r => setTimeout(r, 300)); const d = await leer(env.DB, CODIGO);
    const pruebas = { personajes_distintos: ha.who !== hb.who, mensaje_entre_jugadores: m.V.name === 'Autoprueba', guardado_en_d1: d?.name === 'Autoprueba' && d.stars[0] >= marca };
    const ok = Object.values(pruebas).every(Boolean); return Response.json({ ok, ...pruebas, ms: Date.now() - t }, { status: ok ? 200 : 500, headers: { 'Cache-Control': 'no-store' } });
  } catch (e) { console.error('salud', e); return Response.json({ ok: false, error: e.message }, { status: 500, headers: { 'Cache-Control': 'no-store' } }); }
  finally { for (const w of abiertos) try { w.close(1000); } catch {} }
}
