"""Monta as cenas animadas, o retrato do Brann e os ícones da Cidade em pixel art.

Uso: python3 ferramentas/arte/montarCenasEmPixel.py <pasta-com-os-pacotes>
A pasta deve conter "Tiny Town", "Tiny Farm" e "Tiny Dungeon", de Kenney (CC0), cada uma com "Tiles".
Requer Pillow e NumPy. A mesma entrada sempre produz as mesmas imagens.

Cada cena é desenhada em 320 x 180 e ampliada seis vezes, sem suavização: 1920 x 1080 com pixels inteiros.
Saídas: <cena>.gif, <cena>.png (movimento reduzido) e a folha de sprites em documentacao/arte/sprites.
"""
import math
import random
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parents[2]
OFICIOS = RAIZ / 'aplicativos/jogo/publico/arte/atividades'
GIFS_DOS_OFICIOS = RAIZ / 'documentacao/arte/oficios-originais'
CENAS = RAIZ / 'aplicativos/jogo/publico/arte/cenas-em-pixel'
ICONES = RAIZ / 'aplicativos/jogo/publico/arte/icones/paralaxe'
FOLHAS = RAIZ / 'documentacao/arte/sprites'
ORIGEM = Path(sys.argv[1]) if len(sys.argv) > 1 else sys.exit(__doc__)
LARGURA, ALTURA, QUADROS, ATRASO = 320, 180, 12, 120

CONTORNO = (63, 38, 49)
MADEIRA, MADEIRA_CLARA, MADEIRA_ESCURA = (188, 109, 74), (233, 162, 107), (122, 62, 52)
PEDRA, PEDRA_CLARA, PEDRA_ESCURA, NOITE = (139, 155, 180), (192, 203, 220), (90, 105, 136), (38, 43, 68)
OURO, CREME, VERMELHO = (254, 174, 52), (255, 236, 200), (196, 72, 53)
CIANO, CIANO_CLARO = (52, 200, 190), (170, 250, 235)


@lru_cache(maxsize=None)
def peca(pacote, n):
    return Image.open(sorted((ORIGEM / f'Tiny {pacote}' / 'Tiles').glob('*.png'))[n]).convert('RGBA')


def vila(n): return peca('Town', n)
def campo(n): return peca('Farm', n)
def ruina(n): return peca('Dungeon', n)


class Tela:
    """Quadro em construção: peças por posição em pixels e luzes aplicadas ao final."""
    def __init__(self, largura=LARGURA, altura=ALTURA, fundo=NOITE):
        self.imagem = Image.new('RGBA', (largura, altura), fundo + (255,))
        self.lapis = ImageDraw.Draw(self.imagem)

    def por(self, p, x, y, espelhar=False):
        if espelhar: p = p.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        x, y = round(x), round(y)
        camada = Image.new('RGBA', self.imagem.size); camada.paste(p, (x, y)); self.imagem.alpha_composite(camada)

    def caixa(self, x, y, l, a, cor, contorno=None):
        self.lapis.rectangle((x, y, x + l - 1, y + a - 1), fill=cor, outline=contorno)

    def ponto(self, x, y, cor, l=1, a=1):
        if 0 <= x < self.imagem.width and 0 <= y < self.imagem.height: self.caixa(int(x), int(y), l, a, cor)

    def iluminar(self, ambiente, luzes, degraus=5):
        """Luz em degraus, como em consoles antigos. Cada luz: (x, y, raio, cor)."""
        base = np.asarray(self.imagem.convert('RGB')).astype(float)
        yy, xx = np.mgrid[0:self.imagem.height, 0:self.imagem.width]
        total = np.tile(np.array(ambiente, float), base.shape[:2] + (1,))
        for x, y, raio, cor in luzes:
            forca = np.clip(1 - np.hypot(xx - x, (yy - y) * 1.15) / raio, 0, 1)
            total += (np.ceil(forca * degraus) / degraus)[..., None] * np.array(cor, float)
        return Image.fromarray(np.clip(base * np.minimum(total, 1.25), 0, 255).astype('uint8'))


def pulo(t, fase=0, altura=1): return -altura if (t + fase) % 6 < 3 else 0
def brilho(t, fase=0): return (0, 0, 0, 3, 3, 3)[(t + fase) % 6]


def fogo(tela, x, y, t, largura=14, altura=16):
    """Chama em três cores; (x, y) é o centro da base."""
    for cor, escala in ((VERMELHO, 1), ((247, 118, 34), .72), (OURO, .46), (CREME, .2)):
        meia = largura * escala / 2
        for dx in range(-int(meia), int(meia) + 1):
            queda = 1 - abs(dx) / (meia + 1)
            h = altura * escala * queda * (.78 + .22 * math.sin(dx * 1.7 + t * math.pi / 3 * (1 + dx % 2)))
            tela.caixa(x + dx, y - round(h), 1, max(1, round(h)), cor)


def tocha(tela, x, y, t):
    tela.caixa(x - 1, y, 3, 8, MADEIRA, None); tela.caixa(x - 2, y - 1, 5, 2, CONTORNO); fogo(tela, x, y - 1, t + x, 7, 9)


def parede(tela, n_lista, ate, fabrica, semente=1):
    r = random.Random(semente)
    for y in range(-8, ate, 16):
        for x in range(0, tela.imagem.width, 16): tela.por(fabrica(r.choice(n_lista)), x, y)
    tela.caixa(0, ate, tela.imagem.width, 2, CONTORNO)


def assoalho(tela, y0, cores, passo=8):
    for i, y in enumerate(range(y0, tela.imagem.height, passo)):
        tela.caixa(0, y, tela.imagem.width, passo, cores[0]); tela.caixa(0, y + passo - 1, tela.imagem.width, 1, cores[1])
        for x in range((i * 23) % 40, tela.imagem.width, 40): tela.caixa(x, y, 1, passo, cores[1])


def lajes(tela, y0, cores, lado=16):
    r = random.Random(4)
    for i, y in enumerate(range(y0, tela.imagem.height, lado)):
        for x in range(-(i % 2) * 8, tela.imagem.width, lado):
            tela.caixa(x, y, lado, lado, r.choice(cores[:2]), cores[2])


def sombra(tela, x, y, l=12):
    camada = Image.new('RGBA', tela.imagem.size); ImageDraw.Draw(camada).ellipse((x - l / 2, y - 2, x + l / 2, y + 1), fill=(20, 12, 24, 110))
    tela.imagem.alpha_composite(camada)


def figura(tela, p, x, y, t, fase=0, espelhar=False):
    sombra(tela, x + 8, y + 16); tela.por(p, x, y + pulo(t, fase), espelhar)


def caneca(tela, x, y):
    tela.caixa(x, y, 5, 6, CONTORNO); tela.caixa(x + 1, y + 1, 3, 4, MADEIRA_CLARA); tela.caixa(x, y - 1, 5, 2, CREME); tela.ponto(x + 5, y + 2, CONTORNO, 1, 3)


def mesa(tela, x, y, l):
    tela.caixa(x + 2, y + 9, 3, 7, MADEIRA_ESCURA, CONTORNO); tela.caixa(x + l - 5, y + 9, 3, 7, MADEIRA_ESCURA, CONTORNO)
    tela.caixa(x, y, l, 10, MADEIRA, CONTORNO); tela.caixa(x + 1, y + 1, l - 2, 3, MADEIRA_CLARA)


def fumaca(tela, x, y, t, cor=(200, 190, 190)):
    for i in range(3):
        f = (t / QUADROS + i / 3) % 1
        tela.ponto(x + round(math.sin(f * 6 + i) * 2), y - round(f * 14), cor, 2 if f < .6 else 1, 2 if f < .6 else 1)


def taverna(t):
    c = Tela(); parede(c, [73, 73, 73, 73], 74, vila)
    for y in (8, 40): c.caixa(0, y, LARGURA, 5, MADEIRA_ESCURA, CONTORNO)
    for x in (4, 100, 214, 310): c.caixa(x, 0, 6, 76, MADEIRA_ESCURA, CONTORNO)
    assoalho(c, 76, ((150, 86, 62), (108, 58, 50)))
    # Lareira
    c.caixa(30, 14, 52, 62, PEDRA_ESCURA, CONTORNO); c.caixa(24, 12, 64, 8, PEDRA, CONTORNO)
    for i in range(12): c.caixa(32 + (i % 4) * 12 + (i // 4 % 2) * 4, 22 + i // 4 * 6, 8, 3, PEDRA)
    c.caixa(38, 40, 36, 37, (38, 22, 30), CONTORNO); fogo(c, 56, 74, t, 26, 27); c.caixa(42, 72, 28, 4, MADEIRA_ESCURA, CONTORNO)
    # Prateleiras, janelas e estandarte
    for x in (116, 184): c.por(vila(84), x, 18)
    c.caixa(136, 26, 44, 4, MADEIRA_CLARA, CONTORNO); c.caixa(136, 46, 44, 4, MADEIRA_CLARA, CONTORNO)
    for i, n in enumerate((113, 115, 114, 116)): c.por(ruina(n), 134 + i * 11, 12)
    for i in range(6): caneca(c, 139 + i * 7, 40)
    # Balcão com Brann polindo a caneca
    c.por(ruina(82), 116, 56); c.por(ruina(82), 186, 56)
    c.por(ruina(86), 150, 56 + pulo(t))
    caneca(c, 164 + (0, 1, 2, 1)[t // 3], 68 + pulo(t))
    mesa(c, 112, 78, 92); c.caixa(112, 88, 92, 14, MADEIRA_ESCURA, CONTORNO)
    for x in range(120, 200, 12): c.caixa(x, 89, 1, 12, CONTORNO)
    caneca(c, 126, 75); caneca(c, 188, 75); fumaca(c, 189, 73, t)
    # Clientes
    c.por(ruina(82), 226, 58); c.por(ruina(82), 243, 58); c.por(ruina(82), 235, 48)
    figura(c, ruina(88), 262, 74, t, 2); figura(c, ruina(99), 294, 78, t, 4, True); mesa(c, 266, 92, 42); caneca(c, 274, 88); caneca(c, 294, 88)
    figura(c, ruina(87), 62, 104, t, 1); figura(c, ruina(96), 108, 106, t, 5, True); mesa(c, 72, 116, 42); caneca(c, 80, 112); caneca(c, 100, 112); fumaca(c, 102, 110, t + 4)
    figura(c, ruina(112), 176, 110, t, 3); figura(c, ruina(100), 222, 112, t, 0, True); mesa(c, 188, 124, 40); caneca(c, 196, 120)
    c.por(ruina(73), 20, 120); c.por(ruina(73), 262, 126)
    b = brilho(t)
    return c.iluminar((.5, .44, .5), [(56, 62, 124 + b * 2, (.62, .42, .22)), (158, 60, 78, (.4, .32, .2)), (278, 60, 80 + brilho(t, 3), (.55, .34, .16))])


def mercado(t):
    c = Tela(fundo=(58, 68, 102))
    c.caixa(0, 0, LARGURA, 30, (96, 82, 120)); c.caixa(0, 22, LARGURA, 20, (170, 104, 108))
    for x, n in ((-6, 0), (64, 1), (150, 0), (232, 1)):  # casario ao fundo
        telhado = (48, 49, 50) if n else (52, 53, 54); baixo = (60, 61, 62) if n else (64, 65, 66)
        for i in range(4):
            c.por(vila(telhado[(0, 1, 1, 2)[i]]), x + i * 16, 6); c.por(vila(baixo[(0, 1, 1, 2)[i]]), x + i * 16, 22); c.por(vila((72, 84, 73, 75)[i] if not n else (76, 88, 77, 79)[i]), x + i * 16, 38)
    for y in range(54, ALTURA, 16):
        for x in range(0, LARGURA, 16): c.por(vila(25), x, y)
    r = random.Random(8)
    for _ in range(46):
        x, y = r.randrange(LARGURA), r.randrange(60, ALTURA); c.caixa(x, y, 5, 3, (201, 143, 102)); c.caixa(x, y, 5, 1, (244, 190, 140))
    # Barracas e mercadores
    for x, l, cor, quem, itens, fase in ((18, 64, VERMELHO, 99, (44, 56, 8, 20), 0), (122, 72, (58, 116, 168), 85, None, 2), (234, 64, (74, 140, 84), 111, None, 4)):
        c.caixa(x + 3, 66, l - 6, 24, (52, 34, 44)); c.por(ruina(quem), x + l // 2 - 8, 69 + pulo(t, fase)); barraca_frente(c, x, l, cor, t, fase)
        if itens:
            for i, n in enumerate(itens): c.por(campo(n), x + 1 + i * 15, 78)
    for i, n in enumerate((104, 107, 118, 102)): c.por(ruina(n), 124 + i * 17, 78)
    for i, n in enumerate((113, 114, 115, 116)): c.por(ruina(n), 236 + i * 15, 78)
    # Caixotes, compradores e galinha
    for x, n in ((2, 47), (2, 59), (86, 11), (102, 35), (200, 23), (216, 71)): c.por(campo(n), x, 92 if n != 59 else 108)
    c.por(ruina(82), 302, 94); c.por(ruina(82), 296, 106)
    figura(c, ruina(84), 60, 110, t, 1); figura(c, ruina(98), 150, 112, t, 3); figura(c, ruina(100), 256, 110, t, 5, True)
    anda = abs(((t + 3) % QUADROS) - 6)
    c.por(campo(122), 200 + anda * 3, 122 - (t % 2), (t + 3) % QUADROS >= 6); c.por(campo(122), 104 - anda * 2, 130 - ((t + 1) % 2), (t + 3) % QUADROS < 6)
    # Cordão de lanternas balançando
    luzes = []
    for i in range(9):
        x = 18 + i * 36; y = 50 + (3 if i % 2 else 0) + (t + i * 2) // 6 % 2
        c.lapis.line((x - 36, 47, x, y - 3), fill=CONTORNO); c.caixa(x - 2, y - 3, 5, 6, OURO, CONTORNO); c.ponto(x, y - 1, CREME, 1, 2)
        luzes.append((x, y + 14, 44 + brilho(t, i * 2), (.34, .22, .08)))
    return c.iluminar((.7, .62, .72), luzes)


def barraca_frente(c, x, l, cor, t, fase):
    y = 60
    for px in (x + 1, x + l - 4): c.caixa(px, y, 3, 34, MADEIRA, CONTORNO)
    for i in range(0, l, 8):
        tom = cor if i // 8 % 2 == 0 else CREME
        c.caixa(x + i, y - 6, 8, 13, tom); c.caixa(x + i + 1, y + 7, 6, 1 + ((t // 3 + i // 8 + fase) % 2), tom)
    c.lapis.rectangle((x - 1, y - 7, x + l, y + 6), outline=CONTORNO); c.caixa(x, y - 6, l, 2, tuple(min(255, v + 34) for v in cor))
    c.caixa(x - 1, 90, l + 2, 16, MADEIRA, CONTORNO); c.caixa(x, 91, l, 3, MADEIRA_CLARA)
    for px in range(x + 10, x + l, 12): c.caixa(px, 95, 1, 10, MADEIRA_ESCURA)


def ferreiro(t):
    c = Tela(); parede(c, [126], 76, vila, 3); lajes(c, 78, ((104, 96, 112), (96, 88, 106), (70, 62, 82)))
    # Fornalha com coifa e fole
    c.caixa(34, 0, 44, 34, PEDRA_ESCURA, CONTORNO); c.caixa(22, 30, 68, 50, PEDRA, CONTORNO); c.caixa(18, 28, 76, 7, PEDRA_CLARA, CONTORNO)
    for i in range(10): c.caixa(25 + (i % 2) * 52, 38 + i // 2 * 8, 10, 5, PEDRA_ESCURA)
    c.caixa(38, 42, 36, 38, (46, 20, 26), CONTORNO); fogo(c, 56, 78, t, 32, 30)
    for i in range(7): c.caixa(41 + i * 4, 75 + i % 2, 4, 4, OURO if (i + t // 2) % 3 == 0 else VERMELHO, CONTORNO)
    ar = (0, 1, 2, 3, 2, 1)[t % 6]; c.caixa(94, 66 + ar, 18, 12 - ar, MADEIRA, CONTORNO); c.caixa(94, 64 + ar, 20, 3, MADEIRA_CLARA, CONTORNO); c.caixa(90, 72, 5, 3, PEDRA_ESCURA, CONTORNO)
    for x in (108, 138): c.por(vila(125), x, 26)
    # Painel de armas e balcão
    c.caixa(196, 14, 100, 34, MADEIRA_ESCURA, CONTORNO); c.caixa(198, 16, 96, 2, MADEIRA)
    for i, n in enumerate((104, 106, 118, 107, 119, 102)): c.por(ruina(n), 200 + i * 15, 23)
    c.por(ruina(29), 172, 24); c.por(ruina(29), 300, 24)
    mesa(c, 214, 70, 74)
    for i, n in enumerate((101, 103, 117, 102)): c.por(ruina(n), 214 + i * 18, 62)
    # Ferreiro: braço sobe por oito quadros e bate no nono
    fase = t % 6; golpe = fase in (4, 5)
    sombra(c, 142, 103, 16); c.por(ruina(88), 134, 86 + (1 if golpe else 0))
    martelo = ruina(117).resize((16, 16))
    if golpe: c.por(martelo.rotate(-90), 150, 87)
    else: c.por(martelo, 147, 78 - min(fase, 3) * 2)
    c.por(ruina(74), 158, 95); c.caixa(162, 92, 9, 3, OURO if golpe else (247, 118, 34), CONTORNO)
    if golpe:
        r = random.Random(t)
        for i in range(16):
            a = r.uniform(math.pi, 2 * math.pi); d = r.uniform(5, 12) * (1 + (fase - 4) * .9)
            c.ponto(166 + math.cos(a) * d, 92 + math.sin(a) * d * .8, r.choice((OURO, CREME, (247, 118, 34))), r.choice((1, 2)), 1)
    for n, x, y in ((110, 104, 104), (111, 120, 104)): c.por(campo(n), x, y)
    fumaca(c, 112, 104, t); c.por(campo(77), 84, 96); c.por(campo(77), 76, 104); c.por(ruina(82), 292, 92); c.por(ruina(82), 280, 98)
    figura(c, ruina(97), 226, 100, t, 2, True); figura(c, ruina(112), 252, 104, t, 4, True); c.por(campo(85), 16, 100)
    b = brilho(t)
    return c.iluminar((.42, .38, .5), [(56, 66, 118 + b * 2, (.95, .48, .18)), (166, 92, 62 if golpe else 40, (.9, .55, .2) if golpe else (.4, .24, .1)), (246, 50, 84, (.38, .32, .28))])


def cristal(c, x, y, meia, cores):
    """Losango facetado; (x, y) é o centro."""
    altura = round(meia * 1.7)
    for dy in range(-altura, altura + 1):
        l = round(meia * (1 - abs(dy) / (altura + 1)))
        c.caixa(x - l - 1, y + dy, l * 2 + 3, 1, CONTORNO)
    for dy in range(-altura + 1, altura):
        l = round(meia * (1 - abs(dy) / (altura + 1)))
        c.caixa(x - l, y + dy, l + 1, 1, cores[0]); c.caixa(x + 1, y + dy, l, 1, cores[1])
        if l > 2: c.ponto(x - l // 2, y + dy, cores[2])


def relicario(t):
    c = Tela(); parede(c, [40, 40, 14], 72, ruina, 5); lajes(c, 74, ((92, 100, 134), (84, 92, 126), (56, 60, 92)))
    # Nicho central, colunas e estátuas de água rúnica
    c.caixa(128, 4, 64, 70, NOITE, CONTORNO); c.lapis.ellipse((128, -14, 191, 40), fill=NOITE, outline=CONTORNO)
    for x in (112, 192): c.caixa(x, 0, 16, 78, PEDRA, CONTORNO); c.caixa(x + 3, 2, 3, 74, PEDRA_CLARA); c.caixa(x - 3, 72, 22, 8, PEDRA_CLARA, CONTORNO); c.caixa(x - 3, 0, 22, 6, PEDRA_CLARA, CONTORNO)
    for x in (56, 248):
        c.por(ruina(8), x, 40); c.por(ruina(32), x, 56)
        for i in range(3): c.ponto(x + 6 + i, 52 + (t * 2 + i * 5) % 14, CIANO_CLARO, 1, 2)
    for x in (24, 88, 216, 280): c.por(ruina(29), x, 22)
    # Altar em degraus e relíquia flutuando
    c.caixa(118, 100, 84, 8, PEDRA_ESCURA, CONTORNO); c.caixa(126, 92, 68, 9, PEDRA, CONTORNO); c.caixa(134, 82, 52, 11, PEDRA_CLARA, CONTORNO)
    for i in range(5): c.caixa(139 + i * 9, 86, 5, 3, CIANO_CLARO if (t // 2 + i) % 5 == 0 else CIANO)
    y = 54 + round(math.sin(t / QUADROS * 2 * math.pi) * 3); cristal(c, 160, y, 9, (CIANO, (38, 132, 150), CIANO_CLARO))
    for i in range(8):
        a = (t / QUADROS + i / 8) * 2 * math.pi; c.ponto(160 + math.cos(a) * 24, y + math.sin(a) * 9, CIANO_CLARO if i % 2 else CIANO, 2, 2)
    # Círculo rúnico, velas, relíquias e guardiã
    for i in range(28):
        a = i / 28 * 2 * math.pi; c.ponto(160 + math.cos(a) * 66, 116 + math.sin(a) * 18, CIANO_CLARO if (i + t) % 14 < 3 else (46, 130, 150), 3, 1)
    for x, yv in ((108, 92), (210, 92), (92, 108), (226, 108)):
        c.caixa(x, yv, 3, 7, CREME, CONTORNO); fogo(c, x + 1, yv, t + x, 3, 5)
    figura(c, ruina(84), 152, 112, t, 0); c.por(ruina(89), 40, 84); c.por(ruina(90), 262, 84); c.por(ruina(130), 22, 86); c.por(ruina(129), 286, 86); c.por(ruina(102), 60, 98); c.por(ruina(65), 244, 100)
    f = Image.new('RGBA', (16, 16)); f.alpha_composite(ruina(121)); f.putalpha(f.getchannel('A').point(lambda v: v * 5 // 10)); vai = abs(t - 6)
    c.por(f, 80 + vai, 74 - vai // 2)
    b = brilho(t)
    return c.iluminar((.44, .44, .6), [(160, y, 104 + round(math.sin(t / QUADROS * 2 * math.pi) * 5), (.2, .6, .58)), (109, 94, 38 + b, (.45, .28, .1)), (211, 94, 38 + brilho(t, 2), (.45, .28, .1)), *((vx, vy, 9, (1.2, .7, .2)) for vx, vy in ((109, 90), (211, 90), (93, 106), (227, 106))), (64, 62, 46, (.1, .38, .34)), (256, 62, 46, (.1, .38, .34))])


def dun_liath(t):
    c = Tela(); parede(c, [40, 40, 40, 14], 72, ruina, 9); lajes(c, 74, ((98, 92, 112), (88, 82, 104), (62, 56, 80)))
    # Grande portal entreaberto
    c.caixa(116, 2, 88, 74, PEDRA_ESCURA, CONTORNO); c.caixa(122, 8, 76, 68, PEDRA, CONTORNO); c.caixa(130, 14, 60, 62, (18, 16, 32), CONTORNO)
    for lado in (0, 1):
        x = 130 if not lado else 176; c.caixa(x, 14, 14, 62, MADEIRA_ESCURA, CONTORNO)
        for y in (24, 44, 64): c.caixa(x, y, 14, 3, PEDRA_ESCURA, CONTORNO)
    aberto = t not in (8, 9)
    if aberto:
        for x in (154, 163): c.ponto(x, 40 + pulo(t), (232, 70, 60), 3, 2)
    for i in range(5): c.caixa(134 + i * 4, 72 + i * 4, 52 - i * 8 + i * 8, 4, ((92, 86, 106), (80, 74, 96))[i % 2])
    # Paredes: caveiras, grades, estandartes e tochas
    for x, n in ((24, 19), (72, 29), (232, 29), (280, 19), (48, 28), (256, 28)): c.por(ruina(n), x, 24)
    for x in (104, 215): tocha(c, x, 36, t)
    for x in (16, 303): tocha(c, x, 34, t)
    # Ossos, lápides e tesouros
    for x, y, n in ((30, 82, 65), (52, 90, 64), (272, 80, 65), (250, 92, 66), (232, 84, 89)): c.por(ruina(n), x, y)
    # Expedição e criaturas
    figura(c, ruina(96), 134, 106, t, 0); figura(c, ruina(112), 114, 114, t, 2); figura(c, ruina(84), 160, 114, t, 4); c.por(ruina(104), 146, 102 + pulo(t))
    for i, (bx, by) in enumerate(((84, 56), (222, 48), (196, 30))):
        a = (t / QUADROS + i / 3) * 2 * math.pi; m = ruina(120); m = m if (t + i) % 2 else m.resize((16, 12), Image.Resampling.NEAREST)
        c.por(m, bx + math.cos(a) * 12, by + math.sin(a) * 6)
    c.por(ruina(122), 66 + abs(t - 6), 106 + t % 2); c.por(ruina(108), 246, 112 + pulo(t, 1))
    for i in range(5):
        x = (i * 67 + t * 67 / QUADROS) % (LARGURA + 40) - 30; c.imagem.alpha_composite(nevoa(), (max(0, int(x)), 122 + i % 3 * 8))
    return c.iluminar((.42, .4, .56), [(104, 42, 72 + brilho(t), (.85, .48, .18)), (215, 42, 72 + brilho(t, 3), (.85, .48, .18)), (16, 40, 52 + brilho(t, 1), (.7, .4, .15)), (303, 40, 52 + brilho(t, 4), (.7, .4, .15)), (150, 116, 66, (.32, .3, .3))])


@lru_cache(maxsize=1)
def nevoa():
    n = Image.new('RGBA', (52, 6)); d = ImageDraw.Draw(n)
    d.rectangle((8, 0, 40, 5), fill=(150, 160, 190, 46)); d.rectangle((0, 2, 51, 4), fill=(150, 160, 190, 46)); return n


def brann(t):
    """Retrato 4:5 do taverneiro, em 48 x 60: calvo, barba ruiva e avental, como a figura atrás do balcão."""
    c = Tela(48, 60, (104, 58, 50)); d = c.lapis
    PELE, PELE_CLARA, PELE_ESCURA = (222, 150, 106), (244, 184, 136), (176, 104, 80)
    BARBA, BARBA_CLARA, BARBA_ESCURA = (164, 74, 44), (208, 108, 56), (112, 46, 40)
    CAMISA, CAMISA_ESCURA, AVENTAL, AVENTAL_CLARO = (206, 196, 178), (156, 142, 136), (122, 70, 52), (152, 92, 64)
    for x in range(0, 48, 12): c.caixa(x, 0, 1, 60, (78, 42, 44)); c.caixa(x + 5, (x * 5) % 30, 3, 1, (86, 46, 46))
    c.caixa(0, 12, 48, 3, MADEIRA, CONTORNO); c.caixa(0, 12, 48, 1, MADEIRA_CLARA)
    for x, cor in ((3, (150, 52, 48)), (10, (62, 122, 76)), (36, (58, 104, 148)), (42, (190, 130, 48))): c.caixa(x, 4, 5, 8, cor, CONTORNO); c.caixa(x + 1, 2, 3, 3, MADEIRA_ESCURA, CONTORNO); c.caixa(x + 1, 6, 1, 4, CREME)
    s = 0 if (t % 12) < 6 else 1  # respiração
    # Ombros, camisa e avental
    d.polygon([(4, 60), (6, 47 + s), (13, 42 + s), (34, 42 + s), (41, 47 + s), (43, 60)], fill=CAMISA, outline=CONTORNO)
    d.polygon([(5, 59), (7, 48 + s), (11, 45 + s), (11, 59)], fill=CAMISA_ESCURA); d.polygon([(38, 47 + s), (41, 49 + s), (42, 59), (37, 59)], fill=CAMISA_ESCURA)
    c.caixa(14, 47 + s, 19, 14, AVENTAL, CONTORNO); c.caixa(15, 48 + s, 17, 1, AVENTAL_CLARO); c.caixa(14, 42 + s, 3, 6, AVENTAL, CONTORNO); c.caixa(30, 42 + s, 3, 6, AVENTAL, CONTORNO)
    # Cabeça, orelhas e luz na testa
    for x in (10, 34): c.caixa(x, 26 + s, 4, 7, PELE, CONTORNO); c.caixa(x + 1, 28 + s, 2, 3, PELE_ESCURA)
    d.rounded_rectangle((12, 12 + s, 35, 41 + s), 8, fill=PELE, outline=CONTORNO); d.rounded_rectangle((14, 14 + s, 27, 21 + s), 4, fill=PELE_CLARA); c.caixa(17, 15 + s, 5, 2, (255, 214, 172)); c.caixa(32, 20 + s, 3, 14, PELE_ESCURA)
    # Barba cheia, bigode e boca
    d.polygon([(13, 29 + s), (16, 33 + s), (31, 33 + s), (34, 29 + s), (35, 39 + s), (30, 47 + s), (24, 51 + s), (17, 47 + s), (12, 39 + s)], fill=BARBA, outline=CONTORNO)
    for x, y in ((16, 38), (19, 42), (23, 44), (27, 41), (22, 39), (30, 37)): c.caixa(x, y + s, 1, 4, BARBA_CLARA if x < 24 else BARBA_ESCURA)
    d.polygon([(16, 35 + s), (20, 32 + s), (27, 32 + s), (31, 35 + s), (27, 36 + s), (20, 36 + s)], fill=BARBA_CLARA); c.caixa(21, 37 + s, 6, 2, (96, 34, 40)); c.caixa(22, 37 + s, 4, 1, CREME)
    # Olhos, sobrancelhas e nariz
    for x in (17, 26):
        c.caixa(x, 22 + s, 6, 2, BARBA_ESCURA)
        if t in (9, 10): c.caixa(x + 1, 27 + s, 4, 1, PELE_ESCURA)
        else: c.caixa(x + 1, 25 + s, 4, 3, CREME); c.caixa(x + (2 if t < 6 else 3), 25 + s, 2, 3, (52, 78, 84))
    c.caixa(22, 25 + s, 4, 7, PELE_CLARA); c.caixa(25, 27 + s, 2, 5, PELE_ESCURA); c.caixa(21, 30 + s, 5, 2, PELE)
    # Mão com a caneca, que sobe em um brinde
    y = (44, 44, 43, 42, 41, 41, 41, 41, 42, 43, 44, 44)[t]
    c.caixa(33, y, 11, 14, MADEIRA, CONTORNO); c.caixa(34, y + 1, 2, 12, MADEIRA_CLARA); c.caixa(33, y + 3, 11, 1, PEDRA); c.caixa(33, y + 10, 11, 1, PEDRA)
    c.caixa(32, y - 3, 13, 5, CREME, CONTORNO); c.caixa(33, y - 2, 11, 3, CREME); c.caixa(35, y - 4 + (t // 3) % 2, 4, 2, CREME)
    c.caixa(30, y + 5, 8, 7, PELE, CONTORNO)
    for i in (1, 3): c.caixa(31, y + 5 + i * 1, 6, 1, PELE_CLARA if i == 1 else PELE_ESCURA)
    return c.iluminar((.8, .72, .74), [(2, 40, 52 + brilho(t), (.42, .28, .12))], 6)


# --- Ofícios e estrada -----------------------------------------------------------------------------------------------

TERRA = ((150, 104, 78), (128, 86, 68), (96, 62, 56))
DESENHO_DO_LOBO = [
    '....................kk..',
    '...................kgkk.',
    '..................kggggk',
    '.kk..............kggogwk',
    'kggk...kkkkkkkkkkggggwwk',
    'kgggk.kgggggggggggggkkk.',
    '.kgggkgdggdggdgggggk....',
    '..kkkggggggggggggggk....',
    '....kgggwwwwwwwggggk....',
    '....kggkkkkkkkkkgggk....',
    '....kgk.kgk..kgkkgk.....',
    '....kgk.kgk..kgk.kgk....',
    '....kkk.kkk..kkk.kkk....',
]
CORES_DO_LOBO = {'k': (34, 28, 44), 'g': (112, 118, 140), 'd': (82, 86, 108), 'w': (190, 194, 208), 'o': (255, 190, 60)}


def lobo(tela, x, y, t, lado=2):
    for j, linha in enumerate(DESENHO_DO_LOBO):
        baixo = 1 if t % 6 < 3 and j < 9 else 0
        for i, letra in enumerate(linha):
            if letra in CORES_DO_LOBO: tela.ponto(x + i * lado, y + (j + baixo) * lado, CORES_DO_LOBO[letra], lado, lado)


def relva(c, y0=0, semente=3):
    r = random.Random(semente)
    for y in range(y0, ALTURA, 16):
        for x in range(0, LARGURA, 16): c.por(vila(r.choices((0, 1, 2), (10, 5, 1))[0]), x, y)


def bosque_ao_fundo(c, base, semente, livre=()):
    """Três fileiras de árvores; a de trás aparece mais alta e a da frente cobre as bases."""
    r = random.Random(semente)
    for fila in range(3):
        for x in range(-8 + (fila % 2) * 8, LARGURA, 16):
            if any(a <= x <= b for a, b in livre): continue
            copa, pe = r.choice(((4, 16), (4, 16), (3, 15)))
            y = base - 26 + fila * 12; c.por(vila(copa), x, y - 16); c.por(vila(pe), x, y)


def golpear(c, ferramenta, x, y, t, fase=0):
    """Ergue por quatro quadros e desce em dois; devolve se está no golpe."""
    f = (t + fase) % 6; golpe = f in (4, 5)
    c.por(ferramenta.rotate(-80) if golpe else ferramenta, x + (3 if golpe else 0), y + (3 if golpe else -min(f, 3) * 2))
    return golpe


def lascas(c, x, y, t, cores, n=9):
    r = random.Random(t)
    for _ in range(n):
        a = r.uniform(math.pi, 2 * math.pi); d = r.uniform(3, 11); c.ponto(x + math.cos(a) * d, y + math.sin(a) * d * .8, r.choice(cores), r.choice((1, 2)), 1)


def mineracao(t):
    c = Tela(); r = random.Random(12)
    for y in range(-8, 74, 16):
        for x in range(0, LARGURA, 16): c.por(vila(126), x, y)
    lajes(c, 74, TERRA)
    # Galeria escura, escoras e veios
    c.caixa(118, 14, 84, 62, (20, 16, 28), CONTORNO)
    for x in (112, 200): c.caixa(x, 8, 9, 70, MADEIRA, CONTORNO); c.caixa(x + 2, 9, 2, 68, MADEIRA_CLARA)
    c.caixa(106, 4, 109, 9, MADEIRA, CONTORNO); c.caixa(108, 5, 105, 2, MADEIRA_CLARA)
    for x, y, cor in ((40, 28, OURO), (70, 48, OURO), (232, 26, CIANO), (268, 46, CIANO), (292, 20, OURO), (18, 52, CIANO)):
        for i in range(4): c.caixa(x + (i * 9) % 20, y + (i * 6) % 14, 8, 6, cor, CONTORNO); c.ponto(x + (i * 9) % 20 + 2, y + (i * 6) % 14 + 1, CREME, 3, 1)
        if (t + x) % 12 < 2: c.ponto(x + 5, y + 2, CREME, 3, 1); c.ponto(x + 6, y + 1, CREME, 1, 3)
    # Trilhos e vagonete
    for x in range(118, 320, 10): c.caixa(x, 101, 6, 9, MADEIRA_ESCURA)
    for y in (102, 107): c.caixa(118, y, 202, 2, PEDRA)
    v = 196 + abs(t - 6) * 3
    c.caixa(v, 84, 34, 16, PEDRA_ESCURA, CONTORNO); c.caixa(v + 2, 86, 30, 3, PEDRA)
    for i in range(4): cristal(c, v + 6 + i * 7, 82 - i % 2 * 2, 3, ((CIANO, (38, 132, 150), CIANO_CLARO) if i % 2 else (OURO, (200, 120, 40), CREME)))
    for x in (v + 5, v + 23): c.caixa(x, 98, 7, 7, CONTORNO); c.ponto(x + 2, 100, PEDRA_CLARA, 3, 3)
    # Pilhas e trabalhadores
    for x, y in ((14, 92), (30, 98), (286, 116), (300, 108)): c.por(campo(89), x, y)
    c.por(ruina(82), 88, 82); c.por(ruina(73), 98, 96); c.caixa(66, 100, 18, 9, PEDRA_ESCURA, CONTORNO); c.caixa(68, 101, 8, 3, OURO)
    figura(c, ruina(86), 46, 92, t, 0); golpe = golpear(c, vila(115), 57, 88, t)
    if golpe: lascas(c, 72, 100, t, (OURO, CREME, PEDRA_CLARA))
    figura(c, ruina(87), 152, 112, t, 3); golpe2 = golpear(c, vila(115), 163, 108, t, 3)
    c.por(campo(89), 178, 114)
    if golpe2: lascas(c, 182, 116, t, (PEDRA_CLARA, CREME))
    tocha(c, 98, 40, t); tocha(c, 222, 40, t)
    return c.iluminar((.44, .42, .56), [(98, 42, 92 + brilho(t), (.8, .5, .2)), (222, 42, 92 + brilho(t, 3), (.8, .5, .2)), (64, 104, 66, (.36, .3, .2)), (170, 118, 60, (.34, .3, .24)), (v + 16, 84, 34, (.1, .3, .3))])


def lenhador(t):
    c = Tela(fundo=(86, 140, 90)); relva(c); bosque_ao_fundo(c, 62, 5)
    for x, y in ((-4, 66), (18, 78), (286, 70), (304, 84), (262, 62)): c.por(vila(4), x, y - 16); c.por(vila(16), x, y)
    # Árvore sendo cortada: treme no golpe
    f = t % 6; golpe = f in (4, 5); treme = (1 if f == 4 else 0)
    sombra(c, 120, 113, 30); c.caixa(114, 74, 12, 40, MADEIRA, CONTORNO); c.caixa(116, 75, 3, 38, MADEIRA_CLARA); c.caixa(108, 100, 9, 6, CREME, CONTORNO)
    for topo, meia, a in ((38, 34, 42), (20, 27, 36), (2, 19, 32)):
        x = 120 + treme; c.lapis.polygon([(x, topo - 6), (x + meia, topo + a), (x - meia, topo + a)], fill=(56, 128, 70), outline=CONTORNO)
        c.lapis.polygon([(x - 2, topo), (x - 3, topo + a - 6), (x - meia + 9, topo + a - 6)], fill=(104, 176, 92))
    for i in range(4):
        q = (t + i * 3) % QUADROS; c.ponto(100 + i * 13 + (q % 3), 58 + q * 5, (150, 200, 100), 2, 1)
    figura(c, ruina(87), 84, 98, t, 0); golpear(c, vila(127), 96, 94, t)
    if golpe: lascas(c, 110, 102, t, (MADEIRA_CLARA, CREME, MADEIRA))
    # Pilha de toras, cepo e ajudante
    for i, (x, y) in enumerate(((196, 104), (212, 104), (228, 104), (204, 93), (220, 93), (212, 82))):
        c.lapis.ellipse((x, y, x + 15, y + 13), fill=MADEIRA_CLARA, outline=CONTORNO); c.lapis.ellipse((x + 4, y + 3, x + 11, y + 10), outline=MADEIRA)
    figura(c, campo(109), 172, 108 , t, 3); c.por(vila(106), 178, 100 + pulo(t, 3)); c.por(vila(106), 250, 118); c.por(campo(86), 268, 104)
    for x, y in ((30, 116), (290, 124), (146, 128)): c.por(vila(29) if x == 30 else vila(17), x, y)
    return c.iluminar((.74, .76, .74), [(120, 96, 120, (.34, .3, .14)), (230, 100, 80, (.2, .18, .08))])


def herbologia(t):
    c = Tela(fundo=(86, 140, 90)); relva(c, 0, 8); bosque_ao_fundo(c, 40, 9)
    # Estufa de vidro ao fundo
    c.caixa(196, 14, 92, 50, (112, 176, 170), CONTORNO); c.lapis.polygon([(192, 16), (242, -8), (292, 16)], fill=(150, 210, 200), outline=CONTORNO)
    for x in range(196, 289, 23): c.caixa(x, 14, 3, 50, PEDRA_CLARA)
    c.caixa(196, 38, 92, 3, PEDRA_CLARA); c.caixa(232, 34, 20, 31, (60, 104, 104), CONTORNO)
    for i, n in enumerate((42, 30, 54, 42)): c.por(campo(n), (200, 214, 256, 270)[i], 46)
    # Canteiros: quatro ervas, balançando
    for i in range(3):
        for j in range(9):
            y = 72 + i * 24; c.por(campo((60, 61, 62)[0 if j == 0 else 2 if j == 8 else 1]), 20 + j * 16, y)
            c.por(campo(((18, 54, 78)[i], (80, 83, 42)[i])[j % 2]), 20 + j * 16 + ((t + j + i) % 6 < 3), y - 7)
    figura(c, campo(108), 96, 90, t, 1); c.por(campo(84), 110, 92 + (2 if t % 6 in (3, 4) else 0))
    if t % 6 in (3, 4):
        for i in range(4): c.ponto(120 + i * 2, 104 + (t + i) % 3 * 2, (150, 220, 255), 1, 2)
    # Bancada com frascos e maga
    mesa(c, 196, 92, 92)
    for i, n in enumerate((114, 115, 113, 116)): c.por(ruina(n), 200 + i * 16, 82)
    c.por(campo(59), 268, 84); figura(c, ruina(84), 232, 108, t, 4); c.por(campo(73), 200, 114); c.por(campo(9), 270, 116);
    for i in range(3):
        a = (t / QUADROS + i / 3) * 2 * math.pi; x, y = 90 + i * 60 + math.cos(a) * 16, 66 + math.sin(a * 2) * 8; cor = ((255, 210, 90), (230, 140, 200), (250, 240, 210))[i]
        c.ponto(x, y, cor, 2, 2); c.ponto(x + (3 if t % 2 else 2), y, cor, 1 if t % 2 else 2, 2)
    return c.iluminar((.78, .8, .74), [(150, 90, 140, (.26, .22, .08)), (242, 40, 60, (.1, .24, .22))])


def metalurgia(t):
    c = Tela(); parede(c, [126], 76, vila, 6); lajes(c, 78, ((104, 96, 112), (96, 88, 106), (70, 62, 82)))
    # Alto-forno central com canaleta de metal derretido
    c.caixa(124, 0, 72, 80, PEDRA_ESCURA, CONTORNO); c.caixa(130, 0, 60, 76, PEDRA); c.caixa(118, 70, 84, 12, PEDRA_CLARA, CONTORNO)
    for i in range(12): c.caixa(133 + (i % 3) * 19 + (i // 3 % 2) * 4, 4 + i // 3 * 8, 13, 5, PEDRA_ESCURA)
    c.caixa(142, 38, 36, 32, (60, 22, 22), CONTORNO); fogo(c, 160, 69, t, 32, 28)
    derretido = (OURO, (255, 206, 96), (247, 150, 50))
    c.caixa(155, 76, 10, 28, CONTORNO)
    for y in range(77, 104): c.caixa(157, y, 6, 1, derretido[((y - t * 2) // 3) % 3])
    c.caixa(140, 102, 40, 12, PEDRA_ESCURA, CONTORNO); c.caixa(143, 104, 34, 6, derretido[t // 4 % 3])
    # Barras, minério e caixas
    for i, (x, y) in enumerate(((222, 96), (238, 96), (254, 96), (230, 89), (246, 89), (238, 82))):
        c.caixa(x, y, 15, 7, PEDRA if i % 2 else (201, 138, 74), CONTORNO); c.caixa(x + 2, y + 1, 10, 2, PEDRA_CLARA if i % 2 else (244, 190, 130))
    for x, y in ((30, 88), (46, 92), (22, 98)): c.por(campo(89), x, y)
    c.caixa(16, 24, 84, 5, MADEIRA, CONTORNO)
    for i, n in enumerate((117, 74, 101, 102)): c.por(ruina(n), 20 + i * 20, 9)
    c.por(vila(125), 226, 24); c.por(vila(125), 268, 24); c.por(ruina(82), 292, 90); c.por(vila(107), 278, 108)
    # Fundidores com a concha
    figura(c, ruina(88), 108, 96, t, 0); c.caixa(122, 106 + pulo(t), 20, 2, CONTORNO)
    figura(c, ruina(86), 192, 100, t, 3, True)
    if t % 6 < 2: lascas(c, 160, 102, t, (OURO, CREME), 7)
    figura(c, campo(109), 60, 104, t, 2); c.por(campo(89), 60, 93 + pulo(t, 2))
    b = brilho(t)
    return c.iluminar((.44, .4, .52), [(160, 58, 126 + b * 2, (.95, .48, .18)), (160, 108, 60 + b, (.6, .36, .12)), (240, 92, 60, (.22, .2, .2)), (54, 92, 60, (.22, .2, .2))])


def culinaria(t):
    c = Tela(); parede(c, [73, 73, 73], 74, vila, 4)
    for x in (0, 104, 212, 314): c.caixa(x, 0, 6, 76, MADEIRA_ESCURA, CONTORNO)
    lajes(c, 76, ((196, 150, 120), (184, 138, 110), (140, 98, 86)))
    # Fogão a lenha com caldeirão
    c.caixa(122, 6, 76, 14, PEDRA, CONTORNO); c.caixa(132, 0, 56, 8, PEDRA_ESCURA, CONTORNO); c.caixa(126, 20, 68, 60, PEDRA_ESCURA, CONTORNO); c.caixa(136, 30, 48, 50, (40, 22, 28), CONTORNO)
    fogo(c, 160, 78, t, 34, 18); c.caixa(142, 46, 36, 20, (58, 56, 74), CONTORNO); c.caixa(138, 43, 44, 5, (84, 82, 104), CONTORNO); c.caixa(144, 40, 32, 4, (206, 134, 70))
    for i in range(3): c.ponto(147 + i * 10, 40 - (t + i * 2) % 3, CREME, 2, 2)
    fumaca(c, 154, 38, t); fumaca(c, 168, 36, t + 5)
    # Prateleiras, peixes pendurados e janela
    for x0, itens in ((14, (32, 8, 44, 20, 56)), (222, (68, 44, 32, 8, 20))):
        c.caixa(x0, 40, 84, 4, MADEIRA_CLARA, CONTORNO)
        for i, n in enumerate(itens): c.por(campo(n), x0 + 2 + i * 16, 25)
    c.lapis.line((16, 6, 98, 6), fill=CONTORNO)
    for i in range(5):
        x = 22 + i * 16; balanco = (t + i) % 6 < 3
        c.caixa(x, 7, 1, 3, CONTORNO); c.caixa(x - 2 + balanco, 10, 5, 9, PEDRA, CONTORNO); c.ponto(x - 1 + balanco, 11, PEDRA_CLARA, 1, 6)
    c.por(vila(84), 256, 4)
    # Bancada: cozinheira corta legumes
    mesa(c, 34, 86, 72); figura(c, campo(108), 60, 68, t, 0); mesa(c, 34, 86, 72)
    for i, n in enumerate((44, 32, 20)): c.por(campo(n), 36 + i * 14, 77)
    c.por(ruina(103).rotate(90), 84, 74 + (3 if t % 4 < 2 else 0)); c.por(campo(8), 88, 80)
    figura(c, ruina(99), 202, 78, t, 3, True); c.caixa(178, 66 + pulo(t, 3), 26, 2, MADEIRA_CLARA, None)
    mesa(c, 224, 98, 66); caneca(c, 230, 94); c.por(campo(125), 244, 86); c.por(campo(124), 262, 86); fumaca(c, 270, 86, t + 3)
    figura(c, ruina(100), 250, 112, t, 5); c.por(ruina(82), 14, 100); c.por(campo(85), 296, 100); c.por(campo(97), 112, 108); c.por(campo(122), 140 + abs(t - 6) * 2, 118, t >= 6)
    b = brilho(t)
    return c.iluminar((.56, .5, .52), [(160, 66, 128 + b * 2, (.72, .44, .2)), (66, 84, 74, (.26, .2, .14)), (256, 92, 74, (.26, .2, .14))])


def estrada(t, com_lobo=True):
    c = Tela(fundo=(44, 50, 84))
    c.caixa(0, 0, LARGURA, 20, (52, 54, 92)); c.caixa(0, 14, LARGURA, 16, (110, 78, 112)); c.caixa(0, 24, LARGURA, 14, (188, 112, 104))
    c.lapis.ellipse((232, 4, 252, 24), fill=(255, 226, 170))
    # Fortaleza distante e colinas
    c.lapis.polygon([(0, 46), (60, 26), (120, 40), (190, 22), (260, 40), (320, 28), (320, 60), (0, 60)], fill=(58, 58, 92))
    for x, y, l, a in ((176, 8, 9, 18), (190, 2, 11, 24), (206, 10, 9, 16)):
        c.caixa(x, y, l, a, (42, 42, 72)); c.caixa(x - 1, y, l + 2, 2, (42, 42, 72))
    c.ponto(195, 10, OURO if t % 6 else (247, 118, 34), 2, 3)
    relva(c, 48, 5)
    # Estrada que serpenteia até o fundo
    for y in range(48, ALTURA):
        p = (y - 48) / (ALTURA - 48); meio = 194 - 34 * math.sin(p * 2.4); l = 7 + p * 62
        c.caixa(round(meio - l), y, round(l * 2), 1, (214, 150, 106)); c.caixa(round(meio - l) - 1, y, 2, 1, (150, 96, 80)); c.caixa(round(meio + l), y, 2, 1, (150, 96, 80))
    r = random.Random(2)
    for _ in range(36):
        y = r.randrange(80, ALTURA); p = (y - 48) / (ALTURA - 48); c.caixa(round(194 - 34 * math.sin(p * 2.4) + r.uniform(-.8, .8) * (7 + p * 62)), y, 4, 2, (190, 126, 92))
    bosque_ao_fundo(c, 74, 11, ((140, 236),))
    for x, y in ((-4, 86), (12, 104), (30, 92), (290, 88), (304, 106), (276, 78), (0, 126), (300, 132)): c.por(vila(4), x, y - 16); c.por(vila(16), x, y)
    c.por(campo(71), 98, 86); c.por(vila(57), 246, 104); c.por(ruina(82), 262, 112); c.por(campo(89), 66, 122); c.por(vila(29), 60, 100)
    # O lobo barra o caminho; no duelo ele é um personagem à parte
    if com_lobo: sombra(c, 184, 125, 48); lobo(c, 160, 98, t)
    for i in range(3):
        x = (i * 110 + t * 110 / QUADROS) % (LARGURA + 60) - 40; c.imagem.alpha_composite(nevoa(), (max(0, int(x)), 116 + i * 12))
    return c.iluminar((.6, .56, .7), [(242, 14, 120, (.34, .24, .14)), (190, 110, 110, (.3, .24, .18))])


def salvar(nome, quadros, escala, destino=CENAS, estatico='', animado=None):
    """Paleta única entre os quadros: sem cintilação de cor e com arquivo menor."""
    folha = Image.new('RGB', (quadros[0].width * len(quadros), quadros[0].height))
    for i, q in enumerate(quadros): folha.paste(q, (i * q.width, 0))
    folha = folha.quantize(120, dither=Image.Dither.NONE)
    destino.mkdir(parents=True, exist_ok=True); FOLHAS.mkdir(parents=True, exist_ok=True)
    folha.save(FOLHAS / f'{nome}.png', optimize=True)
    l, a = quadros[0].size
    grandes = [folha.crop((i * l, 0, (i + 1) * l, a)).resize((l * escala, a * escala), Image.Resampling.NEAREST) for i in range(len(quadros))]
    grandes[0].save(destino / f'{nome}{estatico}.png', optimize=True)
    # Cada quadro guarda apenas os pixels que mudaram; o índice 127 fica reservado à transparência.
    pontos = [np.asarray(g) for g in grandes]; paleta = grandes[0].getpalette()
    parciais = [grandes[0]]
    for antes, depois in zip(pontos, pontos[1:]):
        parcial = Image.fromarray(np.where(antes == depois, 127, depois).astype('uint8')); parcial.putpalette(paleta); parciais.append(parcial)
    parciais[0].save((animado or destino) / f'{nome}.gif', save_all=True, append_images=parciais[1:], duration=ATRASO, loop=0, optimize=False, disposal=1, transparency=127)
    print(nome, grandes[0].size, f'{((animado or destino) / f"{nome}.gif").stat().st_size // 1024} KB')


# --- Ícones 32 x 32 -------------------------------------------------------------------------------------------------

def contornar(imagem, cor=(38, 24, 34)):
    """Contorno escuro de um pixel, como nos ícones já usados no jogo."""
    alfa = np.asarray(imagem)[..., 3] > 0
    borda = np.zeros_like(alfa)
    borda[1:] |= alfa[:-1]; borda[:-1] |= alfa[1:]; borda[:, 1:] |= alfa[:, :-1]; borda[:, :-1] |= alfa[:, 1:]
    dados = np.array(imagem); dados[borda & ~alfa] = cor + (255,)
    return Image.fromarray(dados)


def prancheta():
    i = Image.new('RGBA', (32, 32)); return i, ImageDraw.Draw(i)


def icone_caneca():
    i, d = prancheta()
    d.rectangle((21, 12, 27, 23), fill=MADEIRA); d.rectangle((22, 15, 24, 20), fill=(0, 0, 0, 0))
    d.rectangle((6, 10, 21, 28), fill=MADEIRA); d.rectangle((7, 10, 9, 28), fill=MADEIRA_CLARA); d.rectangle((18, 10, 21, 28), fill=MADEIRA_ESCURA)
    for x in (11, 15): d.line((x, 10, x, 28), fill=MADEIRA_ESCURA)
    for y in (13, 25): d.rectangle((6, y, 21, y + 1), fill=PEDRA); d.line((7, y, 10, y), fill=PEDRA_CLARA)
    d.rectangle((5, 6, 22, 10), fill=CREME); d.rectangle((8, 4, 13, 6), fill=CREME); d.rectangle((16, 5, 20, 6), fill=CREME); d.rectangle((8, 11, 10, 14), fill=CREME); d.line((6, 10, 21, 10), fill=(236, 200, 150)); d.rectangle((9, 5, 11, 6), fill=(255, 255, 255))
    return contornar(i)


def icone_barraca():
    i, d = prancheta()
    d.rectangle((5, 14, 6, 28), fill=MADEIRA_CLARA); d.rectangle((25, 14, 26, 28), fill=MADEIRA); d.rectangle((7, 14, 24, 20), fill=(52, 34, 44))
    for k in range(6):
        cor = VERMELHO if k % 2 == 0 else CREME; claro = (226, 104, 76) if k % 2 == 0 else (255, 250, 232)
        d.polygon([(7 + k * 3, 4), (9 + k * 3, 4), (3 + k * 4.4 + 3.6, 13), (3 + k * 4.4, 13)], fill=cor); x = round(3 + k * 4.4); d.rectangle((x, 12, x + 3, 15), fill=cor); d.point((x + 1, 12), fill=claro)
    d.rectangle((4, 21, 27, 28), fill=MADEIRA); d.rectangle((4, 21, 27, 22), fill=MADEIRA_CLARA)
    for x in (11, 19): d.line((x, 23, x, 28), fill=MADEIRA_ESCURA)
    d.ellipse((8, 17, 12, 21), fill=VERMELHO); d.ellipse((14, 17, 18, 21), fill=OURO); d.ellipse((20, 17, 24, 21), fill=(74, 160, 84))
    return contornar(i)


def icone_sacrario():
    i, d = prancheta()
    d.polygon([(16, 2), (27, 12), (5, 12)], fill=PEDRA); d.polygon([(16, 2), (16, 6), (8, 12), (5, 12)], fill=PEDRA_CLARA)
    d.rectangle((6, 13, 25, 26), fill=PEDRA); d.rectangle((6, 13, 8, 26), fill=PEDRA_CLARA); d.rectangle((23, 13, 25, 26), fill=PEDRA_ESCURA)
    d.rectangle((11, 14, 20, 26), fill=NOITE); d.rectangle((3, 26, 28, 29), fill=PEDRA_CLARA); d.line((3, 29, 28, 29), fill=PEDRA_ESCURA)
    d.polygon([(16, 14), (19, 19), (16, 25), (12, 19)], fill=CIANO); d.polygon([(16, 14), (16, 25), (12, 19)], fill=CIANO_CLARO); d.rectangle((15, 8, 16, 9), fill=CIANO)
    return contornar(i)


def icone_reconstrucao():
    """Martelo e picareta cruzados, ampliados das peças para o traço de 32 pixels."""
    i, d = prancheta()
    for a, b, claro in (((8, 27), (22, 9), MADEIRA_CLARA), ((23, 27), (10, 9), MADEIRA)):
        d.line((*a, *b), fill=claro, width=3); d.line((a[0] + 1, a[1], b[0] + 1, b[1]), fill=MADEIRA_ESCURA)
    d.polygon([(16, 7), (21, 2), (28, 9), (23, 14)], fill=PEDRA); d.line((17, 6, 21, 2), fill=PEDRA_CLARA, width=2); d.line((24, 13, 28, 9), fill=PEDRA_ESCURA, width=2)
    d.line((3, 15, 5, 8), fill=PEDRA, width=3); d.line((5, 8, 10, 5), fill=PEDRA_CLARA, width=3); d.line((10, 5, 16, 4), fill=PEDRA_CLARA, width=2)
    return contornar(i)


def icone_emblema(estagio):
    """Estandarte da Cidade: a árvore renasce a cada estágio."""
    i, d = prancheta()
    pano, claro = (((70, 72, 88), (92, 95, 112)) if estagio == 0 else ((126, 44, 48), (158, 60, 58)))
    d.rectangle((3, 2, 28, 4), fill=MADEIRA if estagio < 3 else OURO); d.rectangle((3, 2, 28, 2), fill=MADEIRA_CLARA if estagio < 3 else CREME)
    d.polygon([(5, 5), (26, 5), (26, 29), (15.5, 25), (5, 29)], fill=pano); d.line((5, 5, 5, 28), fill=claro)
    borda = (112, 116, 132) if estagio == 0 else (OURO if estagio == 4 else (210, 140, 84)); d.line((7, 6, 24, 6), fill=borda)
    tronco = ((142, 146, 160) if estagio == 0 else MADEIRA_CLARA)
    folha, luz = {1: ((104, 176, 92), (166, 220, 120)), 2: ((206, 134, 70), (240, 180, 110)), 3: ((82, 160, 88), (150, 214, 112)), 4: (OURO, CREME)}.get(estagio, (None, None))
    if estagio == 1:
        d.line((15, 23, 15, 15), fill=folha, width=2); d.ellipse((9, 13, 14, 16), fill=folha); d.ellipse((17, 10, 22, 14), fill=folha); d.line((10, 14, 12, 14), fill=luz); d.line((18, 11, 20, 11), fill=luz)
    else:
        d.rectangle((14, 15, 16, 23), fill=tronco); d.line((11, 23, 19, 23), fill=tronco)
        for x, y in ((9, 12), (21, 11), (12, 9), (18, 8)): d.line((15, 17, x, y), fill=tronco)
        if folha:
            for x, y, r in {2: ((11, 12, 2), (20, 11, 2), (15, 9, 2)), 3: ((11, 13, 3), (20, 13, 3), (15, 10, 3)), 4: ((11, 13, 3), (20, 13, 3), (15, 10, 4), (15, 14, 3))}[estagio]:
                d.ellipse((x - r, y - r, x + r, y + r), fill=folha); d.rectangle((x - r + 1, y - r + 1, x - 1, y - r + 1), fill=luz)
    return contornar(i)


if __name__ == '__main__':
    for nome, cena in (('taverna', taverna), ('mercado', mercado), ('ferreiro', ferreiro), ('relicario', relicario), ('dun-liath', dun_liath), ('estrada', estrada)):
        salvar(nome, [cena(t) for t in range(QUADROS)], 6)
    # A cena de Pesca já era em pixel art e continua a original.
    for nome, cena in (('mineracao', mineracao), ('lenhador', lenhador), ('herbologia', herbologia), ('metalurgia', metalurgia), ('forja', ferreiro), ('culinaria', culinaria)):
        salvar(nome, [cena(t) for t in range(QUADROS)], 6, OFICIOS, '-estatico', GIFS_DOS_OFICIOS)
    salvar('brann', [brann(t) for t in range(QUADROS)], 18)
    for nome, icone in ({'caneca': icone_caneca(), 'barraca': icone_barraca(), 'sacrario': icone_sacrario(), 'reconstrucao': icone_reconstrucao()} | {f'emblema-{e}': icone_emblema(e) for e in range(5)}).items():
        icone.save(ICONES / f'{nome}.png', optimize=True)
