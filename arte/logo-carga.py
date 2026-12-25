# Logo de Kadmiel en pixel art para la pantalla de carga. Uso: python3 arte/logo-carga.py salida.webp
import sys, math
from PIL import Image, ImageDraw, ImageFont
W, H, N = 336, 112, 36  # 3 segundos a 12 cuadros; los 4 últimos se repiten si la carga tarda
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerifCondensed-BoldItalic.ttf', 50)
hx = lambda s: tuple(int(s[i:i+2], 16) for i in (0, 2, 4)) + (255,)
mez = lambda a, b, k: tuple(round(u + (v - u) * k) for u, v in zip(a[:3], b[:3])) + (255,)
luz = lambda c, k: mez(c, (255, 255, 255), k) if k else c
def rampa(cs, n):
    cs = [hx(c) for c in cs]; o = []
    for i in range(n): t = i * (len(cs) - 1) / (n - 1); a = min(int(t), len(cs) - 2); o.append(mez(cs[a], cs[a + 1], t - a))
    return o
ORO = [hx(c) for c in ('fff6c4', 'ffe07a', 'f2c03f', 'cf9529', '9c691c', '5f3d10')]
LET = rampa(('ffe070', 'ffb636', 'ff8c22', 'ff6a16', 'f24c10', 'c93412'), 13); APAGA = rampa(('5a2018', '4a1518', '32 0c14'.replace(' ', '')), 13)
ARC = rampa(('a81f30', 'c8601c', 'bda32a', '2e9040', '2562ae', '5e2c92'), 12)
B4 = ((0, 8, 2, 10), (12, 4, 14, 6), (3, 11, 1, 9), (15, 7, 13, 5)); tram = lambda x, y: (B4[y % 4][x % 4] + .5) / 16
m = Image.new('1', (W, H)); d = ImageDraw.Draw(m); d.fontmode = '1'; x = 80
for c, dx in zip('KADMIEL', (37, 37, 40, 49, 25, 33, 0)):
    b = d.textbbox((0, 0), c, font=F); d.text((x - b[0], 46 - b[1]), c, font=F, fill=1); x += dx
bb = m.getbbox(); L = m.load(); print('letras', bb); es = lambda x, y: 0 <= x < W and 0 <= y < H and L[x, y]
borde = {(x, y) for y in range(H) for x in range(W) if not L[x, y] and any(es(x + a, y + b) for a in (-2, -1, 0, 1, 2) for b in (-3, -2, -1, 0, 1, 2) if abs(a) + abs(b) < 4)}
def estrella(put, x, y, r):
    for k in range(-r, r + 1):
        a = abs(k) / r; c = hx('ffffff') if a < .5 else hx('ffe99a') if a < .8 else hx('ff9f43')
        g = 1 if a < .45 and r > 5 else 0
        for q in range(-g, g + 1): put(x + k, y + q, c); put(x + q, y + k, c)
    for k in range(-(r // 3), r // 3 + 1): put(x + k, y + k, hx('fff6c0')); put(x + k, y - k, hx('fff6c0'))
    n = r // 6
    for a in range(-n - 1, n + 2):
        for b in range(-n - 1, n + 2):
            if abs(a) + abs(b) <= n + 1: put(x + a, y + b, hx('ffffff'))
def cuadro(n):
    frente = 64 + n * 17             # hasta dónde se han encendido arcoíris y letras
    onda = 48 + (n - 17) * 34        # segunda pasada: un brillo cruza los dos a la vez
    fogonazo = {27: .25, 28: .55, 29: .35, 30: .15}.get(n, 0)
    im = Image.new('RGBA', (W, H)); p = im.load()
    def put(x, y, c):
        if 0 <= x < W and 0 <= y < H: p[x, y] = c
    # arcoíris: doce tonos con trama entre ellos y extremos deshechos en puntos
    cx, cy, y0, y1 = (bb[0] + bb[2]) / 2, 84, bb[1], bb[3]
    for y in range(y0 - 3):
        for x in range(min(W, int(frente) + 1)):
            k = math.hypot((x - cx) / 124, (y - cy) / 79); t = (1 - k) * 79 / 1.42
            if not 0 <= t < 12: continue
            u = tram(x, y)
            if (y0 + 4 - y) / 16 < u or (t < 1 and t < u * .8) or (t > 11 and 12 - t < u * .8): continue
            put(x, y, luz(ARC[min(11, int(t + u * .8 - .4)) if t > .4 else 0], max(.75 if frente - x < 9 else .35 if frente - x < 24 else 0, .6 if 0 <= onda - x < 13 else .3 if -8 <= onda - x < 26 else 0, fogonazo * .7)))
    # letras: borde oscuro, degradado con trama, bisel y un destello que las recorre
    for x, y in borde: put(x, y, hx('3a0a14') if y > y0 + 1 else hx('1c0610'))
    for y in range(y0, y1):
        for x in range(W):
            if not L[x, y]: continue
            i = min(12, int((y - y0) / (y1 - y0) * 12 + tram(x, y))); q = x + (y - y0) * .5
            if q > frente: c = APAGA[i] if L[x, y - 1] else hx('74301f')
            else:
                c = LET[i]
                if not es(x, y - 1): c = hx('fff0b0')
                elif not es(x - 1, y): c = mez(c, hx('fff0b0'), .55)
                elif not es(x, y + 1): c = hx('8f1f0e')
                elif not es(x + 1, y): c = mez(c, hx('8f1f0e'), .6)
                elif not es(x, y + 2): c = mez(c, hx('8f1f0e'), .3)
                if frente - q < 9 or 0 <= onda - q < 7 or 10 <= onda - q < 12: c = hx('fffbe0')
                elif frente - q < 20: c = luz(c, .4)
            put(x, y, luz(c, fogonazo))
    # candelabro de nueve luces
    c0 = 36
    for r in (8, 16, 24, 32):
        for y in range(48, 84):
            for x in range(0, 74):
                e = math.hypot(x - c0, y - 48) - r
                if -2.4 <= e < 1.6: i = 0 if -.9 <= e < 0 and x < c0 else 1 if -1.7 <= e < .8 else 2 if e >= .8 else 3; put(x, y, ORO[min(5, i + (x > c0 + 2) + (e < -1.7))])
        for s in (-1, 1): # nudos a media rama
            a = math.pi * .25; kx, ky = c0 + s * (r - .4) * math.cos(a), 48 + (r - .4) * math.sin(a)
            for u in range(-3, 4):
                for v in range(-3, 4):
                    if math.hypot(u, v) < 2.7: put(round(kx + u), round(ky + v), ORO[0 if u + v < -1 else 2 if u + v < 2 else 4])
    for y in range(40, 98):
        for a, i in ((-2, 2), (-1, 0), (0, 1), (1, 2), (2, 4)): put(c0 + a, y, ORO[i])
    for y, w in ((57, 3), (58, 4), (59, 4), (60, 3), (73, 3), (74, 4), (75, 4), (76, 3), (86, 3), (87, 4), (88, 4), (89, 3), (93, 3), (94, 4), (95, 5), (96, 6), (97, 8), (98, 10), (99, 11), (100, 12), (101, 12), (102, 13), (103, 13)):
        for x in range(-w, w + 1):
            t = (x + w) / (2 * w); i = 1 if t < .12 else 0 if t < .34 else 1 if t < .52 else 2 if t < .74 else 3 if t < .92 else 4; put(c0 + x, y, ORO[min(5, i + (y in (100, 103)) + (y == 103))])
    for i in range(-4, 5):
        x, t = c0 + i * 8, 29 if i else 25
        for y, w in ((45, 3), (46, 3), (47, 2), (48, 2)):
            for a in range(-w, w + 1): put(x + a, y, ORO[0 if a == -w + 1 else 1 if a < 0 else 2 if a < w else 4] if y < 47 else ORO[3 if a < w else 4])
        for y in range(t + 3, 45): # vela
            for a, q in ((-1, 'fff3cf'), (0, 'f6dfa4'), (1, 'd3ab62')): put(x + a, y, hx(q) if y > t + 4 else luz(hx(q), .35))
        s = (n + i * 3) % 4; v = (-1, 0, 1, 0)[s]; alto = (8, 10, 9, 11)[s] + (2 if not i else 0); put(x, t + 2, hx('4a2410'))
        for k in range(alto): # llama
            f = k / alto; w = 2.3 * math.sin(math.pi * min(1, .22 + f * .8)) + (.35 if not i else 0); o = v * f * f * 1.6
            for a in range(-3, 4):
                e = abs(a - o) / max(.3, w)
                if e <= 1: put(x + a, t + 1 - k, hx('fffbe6') if e < .45 and f < .5 else hx('ffe066') if e < .75 and f < .7 else hx('ffb02e') if f < .82 else hx('ff7418'))
    r = {25: 4, 26: 9, 27: 15, 28: 21, 29: 15, 30: 8, 31: 4}.get(n)
    if r: estrella(put, bb[2] - 22, y0 + 2, r)
    for f, x, y in ((26, 88, 48), (27, 208, 12), (28, 144, 76), (29, 252, 78)):
        r = {0: 3, 1: 8, 2: 4}.get(n - f)
        if r: estrella(put, x, y, r)
    return im
hoja = Image.new('RGBA', (W, H * N))
for n in range(N): hoja.paste(cuadro(n), (0, n * H))
hoja.save(sys.argv[1], lossless=True, quality=100, method=6)
