// Cuentas con Google. La página completa va a Google y vuelve con un id_token firmado: no hay contraseñas ni secretos guardados.
import { azar, ajeno, CLAVE, CODIGO, de64, galleta, hoy, huella, json, nuevaClave } from './comun.js';
import { guardar, leer, limpiar, unir } from './progreso.js';

const IDA = '__Host-ldr_ida', SES = '__Host-ldr_ses', DIAS = 180;
const listo = env => !!env.GOOGLE_CLIENT_ID;
const destino = d => d === 'admin' ? '/admin' : d && d[0] === 's' && CODIGO.test(d.slice(1)) ? '/s/' + d.slice(1) : '/';
const ir = (a, ...galletas) => { const h = new Headers({ Location: a, 'Cache-Control': 'no-store' }); for (const g of galletas) h.append('Set-Cookie', g); return new Response(null, { status: 303, headers: h }); };
const poner = (n, v, seg, sitio) => `${n}=${v}; Path=/; Secure; HttpOnly; SameSite=${sitio}; Max-Age=${seg}`;

export const esAdmin = (env, u) => !!u && (env.ADMINS || '').toLowerCase().split(/[\s,;]+/).filter(Boolean).includes(u.correo.toLowerCase());

export async function auth(req, env, url) {
  const que = url.pathname.split('/')[2];
  if (que === 'google') {
    if (!listo(env)) return ir('/?cuenta=pronto');
    const estado = azar(), nonce = azar(), d = url.searchParams.get('a') || '', q = new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: url.origin + '/auth/vuelta', response_type: 'id_token', response_mode: 'form_post', scope: 'openid email profile', state: estado, nonce, prompt: 'select_account' });
    return ir((env.GOOGLE_AUTH || 'https://accounts.google.com/o/oauth2/v2/auth') + '?' + q, poner(IDA, [estado, nonce, /^[a-zA-Z0-9]{0,8}$/.test(d) ? d : ''].join('.'), 600, 'None'));
  }
  if (que === 'vuelta' && req.method === 'POST') {
    const [estado, nonce, d] = galleta(req, IDA).split('.'), f = await req.formData().catch(() => null), a = destino(d), fuera = poner(IDA, '', 0, 'None'), sin = m => ir(a.replace(/^\/s\/.*/, '/') + '?cuenta=' + m, fuera);
    if (!f || !estado || f.get('state') !== estado) return sin('vencio');
    if (f.get('error')) return sin('no');
    let p; try { p = await verificar(String(f.get('id_token') || ''), env, nonce); } catch (e) { console.error('google', e.message); return sin('error'); }
    const foto = /^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//.test(p.picture || '') ? p.picture.slice(0, 400) : '';
    const u = await env.DB.prepare(`INSERT INTO usuarios (google, correo, nombre, foto) VALUES (?1, ?2, ?3, ?4)
      ON CONFLICT(google) DO UPDATE SET correo = ?2, nombre = ?3, foto = ?4, ingresos = ingresos + 1, visto = CURRENT_TIMESTAMP RETURNING id`).bind(p.sub, String(p.email).slice(0, 200), String(p.name || p.email).slice(0, 80), foto).first();
    const s = azar(), ahora = Date.now();
    await env.DB.batch([env.DB.prepare('DELETE FROM sesiones WHERE vence < ?').bind(ahora), env.DB.prepare('INSERT INTO sesiones (huella, usuario, vence) VALUES (?, ?, ?)').bind(await huella(s), u.id, ahora + DIAS * 864e5)]);
    return ir(a + '?cuenta=si', fuera, poner(SES, s, DIAS * 86400, 'Lax'));
  }
  return ir('/');
}

/** Comprueba firma, emisor, destinatario, vencimiento y nonce del id_token */
async function verificar(t, env, nonce) {
  const [h, c, f] = t.split('.'), leerJ = s => JSON.parse(new TextDecoder().decode(de64(s))), H = leerJ(h), P = leerJ(c);
  if (H.alg !== 'RS256') throw Error('algoritmo'); const certs = env.GOOGLE_CERTS || 'https://www.googleapis.com/oauth2/v3/certs';
  const trae = async o => (await (await fetch(certs, o)).json()).keys.find(k => k.kid === H.kid), k = await trae({ cf: { cacheTtl: 3600, cacheEverything: true } }) || await trae({ cache: 'no-store' });
  if (!k) throw Error('llave desconocida');
  const llave = await crypto.subtle.importKey('jwk', { kty: k.kty, n: k.n, e: k.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', llave, de64(f), new TextEncoder().encode(h + '.' + c))) throw Error('firma');
  const s = Date.now() / 1000;
  if (!['https://accounts.google.com', 'accounts.google.com'].includes(P.iss)) throw Error('emisor'); if (P.aud !== env.GOOGLE_CLIENT_ID) throw Error('destinatario');
  if (!(P.exp > s - 30)) throw Error('vencido'); if (!nonce || P.nonce !== nonce) throw Error('nonce'); if (!P.sub || !P.email || P.email_verified !== true) throw Error('correo sin verificar');
  return P;
}

export async function usuario(req, env) {
  const s = galleta(req, SES); if (!s) return null;
  return env.DB.prepare('SELECT u.* FROM sesiones s JOIN usuarios u ON u.id = s.usuario WHERE s.huella = ? AND s.vence > ?').bind(await huella(s), Date.now()).first();
}

/** La clave de una cuenta, o la misma si no pertenece a ninguna */
export async function claveReal(db, clave) { return (await db.prepare('SELECT u.clave FROM claves c JOIN usuarios u ON u.id = c.usuario WHERE c.clave = ?').bind(clave).first())?.clave || clave; }

const publico = (env, u) => u && { nombre: u.nombre, correo: u.correo, foto: u.foto, admin: esAdmin(env, u) };

export async function cuenta(req, env, url) {
  const que = url.pathname.split('/')[3] || '';
  if (que === '' && req.method === 'GET') return json({ google: listo(env), yo: publico(env, await usuario(req, env)) });
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  if (!req.headers.get('Origin') || ajeno(req, url)) return json({ error: 'Origen no permitido' }, 403);
  const u = await usuario(req, env), db = env.DB, fuera = r => { r.headers.append('Set-Cookie', poner(SES, '', 0, 'Lax')); return r; };
  if (que === 'salir') { const s = galleta(req, SES); if (s) await db.prepare('DELETE FROM sesiones WHERE huella = ?').bind(await huella(s)).run(); return fuera(json({ ok: 1 })); }
  if (!u) return json({ error: 'Sin sesión' }, 401);
  if (que === 'borrar') {
    const { results } = await db.prepare('SELECT clave FROM claves WHERE usuario = ?').bind(u.id).all();
    await db.batch([...results.flatMap(({ clave }) => [db.prepare('DELETE FROM reinos WHERE codigo = ?').bind('J-' + clave), db.prepare('DELETE FROM actividad WHERE quien = ?').bind(clave)]), ...['claves', 'sesiones'].map(t => db.prepare(`DELETE FROM ${t} WHERE usuario = ?`).bind(u.id)), db.prepare('DELETE FROM usuarios WHERE id = ?').bind(u.id)]);
    return fuera(json({ ok: 1 }));
  }
  if (que === 'vincular') return vincular(req, env, u);
  return json({ error: 'No existe' }, 404);
}

/** Une el progreso de este teléfono con el de la cuenta. Nada se pierde: el avance solo suma. */
async function vincular(req, env, u) {
  const t = await req.text(), db = env.DB; if (t.length > 8400) return json({ error: 'Demasiado grande' }, 413);
  let clave = '', V = null; try { const o = JSON.parse(t); if (CLAVE.test(o.clave || '')) clave = o.clave; if (o.V) V = limpiar(o.V); } catch { return json({ error: 'Datos no válidos' }, 400); }
  const dueno = clave && await db.prepare('SELECT usuario FROM claves WHERE clave = ?').bind(clave).first(), deOtro = dueno && dueno.usuario !== u.id;
  if (deOtro) { clave = ''; V = null; } // este teléfono traía el progreso de otra cuenta: no se mezcla
  let mia = u.clave;
  if (!mia) { // primer ingreso: la cuenta adopta el progreso del teléfono
    const c = clave || nuevaClave(); await db.prepare('UPDATE usuarios SET clave = ? WHERE id = ? AND clave IS NULL').bind(c, u.id).run();
    mia = (await db.prepare('SELECT clave FROM usuarios WHERE id = ?').bind(u.id).first()).clave;
  }
  await db.batch([...new Set([mia, clave].filter(Boolean))].map(c => db.prepare('INSERT OR IGNORE INTO claves (clave, usuario) VALUES (?, ?)').bind(c, u.id)));
  const suyo = await leer(db, 'J-' + mia); let local = V;
  if (clave && clave !== mia) { const a = await leer(db, 'J-' + clave); if (a) local = V ? unir(a, V) : a; }
  const junto = clave === mia ? (local ? unir(suyo, local) : suyo) : local ? (suyo ? unir(local, suyo) : local) : suyo; // al sumar otro teléfono, mandan los adornos de la cuenta
  if (junto) await guardar(db, 'J-' + mia, junto);
  if (clave && clave !== mia) await db.batch([db.prepare(`INSERT INTO actividad SELECT dia, ?1, segundos, juntos, partidas, viajes, app, ultimo FROM actividad WHERE quien = ?2
    ON CONFLICT(dia, quien) DO UPDATE SET segundos = segundos + excluded.segundos, juntos = juntos + excluded.juntos, partidas = partidas + excluded.partidas, viajes = viajes + excluded.viajes, app = max(app, excluded.app), ultimo = max(ultimo, excluded.ultimo)`).bind(mia, clave), db.prepare('DELETE FROM actividad WHERE quien = ?').bind(clave), db.prepare('DELETE FROM reinos WHERE codigo = ?').bind('J-' + clave)]);
  return json({ clave: mia, V: junto });
}

/** Latido: cuánto se ha jugado desde el anterior */
export async function pulso(req, env, url) {
  if (req.method !== 'POST' || ajeno(req, url)) return json({ error: 'No permitido' }, 403);
  let o; try { const t = await req.text(); if (t.length > 300) throw 0; o = JSON.parse(t); } catch { return json({ error: 'Datos no válidos' }, 400); }
  if (!CLAVE.test(o.c || '')) return json({ error: 'Datos no válidos' }, 400);
  const n = (v, m) => Math.max(0, Math.min(m, Math.trunc(+v) || 0)), quien = await claveReal(env.DB, o.c), s = n(o.s, 200);
  await env.DB.prepare(`INSERT INTO actividad (dia, quien, segundos, juntos, partidas, viajes, app, ultimo) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
    ON CONFLICT(dia, quien) DO UPDATE SET segundos = segundos + ?3, juntos = juntos + ?4, partidas = partidas + ?5, viajes = viajes + ?6, app = max(app, ?7), ultimo = ?8`).bind(hoy(), quien, s, Math.min(s, n(o.j, 200)), n(o.p, 20), n(o.v, 20), o.a ? 1 : 0, Date.now()).run();
  return new Response(null, { status: 204 });
}
