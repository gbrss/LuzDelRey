# Logo de Kadmiel en pixel art para la pantalla de carga. Uso: python3 arte/logo-carga.py salida.png
import sys, math, random
from PIL import Image, ImageDraw, ImageFont
W, H, N = 168, 56, 36  # 3 segundos a 12 cuadros; los 4 últimos se repiten si la carga tarda
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerifCondensed-BoldItalic.ttf', 25)
hx = lambda s: tuple(int(s[i:i+2], 16) for i in (0, 2, 4)) + (255,)
ORO = [hx(c) for c in ('fff0a0', 'f2c84b', 'c8922a', '7d5216')]
LET = [hx(c) for c in ('ffd45a', 'ffa62e', 'ff8420', 'ff6414', 'f04a10', 'c93412')]
ARC = [hx(c) for c in ('a3202e', 'c4611c', 'b8a02a', '2c8a3e', '2560a8', '5b2a8c')]
# letras: máscara de un bit, sin suavizado
m = Image.new('1', (W, H)); d = ImageDraw.Draw(m); d.fontmode = '1'
x = 40
for c, dx in zip('KADMIEL', (18, 18, 20, 25, 12, 17, 0)):
    b = d.textbbox((0, 0), c, font=F); d.text((x - b[0], 23 - b[1]), c, font=F, fill=1); x += dx
bb = m.getbbox(); L = m.load(); print('letras', bb)
luz = lambda c, k: tuple(min(255, round(v + (255 - v) * k)) for v in c[:3]) + (255,)
APAGA = [hx(c) for c in ('5a2018', '521a18', '4a1518', '421218', '3a0f16', '320c14')]
def estrella(put, x, y, r):
    for k in range(-r, r + 1):
        a = abs(k); c = hx('ffffff') if a < r * .5 else hx('ffe99a') if a < r * .8 else hx('ff9f43')
        put(x + k, y, c); put(x, y + k, c)
    for k in range(-(r // 3), r // 3 + 1): put(x + k, y + k, hx('fff6c0')); put(x + k, y - k, hx('fff6c0'))
    if r > 6:
        for a in (-1, 0, 1):
            for b in (-1, 0, 1): put(x + a, y + b, hx('ffffff'))
def cuadro(n):
    frente = 32 + n * 8.5            # hasta dónde se han encendido arcoíris y letras
    onda = 24 + (n - 17) * 17        # segunda pasada: un brillo cruza los dos a la vez
    fogonazo = {27: .25, 28: .55, 29: .35, 30: .15}.get(n, 0)
    im = Image.new('RGBA', (W, H)); p = im.load(); rnd = random.Random(7)
    def put(x, y, c):
        if 0 <= x < W and 0 <= y < H: p[x, y] = c
    # arcoíris de seis franjas, con los extremos deshechos en puntos
    cx, cy = (bb[0] + bb[2]) / 2, 42
    for y in range(H):
        for x in range(W):
            if y > cy or y >= bb[1] - 1 or x > frente: continue
            k = math.hypot((x - cx) / 62, (y - cy) / 39.6)
            i = int((1 - k) * 40 / 1.35)
            if k <= 1 and i < 6:
                f = (bb[1] + 3 - y) / 7
                if f >= 1 or ((x * 2 + y * 3) % 5) / 5 < f - .1: put(x, y, luz(ARC[i], max(.75 if frente - x < 5 else .35 if frente - x < 12 else 0, .6 if 0 <= onda - x < 7 else .3 if -4 <= onda - x < 13 else 0, fogonazo * .7)))
    # letras con borde oscuro, luz arriba y un destello que las recorre
    y0, y1 = bb[1], bb[3]
    for y in range(H):
        for x in range(W):
            if L[x, y]: continue
            if any(0 <= x+a < W and 0 <= y+b < H and L[x+a, y+b] for a in (-1, 0, 1) for b in (-2, -1, 0, 1)): put(x, y, hx('3a0a14') if y > y0 else hx('1c0610'))
    for y in range(y0, y1):
        for x in range(W):
            if not L[x, y]: continue
            c = LET[min(5, (y - y0) * 6 // (y1 - y0))]
            if not L[x, y-1]: c = hx('ffe99a')
            elif y + 1 < H and not L[x, y+1]: c = hx('a5260f')
            q = x + (y - y0) // 2
            if q > frente: c = APAGA[min(5, (y - y0) * 6 // (y1 - y0))]
            elif frente - q < 5 or 0 <= onda - q < 4 or onda - q == 6: c = hx('fffbe0')
            elif frente - q < 10: c = luz(c, .4)
            c = luz(c, fogonazo)
            put(x, y, c)
    # candelabro de nueve luces
    c0 = 18
    for r in (4, 8, 12, 16):
        for y in range(24, 42):
            for x in range(0, 37):
                k = math.hypot(x - c0, (y - 24))
                if r - 1.15 <= k < r + .6: put(x, y, ORO[1] if x < c0 else ORO[2])
    for y in range(21, 49): put(c0-1, y, ORO[0]); put(c0, y, ORO[1]); put(c0+1, y, ORO[2])
    for y, w in ((30, 2), (38, 2), (43, 2), (47, 2), (48, 3), (49, 5), (50, 6)):
        for x in range(-w, w + 1): put(c0 + x, y, ORO[0] if x < -w/3 else ORO[1] if x < w/3 else ORO[2])
    for x in range(-6, 7): put(c0 + x, 51, ORO[3])
    for i in range(-4, 5):
        x, t = c0 + i * 4, 14 if i else 12
        for a in (-1, 0, 1): put(x + a, 23, ORO[1] if a < 1 else ORO[2])
        for y in range(t + 2, 23): put(x, y, ORO[1]); put(x - 1 if i <= 0 else x + 1, y, ORO[0] if i <= 0 else ORO[2])
        if not i: 
            for y in range(t + 2, 23): put(x + 1, y, ORO[2])
        s = (n + i * 3) % 4; fx = x
        put(fx, t, hx('fffbe0')); put(fx, t - 1, hx('ffe066')); put(fx, t - 2, hx('ffb52e'))
        put(fx + (1 if s < 2 else -1), t, hx('ff8a1e')); put(fx + (1 if s < 2 else -1), t - 1, hx('ff8a1e'))
        if s in (1, 3): put(fx, t - 3, hx('ff6a14'))
        if not i: put(fx - 1, t, hx('ffb52e')); put(fx + 1, t, hx('ffb52e')); put(fx, t - 3, hx('ffb52e'))
    r = {25: 2, 26: 5, 27: 8, 28: 11, 29: 8, 30: 4, 31: 2}.get(n)
    if r: estrella(put, bb[2] - 11, y0 + 1, r)
    for f, x, y in ((26, 44, 24), (27, 104, 6), (28, 72, 38), (29, 126, 39)):
        r = {0: 2, 1: 4, 2: 2}.get(n - f)
        if r: estrella(put, x, y, r)
    return im
hoja = Image.new('RGBA', (W, H * N))
for n in range(N): hoja.paste(cuadro(n), (0, n * H))
hoja.quantize(128, method=2).save(sys.argv[1])
