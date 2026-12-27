"""Monta o mapa em pixel art da Cidade Livre com as peças 16 x 16 da linha Tiny, de Kenney (CC0).

Uso: python3 ferramentas/arte/montarMapaDaCidade.py <pasta-com-os-pacotes>
A pasta deve conter "Tiny Town", "Tiny Farm", "Tiny Dungeon" e "Tiny Battle", cada uma com "Tiles".
Requer Pillow. A mesma entrada sempre produz as mesmas imagens.
"""
import random
import sys
from pathlib import Path

from PIL import Image

LADO, COLUNAS, LINHAS = 16, 40, 30
DESTINO = Path(__file__).resolve().parents[2] / 'aplicativos/jogo/publico/arte/mapa-da-cidade'
ORIGEM = Path(sys.argv[1]) if len(sys.argv) > 1 else sys.exit(__doc__)
sorteio = random.Random(22)


def abrir(pacote, numero):
    return Image.open(sorted((ORIGEM / f'Tiny {pacote}' / 'Tiles').glob('*.png'))[numero]).convert('RGBA')


def vila(n): return abrir('Town', n)
def campo(n): return abrir('Farm', n)
def ruina(n): return abrir('Dungeon', n)
def agua(n): return abrir('Battle', n)


mapa = Image.new('RGBA', (COLUNAS * LADO, LINHAS * LADO))


def por(peca, coluna, linha):
    mapa.alpha_composite(peca, (round(coluna * LADO), round(linha * LADO)))


def linha_de(fabrica, numeros, coluna, linha):
    for i, n in enumerate(numeros):
        por(fabrica(n), coluna + i, linha)


def em_pedra(peca):
    """Troca a terra por rocha fria e preserva a borda de relva."""
    nova = peca.copy()
    for x in range(LADO):
        for y in range(LADO):
            r, g, b, a = peca.getpixel((x, y))
            if r > g:
                luz = (r * 3 + g * 4 + b) / 8
                nova.putpixel((x, y), (int(luz * .72), int(luz * .77), int(luz * .84), a))
    return nova


BORDAS_DA_TERRA = dict(no=12, n=13, ne=14, o=24, centro=25, l=26, so=36, s=37, se=38, i_no=39, i_ne=40, i_se=41, i_so=42)
BORDAS_DA_AGUA = dict(no=18, n=19, ne=20, o=36, centro=37, l=38, so=54, s=55, se=56, i_no=90, i_ne=91, i_se=92, i_so=93)


def terreno(celulas, fabrica, bordas, ajuste=lambda peca: peca):
    """Escolhe a borda de cada bloco pelos vizinhos; fora do mapa conta como continuação."""
    def tem(c, l): return (c, l) in celulas or not (0 <= c < COLUNAS and 0 <= l < LINHAS)
    for c, l in celulas:
        n, s, o, e = tem(c, l - 1), tem(c, l + 1), tem(c - 1, l), tem(c + 1, l)
        lado = ('n' if not n else 's' if not s else '') + ('o' if not o else 'e' if not e else '')
        if lado == 'e': lado = 'l'
        if not lado:
            lado = ('i_no' if not tem(c - 1, l - 1) else 'i_ne' if not tem(c + 1, l - 1)
                    else 'i_se' if not tem(c + 1, l + 1) else 'i_so' if not tem(c - 1, l + 1) else 'centro')
        por(ajuste(fabrica(bordas[lado])), c, l)


def retangulo(c, l, largura, altura):
    return {(x, y) for x in range(c, c + largura) for y in range(l, l + altura)}


def casa(c, l, largura, telhado, parede, chamine=None, empena=None, porta=None):
    topo, base = telhado
    esquerda, meio, direita, janela, entrada = parede
    for i in range(largura):
        k = 0 if i == 0 else 2 if i == largura - 1 else 1
        por(vila(topo + (3 if i == chamine else k)), c + i, l)
        por(vila(base + (3 if i == empena else k)), c + i, l + 1)
        por(vila(meio if 0 < i < largura - 1 else esquerda if i == 0 else direita), c + i, l + 2)
        if i == porta: por(vila(entrada), c + i, l + 2)
        elif 0 < i < largura - 1 and (i - porta) % 2 == 0: por(vila(janela), c + i, l + 2)


CINZA, VERMELHO = (48, 60), (52, 64)
MADEIRA, PEDRA = (72, 73, 75, 84, 86), (76, 77, 79, 88, 90)

# Relva e estradas
for c in range(COLUNAS):
    for l in range(LINHAS):
        por(vila(sorteio.choices((0, 1, 2), (10, 5, 1))[0]), c, l)
terreno(retangulo(19, 0, 2, 30) | retangulo(0, 14, 40, 2) | retangulo(17, 12, 6, 6), vila, BORDAS_DA_TERRA)
for c, l in ((15, 5), (15, 6), (24, 5), (24, 6), (17, 5), (18, 5), (21, 5), (22, 5), (16, 5), (23, 5),
             (15, 12), (16, 12), (24, 12), (23, 12), (14, 16), (14, 17), (25, 16), (6, 13), (33, 13), (33, 16), (6, 16)):
    por(vila(43), c, l)

# Praça: tanque de água, placas e flores
for n, c, l in ((3, 19, 14), (4, 20, 14), (21, 19, 15), (22, 20, 15)): por(agua(n), c, l)
por(vila(83), 17.2, 12); por(vila(94), 22, 12); por(campo(83), 17, 17); por(campo(83), 22, 17)

# Mina: platô, paredão, entrada e trilhos
terreno(retangulo(1, 1, 11, 12) - {(1, 1), (11, 1), (1, 12), (11, 12), (11, 11)}, vila, BORDAS_DA_TERRA, em_pedra)
for c in range(2, 11):
    por(vila(126), c, 4); por(vila(126), c, 5)
    mapa.paste((196, 206, 222, 255), (c * LADO, 4 * LADO - 2, (c + 1) * LADO, 4 * LADO))
    mapa.paste((52, 44, 58, 255), (c * LADO, 6 * LADO - 1, (c + 1) * LADO, 6 * LADO))
mapa.paste((22, 18, 26, 255), (5 * LADO, 4 * LADO + 4, 7 * LADO, 6 * LADO))
linha_de(vila, (113, 114), 5, 4); linha_de(vila, (123, 124), 5, 5)
for l in range(5, 11): por(ruina(81), 5.5, l + .4)
for n, c, l in ((89, 2, 2), (77, 4, 2), (89, 8, 1.7), (77, 9, 2.6), (89, 2, 7), (77, 9, 9), (89, 9.4, 6.8), (77, 3, 10)): por(campo(n), c, l)
por(ruina(82), 2.2, 9); por(vila(106), 8, 11); por(vila(115), 8.3, 6.4)

# Ferreiro, Banco, Relicário e Taverna
casa(13, 2, 5, CINZA, PEDRA, chamine=3, empena=1, porta=2)
por(ruina(74), 13.1, 5); por(ruina(117), 17, 4.9); por(vila(130), 14, 5.1)
linha_de(vila, (96, 97, 97, 97, 98), 13, 7); linha_de(vila, (120, 121, 121, 121, 122), 13, 8)
linha_de(vila, (126, 125, 126, 125, 126), 13, 9); linha_de(vila, (126, 126, 90, 126, 126), 13, 10)
por(ruina(89), 13, 11); por(ruina(90), 17, 11); por(vila(93), 14, 11)
linha_de(vila, (99, 100, 100, 100, 101), 22, 1); linha_de(ruina, (40, 29, 40, 29, 40), 22, 2)
linha_de(ruina, (40, 20, 45, 20, 40), 22, 3)
por(ruina(116), 26, 4); por(ruina(114), 25.3, 4.4)
casa(22, 7, 5, VERMELHO, MADEIRA, chamine=3, empena=1, porta=2)
por(campo(85), 22, 10); por(campo(85), 22.8, 10.3); por(ruina(72), 25.3, 10.4); por(ruina(73), 26.3, 10.6)

# Mercado: bancas, caixas e sacas
for i, (n, m) in enumerate(((11, 23), (35, 47), (59, 71))):
    por(campo(n), 12 + i * 2, 18.4); por(campo(m), 13 + i * 2, 18.4)
linha_de(campo, (98, 99), 12, 20.6); linha_de(campo, (112, 113), 14.6, 20.6)
for n, c, l in ((44, 12.1, 20), (20, 12.9, 20), (9, 17, 20), (21, 17, 21), (74, 12, 21.8), (97, 16, 21.8)): por(campo(n), c, l)

# Vizinhança
casa(23, 18, 4, VERMELHO, PEDRA, empena=1, porta=1); casa(25, 21, 3, CINZA, MADEIRA, chamine=1, porta=1)
por(vila(104), 22, 21.3); por(campo(78), 27, 19.8); por(vila(5), 27.3, 18)

# Bosque: a clareira fica livre para o lenhador
clareira = retangulo(31, 5, 5, 4) | retangulo(33, 9, 1, 4)
for l in range(1, 13):
    for c in range(28, 39):
        if (c, l) in clareira or (c + 1, l) in clareira and l % 2: continue
        if (c + l) % 2 == 0 or sorteio.random() < .35:
            # Árvores altas usam duas peças: a copa ocupa o bloco de cima.
            copa, base = sorteio.choice(((vila(4), vila(16)), (campo(3), campo(15)), (None, vila(28)), (None, vila(5)), (None, campo(27))))
            desvio = sorteio.choice((0, .125, -.125))
            if copa and (c, l - 1) not in clareira: por(copa, c + desvio, l - 1)
            por(base if copa is None or (c, l - 1) not in clareira else vila(28), c + desvio, l)
for c, l in ((34.2, 5.2), (34.6, 6.0), (33.8, 6.0)): por(vila(106), c, l)
por(vila(29), 31, 8); por(vila(127), 32, 5.3)

# Lago com cais
lago = (retangulo(30, 19, 8, 9) | retangulo(31, 18, 6, 11)) & retangulo(29, 17, 10, 12)
terreno(lago, agua, BORDAS_DA_AGUA)
for i in range(3):
    x, y = round((29 + i * .9) * LADO), 22 * LADO
    mapa.paste((74, 46, 40, 255), (x, y, x + 15, y + 12))
    for t in range(3): mapa.paste((191, 122, 80, 255), (x + 1 + t * 5, y + 1, x + 4 + t * 5, y + 10))
por(campo(73), 29, 21.1); por(campo(80), 38, 20); por(campo(80), 29.6, 27.4); por(vila(17), 37.4, 27.6)

# Campo de ervas, celeiro e cercas
for i, etapas in enumerate(((16, 18, 17), (28, 30, 29), (40, 42, 41), (52, 54, 53))):
    linha_de(campo, (60, 61, 61, 61, 62), 2, 18 + i)
    for c in range(5): por(campo(etapas[(c + i) % 3]), 2 + c, 18 + i - .12)
linha_de(campo, (93, 94, 95), 7.5, 17); linha_de(campo, (117, 118, 119), 7.5, 18); linha_de(campo, (102, 127, 104), 7.5, 19)
linha_de(vila, (44, 81, 81, 81, 81, 81, 81, 81, 81, 46), 1, 22.4)
for l in range(23, 28): por(vila(56), 1, l + .4); por(vila(58), 10, l + .4)
linha_de(vila, (80, 81, 81, 81, 81, 81, 81, 81, 81, 82), 1, 28)
por(campo(96), 8.6, 23.6); por(campo(97), 8.9, 24.6); linha_de(campo, (110, 111), 2.3, 23.5)

# Muralha e portões
for c in (*range(13, 19), *range(21, 27)):
    por(vila(100), c, 24); por(vila(126), c, 25); por(vila(126), c, 26)
por(vila(99), 13, 24); por(vila(101), 26, 24)
linha_de(vila, (99, 101), 19, 23.98)
linha_de(vila, (113, 114), 19, 25); linha_de(vila, (123, 124), 19, 26)
for c in (17, 21):
    linha_de(vila, (96, 98), c, 23); linha_de(vila, (120, 122), c, 24)
    linha_de(vila, (125, 125), c, 25); linha_de(vila, (126, 126), c, 26)
for c, l in ((13, 27.6), (15, 28), (24, 28), (26, 27.7)): por(vila(28), c, l)


def entardecer(imagem, forca):
    """Aproxima as cores vivas originais da paleta sombria do jogo."""
    nova = imagem.copy()
    pixels = nova.load()
    for x in range(nova.width):
        for y in range(nova.height):
            r, g, b, a = pixels[x, y]
            cinza = (r * 3 + g * 6 + b) / 10
            pixels[x, y] = tuple(min(255, int((cor + (cinza - cor) * .2 * forca) * (1 - (1 - tom) * forca)))
                                 for cor, tom in ((r, .66), (g, .72), (b, .74))) + (a,)
    return nova


def desenhar(linhas, cores):
    imagem = Image.new('RGBA', (len(linhas[0]), len(linhas)))
    for y, linha in enumerate(linhas):
        for x, letra in enumerate(linha):
            if letra in cores: imagem.putpixel((x, y), cores[letra])
    return imagem


CORES = {'k': (63, 38, 49, 255), 'm': (191, 122, 80, 255), 'c': (232, 165, 107, 255), 'a': (110, 232, 240, 255),
         'b': (226, 252, 255, 255), 'p': (138, 155, 178, 255), 'q': (90, 105, 136, 255), 's': (24, 92, 128, 255)}
BARCO = ['................', '.kkkkkkkkkkkkkk.', 'kcccccccccccccck', 'kmkkkkkkkkkkkkmk', 'kmmkmmkmmkmmkmmk', '.kmmmmmmmmmmmmk.', '..kkkkkkkkkkkk..']
CRISTAL = ['...kk...', '..kbak..', '.kbaask.', '.kbaask.', '.kbaask.', '.kbaask.', '..kask..', '...kk...']
VAGONETE = ['.kkkkkkkkkkkk.', 'kakkbakkakkbak', 'kpppppppppppqk', 'kpqqqqqqqqqqqk', 'kpqqqqqqqqqqqk', '.kqqqqqqqqqqk.', '..kkk....kkk..', '..kpk....kpk..', '...k......k...']
PEIXE = ['s..sss..', 'ssssssss', 's..sss..']
DESENHOS = {'barco': BARCO, 'cristal': CRISTAL, 'vagonete': VAGONETE, 'peixe': PEIXE}
FIGURAS = {
    'ovelha': campo(120), 'vaca': campo(121), 'galinha': campo(122), 'camponesa': campo(108), 'fazendeiro': campo(109),
    'maga': ruina(84), 'mineiro': ruina(86), 'lenhador': ruina(87), 'pescador': ruina(85), 'ferreiro': ruina(88),
    'cavaleiro': ruina(96), 'guarda': ruina(97), 'moradora': ruina(99), 'anciao': ruina(100), 'patrulheiro': ruina(112), 'fantasma': ruina(121),
    'entulho-pedra': campo(77), 'entulho-caixa': ruina(82),
    'carroca': vila(57), 'picareta': vila(115), 'machado': vila(127), 'bandeira-1': agua(70), 'bandeira-2': agua(71),
    'estandarte-1': agua(88), 'estandarte-2': agua(89),
}
DESTINO.mkdir(parents=True, exist_ok=True)
entardecer(mapa, 1).convert('RGB').quantize(256, dither=Image.Dither.NONE).save(DESTINO / 'terreno.png', optimize=True)
for nome, figura in (FIGURAS | {n: desenhar(d, CORES) for n, d in DESENHOS.items()}).items():
    entardecer(figura, .45).save(DESTINO / f'{nome}.png', optimize=True)
print(f'Mapa montado em {DESTINO}: {len(FIGURAS) + len(DESENHOS) + 1} imagens.')
