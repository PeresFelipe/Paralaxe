"""Monta as 27 ilustrações animadas das cartas em pixel art.

Uso: python3 ferramentas/arte/montarIlustracoesDasCartas.py
Usa os ícones de Shikashi (CC BY 4.0) que já acompanham o jogo; cenário, luz e movimento são do Paralaxe.
Requer Pillow. A mesma entrada sempre produz as mesmas imagens.

Cada carta é desenhada em 100 x 64 e ampliada quatro vezes, sem suavização: 400 x 256 com pixels inteiros.
Saídas: <profissao>.<carta>.gif e .png (movimento reduzido).
"""
import math
import random
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw

ARTE = Path(__file__).resolve().parents[2] / 'aplicativos/jogo/publico/arte'
SAIDA = ARTE / 'cartas/ilustracoes'
L, A, ESCALA, QUADROS, ATRASO = 100, 64, 4, 8, 120
CONTORNO, OURO, CREME = (38, 24, 38), (254, 174, 52), (255, 236, 200)
LARANJA, VERMELHO, MADEIRA, MADEIRA_CLARA = (247, 118, 34), (196, 72, 53), (122, 62, 52), (188, 109, 74)
# Golpe em oito quadros: ergue, desce, encosta e volta. O impacto fica nos quadros 4 e 5.
GOLPE = (0, -12, -22, -26, 40, 40, 22, 8)


@lru_cache(maxsize=None)
def icone(nome): return Image.open(ARTE / f'icones/shikashi/{nome}.png').convert('RGBA')


class Cena:
    def __init__(self, t, cores):
        """Fundo em faixas, de cima para baixo."""
        self.t, self.i = t, Image.new('RGBA', (L, A)); self.d = ImageDraw.Draw(self.i)
        for n, cor in enumerate(cores): self.caixa(0, n * 48 // len(cores), L, A, cor)

    def caixa(self, x, y, l, a, cor): self.d.rectangle((x, y, x + l - 1, y + a - 1), fill=cor)

    def por(self, nome, x, y, giro=0, pivo=(16, 16), espelhar=False):
        p = icone(nome)
        if espelhar: p = p.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        # A camada tem o tamanho da cena, então o giro não corta as pontas do ícone.
        camada = Image.new('RGBA', (L, A)); camada.paste(p, (round(x), round(y)))
        if giro: camada = camada.rotate(giro, Image.Resampling.NEAREST, center=(round(x) + pivo[0], round(y) + pivo[1]))
        self.i.alpha_composite(camada)

    def sombra(self, x, y, l):
        camada = Image.new('RGBA', (L, A)); ImageDraw.Draw(camada).ellipse((x - l // 2, y - 2, x + l // 2, y + 2), fill=(12, 8, 18, 120)); self.i.alpha_composite(camada)

    def luz(self, x, y, raio, cor, forca=26):
        """Luz em três degraus, como em consoles antigos."""
        for r in (raio, raio * 2 // 3, raio // 3):
            camada = Image.new('RGBA', (L, A)); ImageDraw.Draw(camada).ellipse((x - r, y - r, x + r, y + r), fill=cor + (forca,)); self.i.alpha_composite(camada)

    def estrela(self, x, y, fase=0, cor=CREME):
        f = (self.t + fase) % QUADROS
        if f > 3: return
        b = (1, 2, 2, 1)[f]
        self.caixa(x - b, y, b * 2 + 1, 1, cor); self.caixa(x, y - b, 1, b * 2 + 1, cor)

    def lascas(self, x, y, cores, quando=4):
        f = self.t - quando
        if not 0 <= f < 4: return
        r = random.Random(7)
        for n in range(9):
            a = math.pi * (1.05 + .9 * n / 8); v = r.uniform(4, 8)
            self.caixa(round(x + math.cos(a) * v * (f + 1) * .8), round(y + math.sin(a) * v * (f + 1) * .7 + f * f), 2 if f < 2 else 1, 2 if f < 2 else 1, cores[n % len(cores)])

    def fogo(self, x, y, l, a):
        for cor, e in ((VERMELHO, 1), (LARANJA, .72), (OURO, .46), (CREME, .2)):
            m = l * e / 2
            for dx in range(-int(m), int(m) + 1):
                h = max(1, round(a * e * (1 - abs(dx) / (m + 1)) * (.78 + .22 * math.sin(dx * 1.7 + self.t * math.pi / 4 * (1 + dx % 2)))))
                self.caixa(x + dx, y - h, 1, h, cor)


def caverna(t):
    c = Cena(t, ((24, 20, 37), (38, 43, 68), (48, 54, 84))); r = random.Random(3)
    for x in range(0, L, 5):
        h = r.randint(3, 13); c.caixa(x, 0, 5, h, (18, 14, 28)); c.caixa(x + 1, h, 3, 3, (18, 14, 28))
    c.caixa(0, 50, L, 14, (58, 68, 102)); c.caixa(0, 50, L, 1, (90, 105, 136))
    for x in range(3, L, 13): c.caixa(x, 54 + x % 7, 5, 1, (38, 43, 68))
    for x, y in ((8, 26), (86, 20), (92, 36), (14, 38)):
        c.caixa(x, y, 3, 5, (44, 150, 170)); c.caixa(x, y, 1, 3, (150, 240, 240)); c.estrela(x + 1, y, x)
    return c


def floresta(t):
    c = Cena(t, ((34, 60, 70), (38, 82, 78), (52, 104, 80)))
    for x, l in ((2, 7), (20, 4), (70, 5), (88, 8)): c.caixa(x, 0, l, 52, (28, 44, 48)); c.caixa(x, 0, 1, 52, (44, 66, 60))
    r = random.Random(5)
    for _ in range(30): c.caixa(r.randint(-4, L), r.randint(-4, 7), 9, 6, r.choice(((30, 70, 56), (24, 54, 50), (44, 92, 62))))
    c.caixa(0, 50, L, 14, (56, 96, 60)); c.caixa(0, 50, L, 1, (99, 160, 77))
    for x in range(2, L, 9): c.caixa(x, 48, 1, 2, (99, 160, 77))
    for n in range(4): c.caixa((15 + n * 27 - t * 2) % L, (12 + n * 13 + t * 2) % 48, 2, 1, (214, 150, 70))
    return c


def mar(t, linha=30):
    c = Cena(t, ((56, 74, 120), (110, 96, 140), (220, 140, 110))); c.caixa(70, 12, 12, 12, CREME); c.caixa(72, 10, 8, 16, CREME); c.caixa(68, 14, 16, 8, CREME)
    c.caixa(0, linha, L, A, (0, 96, 150)); c.caixa(0, linha + 14, L, A, (18, 70, 124)); c.caixa(0, linha, L, 1, (150, 220, 240))
    for n in range(9):
        c.caixa((n * 23 + t * (2 if n % 2 else -2) * 1) % (L + 8) - 8, linha + 4 + n * 4 % 30, 8, 1, (60, 160, 200))
    return c


def prado(t):
    c = Cena(t, ((92, 150, 170), (140, 186, 170), (190, 214, 150)))
    c.d.ellipse((-20, 34, 50, 80), fill=(70, 130, 84)); c.d.ellipse((40, 30, 124, 84), fill=(84, 146, 84))
    c.caixa(0, 50, L, 14, (62, 137, 72)); r = random.Random(8)
    for n in range(24):
        x, y = r.randint(0, L), r.randint(50, 62); c.caixa(x, y, 1, 2, (120, 190, 90))
        if n % 4 == 0: c.caixa(x, y - 1, 2, 2, ((240, 130, 170), CREME, OURO)[n // 4 % 3])
    return c


def oficina(t, parede=(74, 50, 58), brasa=True):
    c = Cena(t, (parede,))
    for n, y in enumerate(range(0, 50, 7)):
        c.caixa(0, y, L, 1, (54, 36, 46))
        for x in range(n % 2 * 7, L, 14): c.caixa(x, y, 1, 7, (54, 36, 46))
    c.caixa(0, 50, L, 14, (92, 62, 58)); c.caixa(0, 50, L, 1, (140, 94, 74))
    if brasa:
        for n in range(6): c.caixa(10 + n * 16 + round(math.sin(t * math.pi / 4 + n)), 48 - (t * 6 + n * 17) % 48, 1, 1, OURO if n % 2 else LARANJA)
    return c


def cozinha(t):
    c = oficina(t, (110, 84, 76), False); c.caixa(6, 10, 88, 3, MADEIRA_CLARA); c.caixa(6, 13, 88, 1, CONTORNO)
    for x, cor in ((12, VERMELHO), (22, (99, 160, 77)), (78, OURO), (88, (90, 105, 136))): c.caixa(x - 2, 3, 6, 7, CONTORNO); c.caixa(x - 1, 4, 4, 5, cor)
    c.caixa(0, 48, L, 16, MADEIRA_CLARA); c.caixa(0, 48, L, 2, (233, 162, 107)); c.caixa(0, 56, L, 1, MADEIRA)
    return c


def fantasma(c, nome, x, y, forca):
    """Item que ainda está surgindo: o mesmo desenho, mais claro e translúcido."""
    p = icone(nome).copy(); p.putalpha(p.getchannel('A').point(lambda a: a * forca // 255))
    camada = Image.new('RGBA', (L, A)); camada.paste(p, (round(x), round(y))); c.i.alpha_composite(camada)


def dobro(fundo, nome):
    """Um item coletado vira dois: a cópia sai de trás do primeiro."""
    def quadro(t):
        c = fundo(t); c.luz(50, 34, 28, OURO, 24); passo = min(t, 4)
        c.sombra(38, 56, 26); c.por(nome, 22, 24)
        fantasma(c, nome, 26 + passo * 6, 24 - (4, 9, 9, 5, 0, 0, 0, 0)[t], (90, 130, 170, 215, 255, 255, 255, 255)[t])
        if t >= 4: c.sombra(66, 56, 26); c.por(nome, 50, 24); c.estrela(76, 24, 4); c.estrela(56, 46, 3)
        return c
    return quadro


def economia(fundo, nome):
    """Três materiais: o último é gasto, some e volta inteiro."""
    def quadro(t):
        c = fundo(t); c.luz(72, 38, 24, OURO, 22)
        for x in (2, 27): c.sombra(x + 16, 57, 24); c.por(nome, x, 26)
        c.sombra(70, 57, 24); fantasma(c, nome, 54, 26 - (0, 2, 5, 8, 8, 5, 2, 0)[t], (255, 170, 100, 60, 90, 150, 220, 255)[t])
        for n in range(3):
            a = t * math.pi / 4 + n * math.pi * 2 / 3; c.caixa(round(70 + math.cos(a) * 20), round(38 + math.sin(a) * 15), 2, 2, (OURO, CREME, LARANJA)[n])
        c.estrela(86, 22, 1); return c
    return quadro


def veio(t):
    c = caverna(t); c.luz(50, 32, 28, (52, 200, 220))
    for x in (12, 66): c.sombra(x + 16, 52, 24); c.por('minerio', x, 22)
    c.sombra(50, 57, 28); c.por('minerio', 34, 26)
    for x, y, f in ((42, 32, 0), (60, 38, 3), (52, 48, 5), (24, 30, 6), (82, 34, 2)): c.estrela(x, y, f)
    return c


def golpe(t):
    c = caverna(t); c.sombra(38, 57, 32); c.por('pedra', 22, 27); c.por('picareta', 40, -1, GOLPE[t], (26, 28), True)
    c.lascas(40, 29, (CREME, OURO, (192, 203, 220))); return c


def fio(t):
    c = floresta(t); c.luz(50, 32, 26, CREME, 22); c.sombra(50, 56, 28); c.por('machado', 34, 20)
    if t < 5:
        lamina = Image.new('RGBA', (L, A)); d = ImageDraw.Draw(lamina); x = 48 + t * 5; d.line((x, 20, x - 12, 50), fill=(255, 255, 255, 170), width=2)
        mascara = Image.new('L', (L, A)); mascara.paste(icone('machado').getchannel('A'), (34, 20)); lamina.putalpha(Image.composite(lamina.getchannel('A'), Image.new('L', (L, A)), mascara)); c.i.alpha_composite(lamina)
    c.estrela(66, 26, 4); c.estrela(62, 40, 1); return c


def corte(t):
    c = floresta(t); c.sombra(36, 57, 32); c.por('madeira', 18, 27); c.por('machado', 48, 7, GOLPE[t], (26, 28), True); c.lascas(42, 33, ((233, 162, 107), CREME, MADEIRA_CLARA)); return c


def correntes(t):
    c = mar(t, 16)
    for n in range(4):
        for x in range(0, L, 2): c.caixa(x, 26 + n * 10 + round(math.sin((x + n * 9) / 8 - t * math.pi / 4) * 2), 2, 1, ((120, 210, 230), (70, 170, 210))[n % 2])
    c.por('peixe', 18, 20 + math.sin(t * math.pi / 4) * 2); c.por('truta', 54, 30 - math.sin(t * math.pi / 4) * 2)
    for n in range(3): c.caixa(46 + n * 3, 48 - (t * 3 + n * 9) % 30, 2, 2, (190, 240, 250))
    return c


def calma(t):
    c = mar(t, 40); c.caixa(0, 46, 40, 5, MADEIRA_CLARA); c.caixa(0, 46, 40, 1, (233, 162, 107)); c.caixa(6, 51, 4, 13, MADEIRA); c.caixa(30, 51, 4, 13, MADEIRA)
    c.por('pesca-vara', 22, 15, round(math.sin(t * math.pi / 4) * 2), (4, 28)); y = 43 + (1 if t < 4 else 0)
    c.caixa(48, 40, 1, y - 40, CREME) if y > 40 else None
    c.caixa(47, y, 3, 2, VERMELHO); c.caixa(47, y + 2, 3, 1, CREME); r = 3 + t
    c.caixa(48 - r - 2, y + 3, 4, 1, (150, 220, 240)); c.caixa(49 + r, y + 3, 4, 1, (150, 220, 240)); c.por('truta', 62, 38 + (0 if t < 4 else 1)); return c


def botanico(t):
    c = prado(t); c.sombra(50, 56, 28); c.por('erva', 32, 22); x, y = 58 + round(math.cos(t * math.pi / 4) * 3), 30 + round(math.sin(t * math.pi / 4) * 2)
    c.d.line((x + 8, y + 8, x + 16, y + 16), fill=CONTORNO, width=5); c.d.line((x + 8, y + 8, x + 15, y + 15), fill=MADEIRA_CLARA, width=3)
    # A lente mostra o que está embaixo dela em dobro.
    vista = c.i.crop((x - 5, y - 5, x + 5, y + 5)).resize((20, 20), Image.Resampling.NEAREST); m = Image.new('L', (20, 20)); ImageDraw.Draw(m).ellipse((0, 0, 19, 19), fill=255)
    c.i.paste(vista, (x - 10, y - 10), m); c.d.ellipse((x - 11, y - 11, x + 11, y + 11), outline=CONTORNO, width=3); c.d.ellipse((x - 10, y - 10, x + 10, y + 10), outline=OURO); c.caixa(x - 6, y - 6, 3, 1, (255, 255, 255)); c.caixa(x - 6, y - 6, 1, 3, (255, 255, 255)); return c


def colheita(t):
    c = prado(t); c.sombra(50, 60, 46); y = (4, 4, 6, 9, 13, 16, 16, 16)[t]
    c.por('erva', 26, 22); c.por('erva', 44, 24); c.por('erva', 35, y)
    for x in range(26, 75):
        for yy in range(42, 60):
            if x - 26 >= (yy - 42) // 3 and 74 - x >= (yy - 42) // 3: c.caixa(x, yy, 1, 1, (MADEIRA_CLARA, MADEIRA)[(x // 3 + yy // 3) % 2])
    c.caixa(24, 40, 52, 4, CONTORNO); c.caixa(25, 41, 50, 2, (233, 162, 107)); c.estrela(30, 20, 3); c.estrela(72, 24, 0); return c


def calor(t):
    c = oficina(t); c.luz(50, 40, 34, LARANJA, 24)
    c.caixa(26, 8, 48, 46, CONTORNO); c.caixa(28, 10, 44, 42, (139, 155, 180)); c.caixa(28, 10, 44, 2, (192, 203, 220))
    for y in range(17, 52, 7): c.caixa(28, y, 44, 1, (90, 105, 136))
    c.caixa(35, 22, 30, 30, CONTORNO); c.caixa(37, 20, 26, 2, CONTORNO); c.caixa(37, 24, 26, 28, (92, 34, 38)); c.fogo(50, 52, 24, 26); c.caixa(34, 50, 32, 3, CONTORNO)
    # Termômetro: a marca oscila pouco dentro da faixa certa.
    c.caixa(80, 14, 8, 36, CONTORNO); c.caixa(82, 16, 4, 32, (62, 39, 49)); c.caixa(82, 26, 4, 10, (99, 160, 77)); y = 31 + round(math.sin(t * math.pi / 4) * 3); c.caixa(82, y, 4, 48 - y, LARANJA); c.caixa(79, y, 10, 1, CREME)
    return c


def crisol(t):
    c = oficina(t); c.luz(56, 40, 30, LARANJA, 24); c.caixa(0, 6, 30, 3, (90, 105, 136)); c.caixa(26, 6, 3, 10, (90, 105, 136))
    c.d.polygon(((14, 12), (44, 20), (38, 38), (16, 32)), fill=CONTORNO); c.d.polygon(((16, 15), (41, 22), (36, 35), (18, 30)), fill=(139, 155, 180)); c.d.polygon(((17, 13), (43, 20), (42, 23), (17, 16)), fill=OURO)
    for n, (x, y, a) in enumerate(((43, 20, 5), (45, 22, 8), (47, 26, 24))): c.caixa(x, y, 4, a, LARANJA); c.caixa(x + 1, y, 2, a, OURO)
    for n in range(3): c.caixa(48, 26 + (t * 3 + n * 8) % 24, 2, 3, CREME)
    c.caixa(36, 48, 30, 10, CONTORNO); c.caixa(38, 50, 26, 6, (90, 105, 136)); c.caixa(40, 50, 22, 3, OURO); c.caixa(44 + t % 4, 50, 5, 1, CREME); c.lascas(49, 48, (OURO, CREME, LARANJA), 1)
    c.sombra(82, 57, 24); c.por('ouro-lingote', 66, 32); c.estrela(90, 38, 2); return c


def bigorna(c, x, y):
    c.caixa(x, y, 38, 8, CONTORNO); c.caixa(x + 1, y + 1, 36, 6, (90, 105, 136)); c.caixa(x + 1, y + 1, 36, 2, (192, 203, 220)); c.caixa(x + 11, y + 8, 16, 8, CONTORNO); c.caixa(x + 12, y + 8, 14, 7, (58, 68, 102)); c.caixa(x + 6, y + 15, 26, 6, CONTORNO); c.caixa(x + 7, y + 16, 24, 4, (90, 105, 136))


def martelo(c, x, y, giro):
    p = Image.new('RGBA', (48, 48)); d = ImageDraw.Draw(p); d.rectangle((13, 22, 40, 26), fill=CONTORNO); d.rectangle((13, 23, 39, 25), fill=MADEIRA_CLARA); d.rectangle((13, 23, 39, 23), fill=(233, 162, 107))
    d.rectangle((6, 15, 16, 34), fill=CONTORNO); d.rectangle((7, 16, 15, 33), fill=(139, 155, 180)); d.rectangle((7, 16, 9, 33), fill=(192, 203, 220)); p = p.rotate(giro, Image.Resampling.NEAREST, center=(38, 24))
    camada = Image.new('RGBA', (L, A)); camada.paste(p, (x, y)); c.i.alpha_composite(camada)


def preciso(t):
    c = oficina(t); c.luz(46, 32, 28, LARANJA, 24); c.sombra(48, 60, 36); bigorna(c, 28, 38); c.caixa(22, 34, 30, 4, CONTORNO); c.caixa(23, 35, 28, 2, LARANJA); c.caixa(32, 35, 14, 2, CREME if t in (4, 5) else OURO)
    martelo(c, 28, 1, (-20, -34, -46, -50, 0, 0, -8, -14)[t]); c.lascas(41, 34, (CREME, OURO, LARANJA)); return c


def cadencia(t):
    c = oficina(t); c.luz(50, 34, 28, LARANJA, 22); c.sombra(50, 60, 36); bigorna(c, 31, 38); c.por('elmo-barbuta', 34, 9 + (1 if t in (0, 4) else 0))
    # Dois toques por volta, um de cada lado.
    for lado, fase in ((1, 0), (-1, 4)):
        f = (t + fase) % 8
        if f < 3:
            for r in range(2): c.d.arc((50 + lado * 18 - 5 - f * 3 - r, 30 - 6 - f * 3, 50 + lado * 18 + 5 + f * 3 + r, 30 + 6 + f * 3), -50 if lado > 0 else 130, 50 if lado > 0 else 230, fill=(OURO, CREME)[r])
    for n in range(4): c.caixa(38 + n * 7, 58, 4, 2, CREME if n == t // 2 else (90, 60, 50))
    return c


def tempero(t):
    c = cozinha(t); c.luz(50, 40, 26, LARANJA, 20); c.por('caldeirao-fogo', 34, 26); c.por('pocao-verde', 54, 2, 60, (16, 16))
    for n in range(3): c.caixa(52 + n % 2, 18 + (t * 2 + n * 5) % 12, 2, 2, (120, 220, 90))
    for n in range(3): c.caixa(40 + n * 5 + round(math.sin(t * math.pi / 4 + n)), 26 - (t * 2 + n * 6) % 16, 2, 2, (220, 210, 205))
    c.por('almofariz', 4, 27); return c


def agil(t):
    c = cozinha(t); c.caixa(16, 40, 60, 14, CONTORNO); c.caixa(17, 41, 58, 11, (233, 162, 107)); c.caixa(17, 50, 58, 2, MADEIRA_CLARA); c.por('cozido-peixe', 24, 18)
    y = (0, -5, 0, -5, 0, -5, 0, -5)[t]; c.por('adaga', 52, 14 + y, -8)
    for n in range(3):
        if t % 2 == 0: c.caixa(46 - n * 5, 38 + n % 2, 2, 1, CREME); c.caixa(82 - n * 2, 18 + n * 6, 6, 1, CREME)
    return c


def estrada(t, ceu=((44, 40, 76), (92, 68, 104), (196, 112, 96))):
    c = Cena(t, ceu); c.d.polygon(((0, 50), (22, 26), (40, 44), (62, 22), (84, 42), (L, 32), (L, 60), (0, 60)), fill=(54, 46, 74))
    c.caixa(0, 48, L, 16, (70, 88, 66)); c.caixa(0, 48, L, 1, (110, 130, 84)); c.d.polygon(((38, 48), (60, 48), (78, A), (18, A)), fill=(140, 110, 84))
    for n in range(5): c.caixa((n * 23 - t * 2) % L, 51 + n * 5 % 12, 4, 1, (104, 82, 68) if n % 2 else (92, 114, 76))
    return c


def golpe_firme(t):
    c = estrada(t); c.luz(52, 34, 28, CREME, 20); c.sombra(30, 57, 26); c.por('escudo-madeira', 14, 24)
    c.por('espada-longa', 42, 6, GOLPE[t], (26, 28), True)
    if t in (4, 5):
        for r in range(3): c.d.arc((36 + r, 2 + r, 100 - r, 66 - r), 190, 270, fill=(CREME, OURO, LARANJA)[r])
    c.lascas(40, 34, (CREME, OURO, LARANJA)); return c


def pele(t):
    c = floresta(t); c.luz(50, 34, 28, (120, 220, 110), 24); c.caixa(33, 6, 34, 50, CONTORNO); c.caixa(35, 6, 30, 48, MADEIRA)
    for x in (39, 46, 54, 60): c.caixa(x, 6, 1, 48, MADEIRA_CLARA if x % 2 else CONTORNO)
    pulso = (0, 1, 2, 1, 0, 1, 2, 1)[t]; c.por('armadura-ferro', 34, 18 - pulso // 2)
    for n in range(3): c.caixa(38 + n * 11, 50 - (t * 4 + n * 11) % 40, 2, 3, (150, 230, 120))
    return c


def licao(t):
    c = estrada(t); c.luz(50, 34, 28, OURO, 24); c.sombra(50, 58, 28); c.por('livro-abrir', 34, 24 - (1 if t < 4 else 0))
    for n in range(4): c.caixa(38 + n * 8, 28 - (t * 3 + n * 7) % 24, 3, 3, (OURO, CREME)[n % 2])
    c.estrela(28, 22, 2); c.estrela(74, 18, 6); return c


def pe_firme(t):
    c = estrada(t); recuo = (0, 0, 0, 0, 3, 2, 1, 0)[t]; c.luz(40, 36, 26, (120, 170, 230), 22)
    c.sombra(40 - recuo, 58, 30); c.por('escudo-quadriculado', 24 - recuo, 24)
    x = (70, 62, 54, 48, 44, 54, 66, 78)[t]; c.por('clava', x, 12 if t < 5 else 8, 20 if t < 5 else -20, (16, 16), True)
    if t in (4, 5): c.lascas(54, 36, (CREME, (150, 200, 240), OURO), 4)
    return c


def olho(t):
    c = estrada(t, ((56, 74, 120), (120, 130, 170), (220, 170, 130))); c.por('arco', 2, 18)
    x, y = 74, 30
    for r, cor in ((17, CONTORNO), (16, CREME), (11, VERMELHO), (6, OURO)): c.d.ellipse((x - r, y - r, x + r, y + r), fill=cor)
    ponta = (30, 38, 50, 64, 74, 74, 74, 74)[t]; c.caixa(ponta - 20, 30, 20, 2, CONTORNO); c.caixa(ponta - 20, 30, 18, 1, MADEIRA_CLARA); c.caixa(ponta - 3, 29, 4, 4, (192, 203, 220)); c.caixa(ponta - 22, 28, 4, 6, VERMELHO)
    c.lascas(74, 28, (CREME, OURO, VERMELHO)); return c


def faro(t):
    c = floresta(t); c.luz(60, 40, 26, OURO, 24)
    for n in range(4):
        aceso = t // 2 >= n; cor = OURO if aceso else (40, 70, 52); px, py = 8 + n * 11, 56 - n % 2 * 5
        c.caixa(px, py, 5, 4, cor); c.caixa(px - 1, py - 3, 2, 2, cor); c.caixa(px + 2, py - 4, 2, 2, cor); c.caixa(px + 5, py - 3, 2, 2, cor)
    c.sombra(72, 57, 40); c.por('cristal-bruto', 48, 25); c.por('coroa-moeda', 68, 26)
    c.estrela(82, 24, 2); c.estrela(60, 26, 5); return c


CARTAS = {
    'mineracao.veio-persistente': veio, 'mineracao.golpe-preciso': golpe, 'mineracao.ritmo-e-maestria': dobro(caverna, 'cristal-bruto'),
    'lenhador.fio-afiado': fio, 'lenhador.corte-cadenciado': corte, 'lenhador.ritmo-e-maestria': dobro(floresta, 'madeira'),
    'pesca.leitura-das-correntes': correntes, 'pesca.mao-calma': calma, 'pesca.ritmo-e-maestria': dobro(mar, 'peixe'),
    'herbologia.olho-botanico': botanico, 'herbologia.colheita-cuidadosa': colheita, 'herbologia.ritmo-e-maestria': dobro(prado, 'erva'),
    'metalurgia.calor-controlado': calor, 'metalurgia.fluxo-do-crisol': crisol, 'metalurgia.ritmo-e-maestria': economia(oficina, 'ouro-lingote'),
    'forja.martelo-preciso': preciso, 'forja.cadencia-da-bigorna': cadencia, 'forja.ritmo-e-maestria': economia(oficina, 'viga-madeira'),
    'culinaria.tempero-equilibrado': tempero, 'culinaria.preparo-agil': agil, 'culinaria.ritmo-e-maestria': economia(cozinha, 'truta'),
    'combate.golpe-firme': golpe_firme, 'combate.pele-de-carvalho': pele, 'combate.licao-da-estrada': licao,
    'combate.pe-firme': pe_firme, 'combate.olho-do-falcao': olho, 'combate.faro-de-cacador': faro,
}
# Quadro mostrado quando o jogador prefere menos movimento.
PARADO = {golpe: 4, corte: 4, preciso: 4, golpe_firme: 4, pe_firme: 4, olho: 4}


def principal():
    SAIDA.mkdir(parents=True, exist_ok=True)
    for nome, desenhar in CARTAS.items():
        quadros = [desenhar(t).i.convert('RGB') for t in range(QUADROS)]
        tira = Image.new('RGB', (L, A * QUADROS))
        for n, q in enumerate(quadros): tira.paste(q, (0, n * A))
        paleta = tira.quantize(255, dither=Image.Dither.NONE)
        prontos = [q.quantize(palette=paleta, dither=Image.Dither.NONE).resize((L * ESCALA, A * ESCALA), Image.Resampling.NEAREST) for q in quadros]
        prontos[0].save(SAIDA / f'{nome}.gif', save_all=True, append_images=prontos[1:], duration=ATRASO, loop=0, optimize=True, disposal=1)
        prontos[PARADO.get(desenhar, 2)].save(SAIDA / f'{nome}.png', optimize=True)


if __name__ == '__main__': principal()
