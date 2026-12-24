// Guarda en D1 el reino de cada sala o persona. El avance solo suma: nunca se pierden estrellas ni animales.
const num = (v, min, max, d = min) => Number.isFinite(+v) ? Math.min(max, Math.max(min, Math.trunc(+v))) : d;
const lista = v => { try { const a = JSON.parse(v); return Array.isArray(a) ? a : []; } catch { return []; } };
const objeto = v => { try { const a = JSON.parse(v); return a && typeof a === 'object' && !Array.isArray(a) ? a : {}; } catch { return {}; } };
const nums = (v, n, max) => Array.from({ length: n }, (_, i) => num(Array.isArray(v) ? v[i] : 0, 0, max));
const ids = (v, n) => [...new Set((Array.isArray(v) ? v : []).filter(i => Number.isInteger(i) && i >= 0 && i < n))];
const texto = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
const dia = v => /^\d{4}-\d\d-\d\d$/.test(v || '') ? v : '';

export function limpiar(V) {
  const r = V?.reto || {};
  return {
    name: texto(V?.name, 18) || 'Nuestro Reino',
    sky: num(V?.sky, 0, 4), ground: num(V?.ground, 0, 4), deco: num(V?.deco, 0, 5),
    stars: nums(V?.stars, 5, 3), pets: ids(V?.pets, 10), open: num(V?.open, 1, 5), spirit: num(V?.spirit, 1, 11),
    et: nums(V?.et, 5, 2), gem: nums(V?.gem, 5, 7), guard: ids(V?.guard, 5), kit: ids(V?.kit, 4), kitn: Array.from({ length: 4 }, (_, i) => texto(V?.kitn?.[i], 12)),
    am: nums(V?.am, 10, 50), acc: nums(V?.acc, 10, 6), lug: (Array.isArray(V?.lug) ? V.lug : []).slice(0, 40).filter(Array.isArray).map(a => [num(a[0], 0, 20), num(a[1], 0, 2000)]),
    reto: { d: dia(r.d), t: num(r.t, 0, 99999), g: num(r.g, 0, 3), r: num(r.r, 0, 9999) }, fin: num(V?.fin, 0, 1)
  };
}

export function unir(a, b) { // b es lo más reciente
  if (!a) return b;
  const mayor = k => a[k].map((s, i) => Math.max(s, b[k][i])), junta = k => [...new Set([...a[k], ...b[k]])];
  const reto = a.reto.d === b.reto.d ? { d: b.reto.d, t: a.reto.t && b.reto.t ? Math.min(a.reto.t, b.reto.t) : a.reto.t || b.reto.t, g: Math.max(a.reto.g, b.reto.g), r: Math.max(a.reto.r, b.reto.r) } : a.reto.d > b.reto.d ? a.reto : b.reto;
  return { ...b, stars: mayor('stars'), et: mayor('et'), am: mayor('am'), gem: a.gem.map((g, i) => g | b.gem[i]), pets: junta('pets'), guard: junta('guard'), kit: junta('kit'), kitn: b.kitn.map((n, i) => n || a.kitn[i]), open: Math.max(a.open, b.open), spirit: Math.max(a.spirit, b.spirit), fin: Math.max(a.fin, b.fin), reto };
}

export async function leer(db, codigo) {
  const r = await db.prepare('SELECT * FROM reinos WHERE codigo = ?').bind(codigo).first(); if (!r) return null;
  return limpiar({ ...objeto(r.extra), name: r.nombre, sky: r.cielo, ground: r.suelo, deco: r.adornos, stars: lista(r.estrellas), pets: lista(r.animales), open: r.abiertos, spirit: r.nivel });
}

export const guardar = (db, codigo, V) => db.prepare(`INSERT INTO reinos (codigo, nombre, cielo, suelo, adornos, estrellas, animales, abiertos, nivel, extra) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
  ON CONFLICT(codigo) DO UPDATE SET nombre = ?2, cielo = ?3, suelo = ?4, adornos = ?5, estrellas = ?6, animales = ?7, abiertos = ?8, nivel = ?9, extra = ?10, actualizado = CURRENT_TIMESTAMP`)
  .bind(codigo, V.name, V.sky, V.ground, V.deco, JSON.stringify(V.stars), JSON.stringify(V.pets), V.open, V.spirit, JSON.stringify({ et: V.et, gem: V.gem, guard: V.guard, kit: V.kit, kitn: V.kitn, am: V.am, acc: V.acc, lug: V.lug, reto: V.reto, fin: V.fin })).run();
