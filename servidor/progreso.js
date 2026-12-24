// Guarda en D1 el reino de cada sala. El avance solo suma: nunca se pierden estrellas ni animales.
const num = (v, min, max, d = min) => Number.isFinite(+v) ? Math.min(max, Math.max(min, Math.trunc(+v))) : d;
const lista = v => { try { const a = JSON.parse(v); return Array.isArray(a) ? a : []; } catch { return []; } };

export function limpiar(V) {
  const s = Array.isArray(V?.stars) ? V.stars : [], p = Array.isArray(V?.pets) ? V.pets : [];
  return {
    name: (typeof V?.name === 'string' && V.name.trim().slice(0, 18)) || 'Nuestro Reino',
    sky: num(V?.sky, 0, 4), ground: num(V?.ground, 0, 4), deco: num(V?.deco, 0, 5),
    stars: [0, 1, 2, 3, 4].map(i => num(s[i], 0, 3)), pets: [...new Set(p.filter(i => Number.isInteger(i) && i >= 0 && i < 10))],
    open: num(V?.open, 1, 5), spirit: num(V?.spirit, 1, 11)
  };
}

export function unir(a, b) { // b es lo más reciente
  if (!a) return b;
  return { ...b, stars: a.stars.map((s, i) => Math.max(s, b.stars[i])), pets: [...new Set([...a.pets, ...b.pets])], open: Math.max(a.open, b.open), spirit: Math.max(a.spirit, b.spirit) };
}

export async function leer(db, codigo) {
  const r = await db.prepare('SELECT * FROM reinos WHERE codigo = ?').bind(codigo).first(); if (!r) return null;
  return limpiar({ name: r.nombre, sky: r.cielo, ground: r.suelo, deco: r.adornos, stars: lista(r.estrellas), pets: lista(r.animales), open: r.abiertos, spirit: r.nivel });
}

export const guardar = (db, codigo, V) => db.prepare(`INSERT INTO reinos (codigo, nombre, cielo, suelo, adornos, estrellas, animales, abiertos, nivel) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
  ON CONFLICT(codigo) DO UPDATE SET nombre = ?2, cielo = ?3, suelo = ?4, adornos = ?5, estrellas = ?6, animales = ?7, abiertos = ?8, nivel = ?9, actualizado = CURRENT_TIMESTAMP`)
  .bind(codigo, V.name, V.sky, V.ground, V.deco, JSON.stringify(V.stars), JSON.stringify(V.pets), V.open, V.spirit).run();
