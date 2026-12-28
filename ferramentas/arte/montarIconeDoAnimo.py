"""Desenha o ícone do Ânimo: um coração aceso, com uma chama por cima.

Uso: python3 ferramentas/arte/montarIconeDoAnimo.py
Desenho próprio do projeto, em 32 x 32, com a paleta dos ícones da Cidade. Requer Pillow.
"""
from pathlib import Path

from PIL import Image

SAIDA = Path(__file__).resolve().parents[2] / 'aplicativos/jogo/publico/arte/icones/paralaxe/animo.png'
CORES = {'#': (63, 38, 49), 'r': (196, 72, 53), 'R': (228, 104, 78), 'e': (140, 44, 50), 'l': (247, 148, 60), 'o': (254, 174, 52), 'c': (255, 236, 200)}
DESENHO = """
.......##.......
......#l#.......
......#ll#..#...
.....#lol#.#l#..
....#loool#ll#..
..###locool l###
.#RRRlocccolrrr#
#RccRRloccorrrr#
#RcRRRRrorrrrre#
#RRRRRrrrrrrree#
.#RRrrrrrrrree#.
..#Rrrrrrrree#..
...#rrrrrree#...
....#rrrree#....
.....#rree#.....
......####......
""".strip('\n').replace(' ', 'l').split('\n')

imagem = Image.new('RGBA', (16, 16))
for y, linha in enumerate(DESENHO):
    for x, letra in enumerate(linha[:16]):
        if letra in CORES:
            imagem.putpixel((x, y), CORES[letra] + (255,))
imagem.resize((32, 32), Image.Resampling.NEAREST).save(SAIDA, optimize=True)
