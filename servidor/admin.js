// Panel de administración: solo entran los correos de la variable ADMINS.
import { ajeno, hoy, json } from './comun.js';
import { esAdmin, usuario } from './cuentas.js';

const lee = s => { try { return JSON.parse(s) || []; } catch { return []; } };
const suma = a => (Array.isArray(a) ? a : []).reduce((x, y) => x + (+y || 0), 0);
function ficha(r) {
  const e = r.extra ? JSON.parse(r.extra) : {}, estrellas = lee(r.estrellas), exp = e.exp || [], abre = r.abiertos || 1;
  return { tipo: r.tipo, id: r.id, nombre: r.nombre, correo: r.correo, foto: r.foto, reino: r.reino || '', creado: r.creado, visto: r.visto, ingresos: r.ingresos, seg: r.seg || 0, juntos: r.juntos || 0, partidas: r.partidas || 0, viajes: r.viajes || 0, dias: r.dias || 0, app: r.app || 0, ahora: (r.ultimo || 0) > Date.now() - 24e4,
    estrellas, total: suma(estrellas), abre, mascotas: lee(r.animales), nivel: (r.nivel || 1) + (e.guard || []).length + (e.kit || []).length + exp.filter(Boolean).length, exp, amistad: e.am || [], guardianes: e.guard || [], adornos: (e.lug || []).length, fin: e.fin || 0, racha: e.reto?.r || 0 };
}
const BASE = `WITH a AS (SELECT quien, SUM(segundos) seg, SUM(juntos) juntos, SUM(partidas) partidas, SUM(viajes) viajes, COUNT(*) dias, MAX(app) app, MAX(ultimo) ultimo FROM actividad GROUP BY quien),
 j AS (SELECT 'cuenta' tipo, u.id, u.nombre, u.correo, u.foto, u.creado, u.visto entrada, u.ingresos, u.clave FROM usuarios u
   UNION ALL SELECT 'invitado', r.rowid, 'Invitado', '', '', r.creado, r.actualizado, 0, substr(r.codigo, 3) FROM reinos r WHERE r.codigo LIKE 'J-%' AND substr(r.codigo, 3) NOT IN (SELECT clave FROM claves)),
 t AS (SELECT j.tipo, j.id, j.nombre, j.correo, j.foto, j.creado, j.ingresos, j.clave, max(j.entrada, coalesce(r.actualizado, ''), coalesce(datetime(a.ultimo / 1000, 'unixepoch'), '')) visto, r.nombre reino, r.estrellas, r.animales, r.abiertos, r.nivel, r.extra, a.seg, a.juntos, a.partidas, a.viajes, a.dias, a.app, a.ultimo,
   coalesce((SELECT SUM(value) FROM json_each(r.estrellas)), 0) total FROM j LEFT JOIN reinos r ON r.codigo = 'J-' || j.clave LEFT JOIN a ON a.quien = j.clave) `;
const ORDEN = { visto: 'visto DESC', nuevo: 'creado DESC', tiempo: 'coalesce(seg, 0) DESC', estrellas: 'total DESC', nombre: 'nombre COLLATE NOCASE' };

export async function admin(req, env, url) {
  const u = await usuario(req, env); if (!u) return json({ error: 'Sin sesión' }, 401); if (!esAdmin(env, u)) return json({ error: 'Sin permiso', correo: u.correo }, 403);
  const [, , , que, tipo, id] = url.pathname.split('/'), db = env.DB, q = url.searchParams;
  if (que === 'resumen') return json(await resumen(db));
  if (que === 'usuarios' || que === 'usuarios.csv') {
    const b = (q.get('q') || '').trim().slice(0, 60).replace(/[\\%_]/g, '\\$&'), t = ['cuenta', 'invitado'].includes(q.get('tipo')) ? q.get('tipo') : '', csv = que.endsWith('csv'), n = csv ? 5000 : 25, pag = Math.max(0, Math.trunc(+q.get('pag')) || 0);
    const donde = `FROM t WHERE (?1 = '' OR tipo = ?1) AND (?2 = '%%' OR nombre LIKE ?2 ESCAPE '\\' OR correo LIKE ?2 ESCAPE '\\' OR coalesce(reino, '') LIKE ?2 ESCAPE '\\')`, like = '%' + b + '%';
    const [filas, cuantos] = await db.batch([db.prepare(BASE + `SELECT * ${donde} ORDER BY ${ORDEN[q.get('orden')] || ORDEN.visto}, tipo, id LIMIT ${n} OFFSET ${csv ? 0 : pag * n}`).bind(t, like), db.prepare(BASE + `SELECT COUNT(*) n ${donde}`).bind(t, like)]);
    const lista = filas.results.map(ficha); if (!csv) return json({ total: cuantos.results[0].n, por: n, lista });
    const c = v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    const cab = ['Tipo', 'Nombre', 'Correo', 'Reino', 'Nivel', 'Estrellas', 'Mascotas', 'Expediciones', 'Minutos jugados', 'Minutos en pareja', 'Partidas', 'Días activos', 'Registro (UTC)', 'Última visita (UTC)'];
    return new Response('\ufeff' + [cab, ...lista.map(f => [f.tipo, f.nombre, f.correo, f.reino, f.nivel, f.total, f.mascotas.length, f.exp.filter(Boolean).length, Math.round(f.seg / 60), Math.round(f.juntos / 60), f.partidas, f.dias, f.creado, f.visto])].map(r => r.map(c).join(',')).join('\r\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="luz-del-rey-${hoy()}.csv"`, 'Cache-Control': 'no-store' } });
  }
  if (que === 'usuario' && ['cuenta', 'invitado'].includes(tipo) && /^\d+$/.test(id || '')) {
    const r = await db.prepare(BASE + 'SELECT * FROM t WHERE tipo = ? AND id = ?').bind(tipo, +id).first(); if (!r) return json({ error: 'No existe' }, 404);
    const { results } = await db.prepare('SELECT dia, segundos, juntos, partidas, viajes FROM actividad WHERE quien = ? ORDER BY dia DESC LIMIT 30').bind(r.clave).all(); return json({ ...ficha(r), diario: results });
  }
  return json({ error: 'No existe' }, 404);
}

async function resumen(db) {
  const D = n => hoy(new Date(Date.now() - n * 864e5)), d0 = D(0), d6 = D(6), d29 = D(29), propio = `codigo LIKE 'J-%'`;
  const [c, act, dia, nuevos, inv, salas, rein, inst] = (await db.batch([
    db.prepare('SELECT COUNT(*) n FROM usuarios'),
    db.prepare(`SELECT COUNT(DISTINCT CASE WHEN dia = ?1 THEN quien END) hoy, COUNT(DISTINCT CASE WHEN dia >= ?2 THEN quien END) semana, COUNT(DISTINCT CASE WHEN dia >= ?3 THEN quien END) mes, COUNT(DISTINCT quien) todos, COUNT(DISTINCT CASE WHEN ultimo > ?4 THEN quien END) ahora, coalesce(SUM(segundos), 0) seg, coalesce(SUM(juntos), 0) juntos, coalesce(SUM(partidas), 0) partidas, coalesce(SUM(viajes), 0) viajes FROM actividad`).bind(d0, d6, d29, Date.now() - 24e4),
    db.prepare('SELECT dia, COUNT(*) n, SUM(segundos) seg FROM actividad WHERE dia >= ? GROUP BY dia').bind(d29),
    db.prepare(`SELECT creado FROM usuarios WHERE creado >= datetime('now', '-31 days')`),
    db.prepare(`SELECT COUNT(*) n FROM reinos WHERE ${propio} AND substr(codigo, 3) NOT IN (SELECT clave FROM claves)`),
    db.prepare(`SELECT COUNT(*) n, SUM(actualizado >= datetime('now', '-7 days')) semana FROM reinos WHERE codigo NOT LIKE 'J-%' AND codigo <> 'SALUD0'`),
    db.prepare(`SELECT estrellas, animales, abiertos, nivel, extra FROM reinos WHERE ${propio} ORDER BY actualizado DESC LIMIT 3000`),
    db.prepare('SELECT COUNT(DISTINCT quien) n FROM actividad WHERE app = 1')
  ])).map(r => r.results);
  const por = new Map(dia.map(r => [r.dia, r])), alta = {}; for (const r of nuevos) { const k = hoy(new Date(r.creado.replace(' ', 'T') + 'Z')); alta[k] = (alta[k] || 0) + 1; }
  const F = rein.map(ficha), cuenta = f => Array.from({ length: 5 }, (_, i) => F.filter(x => f(x, i)).length), carino = Array(10).fill(0), tienen = Array(10).fill(0);
  for (const f of F) { f.amistad.forEach((v, i) => { if (i < 10) carino[i] += +v || 0; }); f.mascotas.forEach(i => { if (i < 10) tienen[i]++; }); }
  return { cuentas: c[0].n, invitados: inv[0].n, ...act[0], salas: salas[0].n, salasSemana: salas[0].semana || 0, instalaron: inst[0].n, dias: Array.from({ length: 30 }, (_, i) => { const k = D(29 - i); return { dia: k, activos: por.get(k)?.n || 0, seg: por.get(k)?.seg || 0, nuevos: alta[k] || 0 }; }),
    jugadores: F.length, reinos: cuenta((x, i) => x.estrellas[i] > 0), viajesHechos: cuenta((x, i) => x.exp[i] > 0), final: F.filter(x => x.fin).length, nivel: F.length ? Math.round(F.reduce((s, x) => s + x.nivel, 0) / F.length * 10) / 10 : 0, carino, tienen };
}
