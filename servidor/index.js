import { DurableObject } from 'cloudflare:workers';
import { guardar, leer, limpiar, unir } from './progreso.js';
import { salud } from './salud.js';
import { admin } from './admin.js';
import { CLAVE, CODIGO } from './comun.js';
import { auth, claveReal, cuenta, pulso } from './cuentas.js';

export default {
  async fetch(req, env) {
    const url = new URL(req.url), [, ruta, codigo] = url.pathname.split('/');
    if (ruta === 'ws') {
      if (!CODIGO.test(codigo || '')) return new Response('Código no válido', { status: 400 });
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Se esperaba un WebSocket', { status: 426 });
      const origen = req.headers.get('Origin');
      if (origen && new URL(origen).host !== url.host) return new Response('Origen no permitido', { status: 403 });
      return env.SALAS.get(env.SALAS.idFromName(codigo)).fetch(req);
    }
    if (ruta === 'auth' || ruta === 'api') try {
      if (ruta === 'auth') return await auth(req, env, url);
      if (codigo === 'cuenta') return await cuenta(req, env, url);
      if (codigo === 'pulso') return await pulso(req, env, url);
      if (codigo === 'admin') return await admin(req, env, url);
      return await personal(req, env, url);
    } catch (e) { console.error(ruta, codigo, e); return Response.json({ error: 'Algo falló' }, { status: 500 }); }
    if (ruta === 'salud') return salud(env);
    if (ruta === 's' && !CODIGO.test(codigo || '')) return Response.redirect(url.origin + '/', 302);
    // La portada sale con direcciones absolutas para que WhatsApp muestre la vista previa.
    const html = await env.ASSETS.fetch(new Request(url.origin + '/', { headers: { accept: 'text/html' } }));
    const invita = ruta === 's', titulo = invita ? 'Te esperan en Luz del Rey' : 'Luz del Rey';
    const desc = invita ? 'Entra a la sala ' + codigo + ' y jueguen juntos, cada uno en su teléfono.' : 'Una aventura para dos: cinco reinos, cinco expediciones, diez mascotas con poderes y una sola luz.';
    const meta = { 'og:title': titulo, 'og:description': desc, 'og:url': url.origin + url.pathname, 'og:image': url.origin + '/img/portada.jpg', 'twitter:title': titulo, 'twitter:description': desc, 'twitter:image': url.origin + '/img/portada.jpg' };
    const res = new HTMLRewriter()
      .on('meta', { element(e) { const k = e.getAttribute('property') || e.getAttribute('name'); if (meta[k]) e.setAttribute('content', meta[k]); } })
      .on('head', { element(e) { e.append('<meta name="en-linea" content="1">', { html: true }); } })
      .transform(html);
    const h = new Headers(res.headers); h.set('Cache-Control', 'no-cache'); if (invita) h.set('X-Robots-Tag', 'noindex');
    return new Response(res.body, { status: 200, headers: h });
  }
};

/** Progreso de cada persona, juegue con sala o sin ella: /api/progreso/CLAVE */
async function personal(req, env, url) {
  const [, , que, clave] = url.pathname.split('/'), json = (o, status = 200) => Response.json(o, { status, headers: { 'Cache-Control': 'no-store' } }), origen = req.headers.get('Origin');
  if (que !== 'progreso' || !CLAVE.test(clave || '')) return json({ error: 'Clave no válida' }, 400);
  if (origen && new URL(origen).host !== url.host) return json({ error: 'Origen no permitido' }, 403);
  try {
    const mia = await claveReal(env.DB, clave), antes = await leer(env.DB, 'J-' + mia); if (req.method === 'GET') return json({ V: antes });
    if (req.method !== 'PUT') return json({ error: 'Método no permitido' }, 405);
    const t = await req.text(); if (t.length > 8192) return json({ error: 'Demasiado grande' }, 413);
    let V; try { V = limpiar(JSON.parse(t)); } catch { return json({ error: 'Datos no válidos' }, 400); }
    const junto = unir(antes, V); if (JSON.stringify(junto) !== JSON.stringify(antes)) await guardar(env.DB, 'J-' + mia, junto); return json({ V: junto });
  } catch (e) { console.error('progreso', e); return json({ error: 'No se pudo guardar' }, 500); }
}

/** Una sala = dos jugadores. Reenvía mensajes entre ellos y guarda en D1 el reino compartido. */
export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(req) {
    const url = new URL(req.url), q = url.searchParams, codigo = url.pathname.split('/')[2], id = (q.get('id') || '').slice(0, 40), pide = q.get('who') === '1' ? 1 : 0;
    const [cliente, ws] = Object.values(new WebSocketPair());
    if (!id) return new Response('Falta el jugador', { status: 400 });
    // El mismo teléfono que vuelve reemplaza a su conexión anterior.
    const V = await this.reino(codigo);
    let otros = this.ctx.getWebSockets().filter(s => s.readyState === 1);
    for (const s of otros) if (s.deserializeAttachment()?.id === id) { s.serializeAttachment({ ...s.deserializeAttachment(), fuera: 1 }); s.close(4001, 'Reemplazado'); }
    otros = otros.filter(s => !s.deserializeAttachment()?.fuera);
    if (otros.length >= 2) { this.ctx.acceptWebSocket(ws); ws.serializeAttachment({ id, fuera: 1 }); ws.send(JSON.stringify({ k: 'llena' })); ws.close(4002, 'Sala llena'); return new Response(null, { status: 101, webSocket: cliente }); }
    const otro = otros[0], who = otro ? 1 - otro.deserializeAttachment().who : pide;
    this.ctx.acceptWebSocket(ws); ws.serializeAttachment({ id, who, codigo });
    ws.send(JSON.stringify({ k: 'hola', who, peer: !!otro, host: !otro, V }));
    if (otro) this.enviar(otro, JSON.stringify({ k: 'par', on: true }));
    return new Response(null, { status: 101, webSocket: cliente });
  }

  enviar(s, m) { try { s.send(m); } catch {} }
  par(ws) { return this.ctx.getWebSockets().find(s => s !== ws && s.readyState === 1 && !s.deserializeAttachment()?.fuera); }

  async reino(codigo) {
    if (this.V === undefined) try { this.V = await leer(this.env.DB, codigo); } catch (e) { console.error('D1 leer', e); return null; }
    return this.V;
  }

  async webSocketMessage(ws, m) {
    const yo = ws.deserializeAttachment(); if (typeof m !== 'string' || m.length > 16384 || !yo || yo.fuera) return;
    if (m.startsWith('{"k":"reino"')) {
      let V; try { V = limpiar(JSON.parse(m).V); } catch { return; }
      const antes = await this.reino(yo.codigo), junto = unir(antes, V), nuevo = JSON.stringify(junto) !== JSON.stringify(antes);
      m = JSON.stringify({ k: 'reino', V: junto });
      if (nuevo) { this.V = junto; try { await guardar(this.env.DB, yo.codigo, junto); } catch (e) { console.error('D1 guardar', e); } }
    }
    const o = this.par(ws); if (o) this.enviar(o, m);
  }
  async webSocketClose(ws) { const a = ws.deserializeAttachment(); if (a?.fuera) return; ws.serializeAttachment({ ...a, fuera: 1 }); const o = this.par(ws); if (o) this.enviar(o, JSON.stringify({ k: 'par', on: false })); }
  async webSocketError(ws) { return this.webSocketClose(ws); }
}
