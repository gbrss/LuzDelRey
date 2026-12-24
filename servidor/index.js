import { DurableObject } from 'cloudflare:workers';

const CODIGO = /^[A-HJ-NP-Z2-9]{6}$/;
const DIAS = 180 * 864e5;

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
    if (ruta === 's' && !CODIGO.test(codigo || '')) return Response.redirect(url.origin + '/', 302);
    // La portada sale con direcciones absolutas para que WhatsApp muestre la vista previa.
    const html = await env.ASSETS.fetch(new Request(url.origin + '/', { headers: { accept: 'text/html' } }));
    const invita = ruta === 's', titulo = invita ? 'Te esperan en Luz del Rey' : 'Luz del Rey';
    const desc = invita ? 'Entra a la sala ' + codigo + ' y jueguen juntos, cada uno en su teléfono.' : 'Una aventura para dos: cinco reinos, diez animales con poderes y una sola luz.';
    const meta = { 'og:title': titulo, 'og:description': desc, 'og:url': url.origin + url.pathname, 'og:image': url.origin + '/img/portada.jpg', 'twitter:title': titulo, 'twitter:description': desc, 'twitter:image': url.origin + '/img/portada.jpg' };
    const res = new HTMLRewriter()
      .on('meta', { element(e) { const k = e.getAttribute('property') || e.getAttribute('name'); if (meta[k]) e.setAttribute('content', meta[k]); } })
      .on('head', { element(e) { e.append('<meta name="en-linea" content="1">', { html: true }); } })
      .transform(html);
    const h = new Headers(res.headers); h.set('Cache-Control', 'no-cache'); if (invita) h.set('X-Robots-Tag', 'noindex');
    return new Response(res.body, { status: 200, headers: h });
  }
};

/** Una sala = dos jugadores. Reenvía mensajes entre ellos y guarda el reino compartido. */
export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(req) {
    const q = new URL(req.url).searchParams, id = (q.get('id') || '').slice(0, 40), pide = q.get('who') === '1' ? 1 : 0;
    const [cliente, ws] = Object.values(new WebSocketPair());
    if (!id) return new Response('Falta el jugador', { status: 400 });
    // El mismo teléfono que vuelve reemplaza a su conexión anterior.
    let otros = this.ctx.getWebSockets().filter(s => s.readyState === 1);
    for (const s of otros) if (s.deserializeAttachment()?.id === id) { s.serializeAttachment({ ...s.deserializeAttachment(), fuera: 1 }); s.close(4001, 'Reemplazado'); }
    otros = otros.filter(s => !s.deserializeAttachment()?.fuera);
    if (otros.length >= 2) { this.ctx.acceptWebSocket(ws); ws.serializeAttachment({ id, fuera: 1 }); ws.send(JSON.stringify({ k: 'llena' })); ws.close(4002, 'Sala llena'); return new Response(null, { status: 101, webSocket: cliente }); }
    const otro = otros[0], who = otro ? 1 - otro.deserializeAttachment().who : pide;
    this.ctx.acceptWebSocket(ws); ws.serializeAttachment({ id, who });
    const V = await this.ctx.storage.get('reino');
    ws.send(JSON.stringify({ k: 'hola', who, peer: !!otro, host: !otro, V: V || null }));
    if (otro) this.enviar(otro, JSON.stringify({ k: 'par', on: true }));
    await this.ctx.storage.setAlarm(Date.now() + DIAS);
    return new Response(null, { status: 101, webSocket: cliente });
  }

  enviar(s, m) { try { s.send(m); } catch {} }
  par(ws) { return this.ctx.getWebSockets().find(s => s !== ws && s.readyState === 1 && !s.deserializeAttachment()?.fuera); }

  async webSocketMessage(ws, m) {
    if (typeof m !== 'string' || m.length > 16384 || ws.deserializeAttachment()?.fuera) return;
    if (m.startsWith('{"k":"reino"')) { try { const { V } = JSON.parse(m); if (V && typeof V === 'object' && m.length < 4096) await this.ctx.storage.put('reino', V); } catch { return; } }
    const o = this.par(ws); if (o) this.enviar(o, m);
  }
  async webSocketClose(ws) { const a = ws.deserializeAttachment(); if (a?.fuera) return; ws.serializeAttachment({ ...a, fuera: 1 }); const o = this.par(ws); if (o) this.enviar(o, JSON.stringify({ k: 'par', on: false })); }
  async webSocketError(ws) { return this.webSocketClose(ws); }
  async alarm() { if (!this.ctx.getWebSockets().length) await this.ctx.storage.deleteAll(); else await this.ctx.storage.setAlarm(Date.now() + DIAS); }
}
