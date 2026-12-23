"""Pincel de pixel art 32 x 32: formas, luz de cima à esquerda e contorno escuro, como nos demais ícones do jogo."""
import math
from pathlib import Path

from PIL import Image

LADO, CONTORNO = 32, (30, 19, 36)


def mistura(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def cor(h): return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) if isinstance(h, str) else h


def rampa(h):
    """Cinco tons, da sombra arroxeada ao brilho quente."""
    c = cor(h)
    return [mistura(c, (28, 14, 48), .66), mistura(c, (44, 22, 66), .36), c, mistura(c, (255, 238, 196), .32), mistura(c, (255, 255, 240), .68)]


def ruido(*n):
    s = 0
    for i, v in enumerate(n): s = (s * 374761393 + int(v) * 668265263 + i * 97) & 0xffffffff
    s = ((s ^ (s >> 13)) * 1274126177) & 0xffffffff
    return ((s ^ (s >> 16)) & 1023) / 1023


# --- formas: conjuntos de pixels ---
def poligono(*pts):
    r = set()
    for y in range(LADO):
        for x in range(LADO):
            px, py, dentro = x + .5, y + .5, False
            for i in range(len(pts)):
                (x1, y1), (x2, y2) = pts[i], pts[i - 1]
                if (y1 > py) != (y2 > py) and px < (x2 - x1) * (py - y1) / (y2 - y1) + x1: dentro = not dentro
            if dentro: r.add((x, y))
    return r


def elipse(cx, cy, rx, ry, giro=0):
    c, s = math.cos(math.radians(giro)), math.sin(math.radians(giro))
    return {(x, y) for y in range(LADO) for x in range(LADO)
            if (((x + .5 - cx) * c - (y + .5 - cy) * s) / rx) ** 2 + (((x + .5 - cx) * s + (y + .5 - cy) * c) / ry) ** 2 <= 1}


def traco(p, q, esp=1.3, fim=None):
    """Segmento que pode afinar até a ponta."""
    fim = esp if fim is None else fim
    dx, dy = q[0] - p[0], q[1] - p[1]; c = dx * dx + dy * dy or 1; r = set()
    for y in range(LADO):
        for x in range(LADO):
            t = min(1, max(0, ((x + .5 - p[0]) * dx + (y + .5 - p[1]) * dy) / c))
            if math.hypot(x + .5 - p[0] - dx * t, y + .5 - p[1] - dy * t) <= (esp + (fim - esp) * t) / 2: r.add((x, y))
    return r


def bezier(pts, n=14):
    r = []
    for i in range(n + 1):
        t, p = i / n, list(pts)
        while len(p) > 1: p = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for a, b in zip(p, p[1:])]
        r.append(p[0])
    return r


def curva(pts, esp=1.4, fim=None):
    fim = esp if fim is None else fim; b = bezier(pts); r = set(); n = len(b) - 1
    for i in range(n): r |= traco(b[i], b[i + 1], esp + (fim - esp) * i / n, esp + (fim - esp) * (i + 1) / n)
    return r


class Icone:
    def __init__(self): self.p = {}

    def cobrir(self, pontos, c):
        for q in pontos:
            if 0 <= q[0] < LADO and 0 <= q[1] < LADO: self.p[q] = cor(c)
        return self

    def volume(self, forma, tons, plano=0, separar=True):
        """Pinta com luz de cima à esquerda; `plano` escurece ou clareia o conjunto inteiro."""
        tons = tons if isinstance(tons, list) else rampa(tons)
        if separar and self.p:  # linha escura onde a peça encosta em outra já pintada
            for (x, y) in forma:
                for v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if v in self.p and v not in forma: self.p[v] = mistura(self.p[v], CONTORNO, .72)
        for (x, y) in forma:
            a = b = 0
            while (x - a - 1, y - a - 1) in forma: a += 1
            while (x + b + 1, y + b + 1) in forma: b += 1
            t = (a + .5) / (a + b + 1)
            n = 4 if t < .16 and a + b > 3 else 3 if t < .4 else 2 if t < .72 else 1
            if (x, y - 1) in forma and (x, y + 1) not in forma and n > 1: n -= 1
            self.p[(x, y)] = tons[max(0, min(4, n + plano))]
        return self

    def ponto(self, x, y, c): self.cobrir([(x, y)], c); return self

    def mapa(self, x, y, linhas, cores):
        """Desenho escrito à mão: cada letra é uma cor; ponto é vazio."""
        for j, l in enumerate(linhas):
            for i, k in enumerate(l):
                if k in cores: self.ponto(x + i, y + j, cores[k])
        return self

    def contorno(self, c=CONTORNO):
        borda = {(x + dx, y + dy) for (x, y) in self.p for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} - set(self.p)
        return self.cobrir(borda, c)

    def cintilar(self, *onde, c='fff3c4'):
        for x, y in onde:
            self.cobrir([(x, y)], 'ffffff'); self.cobrir([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)], c)
        return self

    def imagem(self):
        i = Image.new('RGBA', (LADO, LADO))
        for q, c in self.p.items(): i.putpixel(q, c + (255,))
        return i

    def salvar(self, pasta, nome): self.imagem().save(Path(pasta) / f'{nome}.png', optimize=True)


# --- peças compartilhadas ---
def folha(ic, x, y, giro, comp, larg, tons, forma='oval', separar=False):
    """Folha que nasce em (x, y); metade iluminada, metade na sombra e nervura."""
    tons = tons if isinstance(tons, list) else rampa(tons)
    c, s = math.cos(math.radians(giro)), -math.sin(math.radians(giro)); pts = {}
    for py in range(LADO):
        for px in range(LADO):
            dx, dy = px + .5 - x, py + .5 - y; u, v = (dx * c + dy * s) / comp, dy * c - dx * s
            if not 0 <= u <= 1: continue
            h = {'oval': math.sin(math.pi * u ** .8), 'lanca': math.sin(math.pi * u ** .55) * .9, 'gota': math.sin(math.pi * u ** 1.5),
                 'serrilha': math.sin(math.pi * u ** .7) * (1 if int(u * comp) % 2 else .68), 'agulha': .55 if u < .9 else .3,
                 'lobada': math.sin(math.pi * u ** .8) * (1.05 if int(u * comp / 2.2) % 2 == 0 else .5), 'coracao': math.sin(math.pi * u ** .5) * 1.05}[forma]
            if abs(v) <= max(.5, larg / 2 * h): pts[(px, py)] = 1 if abs(v) < .5 and larg > 3 else 3 if (v < 0) == (c >= -.2) else 2
    if separar:
        for (a, b) in pts:
            for v in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                if v in ic.p and v not in pts: ic.p[v] = mistura(ic.p[v], CONTORNO, .6)
    for q, n in pts.items(): ic.cobrir([q], tons[n])
    return ic


def flor(ic, x, y, r, petalas, tons, miolo='f5c542', giro=0):
    tons = tons if isinstance(tons, list) else rampa(tons)
    for n in range(petalas):
        a = math.radians(giro + 360 * n / petalas); px, py = x + math.cos(a) * r * .62, y - math.sin(a) * r * .62
        ic.volume(elipse(px, py, r * .5, r * .5), tons, 0 if math.sin(a) - math.cos(a) > -.3 else -1)
    return ic.volume(elipse(x, y, max(1.1, r * .33), max(1.1, r * .33)), miolo, separar=False)


def chama(ic, x, y, larg, alt, tons=('c8362a', 'f5762b', 'ffc23c', 'fff2b8')):
    for n, c in enumerate(tons):
        e = 1 - n * .24
        ic.cobrir(poligono((x - larg / 2 * e, y - alt * .22 * e), (x - larg * .32 * e, y - alt * .58 * e), (x + larg * .05, y - alt * e), (x + larg * .28 * e, y - alt * .62 * e), (x + larg / 2 * e, y - alt * .25 * e), (x + larg * .3 * e, y), (x - larg * .3 * e, y)), c)
    return ic


def cristal(ic, x, y, giro, comp, larg, tons, ponta=.3):
    """Prisma com três faces e ponta."""
    tons = tons if isinstance(tons, list) else rampa(tons)
    c, s = math.cos(math.radians(giro)), -math.sin(math.radians(giro)); forma = {}
    for py in range(LADO):
        for px in range(LADO):
            dx, dy = px + .5 - x, py + .5 - y; u, v = (dx * c + dy * s) / comp, dy * c - dx * s
            if not 0 <= u <= 1: continue
            h = larg / 2 * (min(1, (1 - u) / ponta))
            if abs(v) <= max(.5, h):
                w = v if c >= 0 else -v; f = w / (larg / 2)
                forma[(px, py)] = (4 if f < -.45 else 3 if f < .2 else 1) if u < 1 - ponta else (4 if f < 0 else 2)
    for (a, b) in forma:
        for v in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
            if v in ic.p and v not in forma: ic.p[v] = mistura(ic.p[v], CONTORNO, .7)
    for q, n in forma.items(): ic.cobrir([q], tons[n])
    return ic


def rocha(ic, pts, tons, semente=1, faces=7):
    """Pedra lapidada em facetas; `pts` é o contorno."""
    tons = tons if isinstance(tons, list) else rampa(tons); f = poligono(*pts)
    if not f: return ic
    x0, x1, y0, y1 = min(p[0] for p in f), max(p[0] for p in f), min(p[1] for p in f), max(p[1] for p in f)
    s = [(x0 + ruido(semente, n, 1) * (x1 - x0), y0 + ruido(semente, n, 2) * (y1 - y0)) for n in range(faces)]
    for v in list(f):
        for w in ((v[0] + 1, v[1]), (v[0] - 1, v[1]), (v[0], v[1] + 1), (v[0], v[1] - 1)):
            if w in ic.p and w not in f: ic.p[w] = mistura(ic.p[w], CONTORNO, .7)
    for (x, y) in f:
        k = min(s, key=lambda q: (q[0] - x) ** 2 + (q[1] - y) ** 2)
        t = ((k[0] - x0) / max(1, x1 - x0) + 1.3 * (k[1] - y0) / max(1, y1 - y0)) / 2.3
        ic.cobrir([(x, y)], tons[4 if t < .22 else 3 if t < .45 else 2 if t < .68 else 1])
    return ic


SIMBOLOS = {  # sinal de cada material de Prestígio, gravado nas ligas
    'scath': ('.###.', '#...#', '#.#.#', '#...#', '.###.'), 'gealach': ('.##..', '#....', '#....', '#...#', '.###.'),
    'fuil': ('..#..', '..#..', '.###.', '.###.', '..#..'), 'cuimhne': ('####.', '...#.', '##.#.', '#..#.', '####.'),
    'anam': ('.#.#.', '#####', '#####', '.###.', '..#..'), 'realta': ('..#..', '.###.', '#####', '.###.', '..#..'),
    'cath': ('#...#', '.#.#.', '..#..', '.#.#.', '#...#'), 'luaith': ('#.#.#', '.....', '.#.#.', '.....', '#.#.#'),
    'mionn': ('#.#.#', '#.#.#', '#####', '#####', '.....'), 'creacht': ('#....', '##...', '.###.', '...##', '....#'),
    'fothrach': ('#####', '.#.#.', '.#...', '.#.#.', '#####'), 'cogadh': ('..#..', '.###.', '#.#.#', '..#..', '..#..'),
    'brigid': ('..#..', '..##.', '.###.', '#####', '.###.'), 'nuada': ('#.#.#', '#.#.#', '#####', '.####', '..##.'),
    'goibniu': ('#####', '#####', '..#..', '..#..', '..#..'), 'lugh': ('#.#.#', '.###.', '#####', '.###.', '#.#.#'),
    'morrigan': ('#...#', '##.##', '.###.', '..#..', '..#..'), 'dagda': ('#...#', '#####', '#####', '.###.', '#...#'),
}


def gravar(ic, nome, x, y, c):
    return ic.mapa(x, y, SIMBOLOS[nome], {'#': c})
