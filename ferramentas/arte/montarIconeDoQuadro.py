"""Desenha o ícone do Quadro de Pedidos: um mural de madeira com três papéis presos.

Uso: python3 ferramentas/arte/montarIconeDoQuadro.py
Desenho próprio do projeto, em 32 x 32, com a paleta dos ícones da Cidade. Requer Pillow.
"""
from pathlib import Path

from PIL import Image, ImageDraw

SAIDA = Path(__file__).resolve().parents[2] / 'aplicativos/jogo/publico/arte/icones/paralaxe/quadro.png'
CONTORNO = (63, 38, 49)
MADEIRA, MADEIRA_CLARA, MADEIRA_ESCURA = (188, 109, 74), (233, 162, 107), (122, 62, 52)
CREME, SOMBRA, OURO, VERMELHO, VERDE = (255, 236, 200), (214, 180, 144), (254, 174, 52), (196, 72, 53), (74, 140, 84)

imagem = Image.new('RGBA', (32, 32))
lapis = ImageDraw.Draw(imagem)


def caixa(x, y, l, a, cor, contorno=None):
    lapis.rectangle((x, y, x + l - 1, y + a - 1), fill=cor, outline=contorno)


for x in (5, 23):  # postes
    caixa(x, 24, 4, 8, MADEIRA_ESCURA, CONTORNO)
for recuo, y in ((6, 1), (3, 3), (0, 5)):  # telhado
    caixa(1 + recuo, y, 30 - 2 * recuo, 3, VERMELHO, CONTORNO)
caixa(2, 7, 28, 19, MADEIRA, CONTORNO)
caixa(3, 8, 26, 1, MADEIRA_CLARA)
for y in (14, 20):
    caixa(3, y, 26, 1, MADEIRA_ESCURA)
for x, y, l, a, pino in ((5, 10, 8, 11, OURO), (14, 11, 7, 12, VERDE), (22, 10, 6, 9, OURO)):  # papéis
    caixa(x, y, l, a, CREME, CONTORNO)
    caixa(x + 1, y + a - 2, l - 2, 1, SOMBRA)
    for linha in range(y + 4, y + a - 2, 2):
        caixa(x + 2, linha, l - 4, 1, MADEIRA_ESCURA)
    caixa(x + l // 2 - 1, y - 1, 2, 2, pino)
imagem.save(SAIDA, optimize=True)
