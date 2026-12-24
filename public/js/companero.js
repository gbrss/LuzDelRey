// Modo individual: el juego mueve a la pareja. Sigue a la persona, coopera en cada tramo, rescata y pelea.
const SOLO = { on: false, me: 0, stay: 0, late: 0, aim: null, hop: 0, hug: 0 };
const yo = () => NET.on ? NET.me : SOLO.on ? SOLO.me : -1; // a quién mueve esta pantalla; -1 si son los dos
const PAL = (() => {
  let p, h, list;
  const go = (x, tol = 5) => { const d = x - p.x; press(p.i + 'r', d > tol); press(p.i + 'l', d < -tol); };
  const jump = () => { if (SOLO.hop <= 0 && p.on) { press(p.i + 'j', false); press(p.i + 'j', true); SOLO.hop = .38; return true; } };
  const act = (k) => { press(p.i + k, false); press(p.i + k, true); press(p.i + k, false); };
  const over = (x, s, m = 6) => x > s.x - m && x < s.x + s.w + m;

  // camina hacia x saltando pozos, espinas, muros y enemigos
  function walk(tx, tol) {
    const L = G.L; if (SOLO.aim != null) { if (p.on && SOLO.hop < .25) SOLO.aim = null; else return go(SOLO.aim); }
    const dir = Math.sign(tx - p.x) || 1; if (!p.on || Math.abs(tx - p.x) < (tol || 5)) return go(tx, tol);
    const ax = p.x + dir * 13, alto = p.y < GY - 20, piso = list.some(s => over(ax, s) && s.y >= p.y - 3 && s.y < p.y + 60);
    const pua = !alto && L.spikes.some(s => over(ax + dir * 6, s)) || alto && L.spikes.some(s => over(p.x, s, 2)) && !list.some(s => s.one && over(ax, s, 0) && Math.abs(s.y - p.y) < 4);
    if (!piso || pua) {
      const op = list.filter(s => (dir > 0 ? s.x > p.x : s.x + s.w < p.x) && s.y >= p.y - 92 && s !== p.on).map(s => dir > 0 ? s.x + Math.min(20, s.w / 2) : s.x + s.w - Math.min(20, s.w / 2));
      for (const s of L.spikes) if (alto) { const f = dir > 0 ? s.x + s.w + 22 : s.x - 22; if (Math.abs(f - p.x) < 112 && (f - p.x) * dir > 0) op.push(f); }
      op.sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x)); if (op[0] == null || Math.abs(op[0] - p.x) > 170) return go(tx); SOLO.aim = op[0]; jump(); return go(SOLO.aim);
    }
    if (list.some(s => !s.one && over(ax + dir * 8, s, 0) && s.y < p.y - 4 && s.y + s.h > p.y - 30)) jump();
    if (G.freeze <= 0 && L.foes.some(f => f.dead <= 0 && Math.abs(f.y - p.y) < 20 && (f.x - p.x) * dir > 0 && (f.x - p.x) * dir < 60)) jump();
    if (L.beams.some(m => { const q = (G.t + m.p) % 3, d = (m.x - p.x) * dir; return d > 14 && d < 42 && (q < 1.25 || q > 2.4); })) return go(p.x);
    go(tx, tol);
  }

  // cada tramo que necesita a dos; devuelve true si ya decidió qué hacer
  const PLAN = {
    stack(a, d) {
      if (d.k !== 'step') return; const base = a + 156, sube = a + 205;
      if (!d.on) {
        if (h.x < a + 20 || h.y < GY - 100) return h.y < GY - 100 && (go(a + 84), true);
        if (h.on && h.idle > 1.6 && Math.abs(h.x - base) < 16) SOLO.hug = 1; if (Math.abs(h.x - base) > 26 && h.on !== 'head') SOLO.hug = 0;
        if (!SOLO.hug) return go(base, 3), true;                                 // hace de escalera
        if (p.on === 'head') { jump(); go(sube); } else if (!p.on) go(p.y < GY - 70 && Math.abs(p.x - h.x) < 60 && SOLO.top ? sube : h.x); else if (Math.abs(p.x - h.x + 44) < 7) { jump(); go(h.x); } else go(h.x - 44, 3);
        SOLO.top = p.on === 'head' || (SOLO.top && !p.on); return true;
      }
      if (h.x < a + 160 || p.x > a + 238) return; // ya hay escalón: subir por él
      if (p.y < GY - 100) go(a + 262); else if (p.on === d) { jump(); go(a + 200); } else if (!p.on) go(p.x < a + 150 && !SOLO.esc ? a + 126 : a + 200); else if (Math.abs(p.x - a - 84) < 6) { jump(); go(a + 126); } else go(a + 84); SOLO.esc = p.on === d || (SOLO.esc && !p.on); return true;
    },
    gate(a, d) {
      if (d.k !== 'gate') return; const hp = h.x > d.x + 20, pp = p.x > d.x + 20;
      if (hp && pp) return; if (!hp && !pp) { if (Math.abs(h.x - d.a) < 24 && h.on && (h.idle > .8 || SOLO.gate)) { SOLO.gate = 1; walk(d.b); } else { SOLO.gate = 0; if (h.x < a - 30) return; walk(d.a); } return true; }
      if (hp) { walk(d.pb || p.x > d.x - 30 && d.open ? d.b + 30 : d.a); if (!d.pb && h.idle > 1) say('Pisa la placa celeste para que ' + NAMES[p.i] + ' pueda pasar.'); return true; }
      walk(d.b); return true;
    },
    duo(a, d) { if (d.k !== 'duo' || h.y < GY - 120 && h.x > d.x + d.w) { if (d.k === 'duo' && p.x < d.x + d.w + 4) { go(d.x + (d.y < d.y1 + 2 ? 130 : 66)); if (d.y > d.y1 + 2 && h.idle > 1.5) SOLO.late += .05; return true; } return; } if (h.x < d.x - 60) return; if (h.x > d.x + 280) return; const o = h.x < d.x + 48 ? 70 : 26; if (d.y > d.y1 + 1) { p.x > d.x ? go(d.x + o) : walk(d.x + o); return true; } if (p.on === d && h.on === d) { go(d.x + o); return true; } },
    lift(a, d) {
      if (d.k !== 'lift' || p.x > a + 246) return; if (h.x < a - 40) return;
      if (p.on === d) { if (d.x > d.x1 - 8) { jump(); SOLO.aim = a + 274; } else go(d.x + (h.on === d && h.x < d.x + 38 ? 58 : 24)); } else if (!p.on) go(p.x > a + 170 ? a + 274 : d.x + 38); else if (d.x < d.x0 + 18 && d.dx <= .2 && p.x > a - 24) { SOLO.aim = null; go(d.x + 38); } else walk(a - 14); return true;
    },
    cage(a, c) { if (c.free || Math.abs(h.x - c.x) > 90) return; walk(c.x + (h.x > c.x ? -16 : 16)); return true; },
    rock(a, d) { if (d.k !== 'rock' || !d.hp || h.x < a - 20) return; if (h.pet === 9) { walk(Math.min(h.x - 40, a + 60)); return true; } if (p.pet !== 9) { if (!V.pets.includes(9)) return; for (let k = 0; k < 10 && p.pet !== 9; k++) swapPet(p.i); } if (Math.abs(p.x - a - 100) < 9) { p.face = 1; if (p.cd <= 0) act('p'); } go(a + 102, 3); return true; },
    viento(a, d) { if (d.k !== 'viento' || h.x < a - 30 || p.x > a + 262 || h.x < a + 125 && h.y > GY - 120) return; if (p.y < GY - 178 && p.x > a + 60) go(a + 290); else if (p.x > a + 132 && p.y < GY - 150) go(a + 290); else walk(a + 92); return true; },
    bounce(a) { if (h.x < a - 30 || p.x > a + 262 || h.x < a + 125 && h.y > GY - 120) return; if (p.y < GY - 166 && p.x > a + 112) go(a + 290); else if (p.boost && !p.on) go(p.y < GY - 172 ? a + 180 : a + 114); else walk(a + 92); return true; }
  };

  function boss() {
    const b = G.boss, B = G.L.boss, soy = b.tg === p.i, medio = (B.x0 + B.x1) / 2, bala = G.shots.some(s => s.k !== 'sword' && Math.abs(s.x - p.x) < 58);
    if (soy) { go(b.x < medio ? B.x1 - 40 : B.x0 + 40, 8); if (Math.abs(p.x - b.x) < 84 || bala) jump(); return; }
    if (!p.on) return go(b.x); if (b.inv > 0 || Math.abs(p.x - b.x) < 62) { go(p.x < b.x ? b.x - 96 : b.x + 96); if (bala) jump(); return; }
    // deja que la persona ataque primero; si no lo hace, salta
    SOLO.wait = (SOLO.wait || 0) + 1 / 60; if (Math.abs(p.x - b.x) < 100) { if (SOLO.wait > 1.2 && b.y === GY && b.st !== 'tell') { SOLO.wait = 0; jump(); go(b.x); } else { go(p.x); if (bala) jump(); } } else go(b.x);
  }

  function care() { // usa su animal cuando ayuda
    if (p.pet == null || p.cd > 0 || p.down) return; const id = p.pet, b = G.boss, mal = h.n <= 2 || p.n <= 2;
    if (id === 7 && mal || id === 0 && b.on && !b.dead && mal || id === 1 && b.on && !b.dead && b.st === 'tell' || id === 8 && G.dk > .5 && G.light <= 0 || id === 4 && h.down) act('p');
    if (id === 2) { const o = b.on && !b.dead ? b.x : G.L.foes.find(f => f.dead <= 0 && Math.abs(f.y - p.y) < 30 && Math.abs(f.x - p.x) < 170)?.x; if (o != null && Math.sign(o - p.x) === p.face && p.on) act('p'); }
  }

  return dt => {
    if (!SOLO.on || !G || mode !== 'play') return; h = G.P[SOLO.me]; p = G.P[1 - SOLO.me]; list = solids(); SOLO.hop -= dt; if (SOLO.hop <= 0) press(p.i + 'j', false);
    if (G.win || G.fade || p.down) { for (const k of 'lrj') press(p.i + k, false); return; }
    // si quedó muy atrás, la Paloma lo trae: nunca se traba la partida
    const lejos = Math.hypot(h.x - p.x, h.y - p.y), firme = h.on && h.on.k === 'g'; SOLO.late = lejos > 330 && !SOLO.stay ? SOLO.late + dt : Math.max(0, SOLO.late - dt * 2); if (firme && (SOLO.late > 3 || SOLO.call && lejos > 130)) { burst(p.x, p.y - 20, '#fff', 16); p.x = h.x - h.face * 18; p.y = h.y - 4; p.vx = p.vy = 0; p.inv = 1.5; p.tr = []; SOLO.late = 0; SOLO.aim = null; burst(p.x, p.y - 20, '#dfe9ff', 26); sfx('p4'); } SOLO.call = 0;
    care();
    if (h.down) { if (near(70)) act('d'); return walk(h.x); }
    if (near(75) && h.n <= 2 && p.n >= 3 && (SOLO.gift = (SOLO.gift || 0) - dt) <= 0) { SOLO.gift = 4; act('d'); }
    if (G.fuse > 0) { press(p.i + 'j', p.y > h.y + 6); SOLO.hop = 1; return go(h.x - h.face * 34, 8); }
    if (G.boss.on && !G.boss.dead) return boss();
    if (SOLO.stay) return go(p.x);
    const c = G.L.chunks.find(c => PLAN[c.t] && Math.max(h.x, p.x) > c.x0 - 40 && Math.min(h.x, p.x) < c.x1);
    if (c) for (const o of c.t === 'cage' ? G.L.cages : c.t === 'bounce' ? [0] : G.dyn0) if ((!o || o.x >= c.x0 && o.x <= c.x1) && PLAN[c.t](c.x0, o)) return;
    if (G.L.portal - 270 < h.x) { if (G.boss.dead && p.n < HP) { const f = G.L.fruits.filter(f => !f.off && f.x > G.L.portal - 240).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (f) return walk(f.x); } if (G.e === 2 && !G.reto && G.boss.dead && h.x > G.L.portal + 24) { if (conGuardian(p) && (G.bar > 0 || h.n >= HP && p.n >= HP) && p.n > 1 && conGuardian(h) && (SOLO.luz = (SOLO.luz || 0) - 1 / 60) <= 0) { SOLO.luz = .8; act('d'); } return walk(G.L.portal + 68); } if (Math.abs(h.x - G.L.portal) < 60) return walk(G.L.portal + (h.x > G.L.portal ? -20 : 20)); }
    if (G.L.boss.x0 < h.x && !G.boss.on && !G.boss.dead) return walk(Math.max(h.x - 30, G.L.boss.x0 + 50));
    const f = p.n < HP && G.L.fruits.find(f => !f.off && f.y > GY - 40 && Math.abs(f.x - p.x) < 60 && Math.abs(f.x - h.x) < 130); if (f && p.on && p.y > GY - 5) return walk(f.x);
    const lado = h.x > p.x ? -1 : 1; if (Math.abs(h.x - p.x) > 46) walk(h.x + lado * 34); else go(p.x);
  };
})();
