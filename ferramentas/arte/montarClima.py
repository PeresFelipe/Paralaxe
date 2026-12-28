"""Desenha o clima: quatro ladrilhos que se repetem sem emenda e quatro ícones de 32 x 32.

Uso: python3 ferramentas/arte/montarClima.py
Desenho próprio do projeto, com a paleta dos ícones da Cidade. Requer Pillow.
"""
import random
from pathlib import Path

from PIL import Image, ImageDraw

ARTE = Path(__file__).resolve().parents[2] / 'aplicativos/jogo/publico/arte'
CONTORNO = (63, 38, 49, 255)
AZUL, AZUL_CLARO, AZUL_ESCURO = (79, 143, 186), (164, 221, 219), (57, 90, 135)
CREME, CINZA, CINZA_ESCURO = (255, 236, 200), (190, 200, 196), (128, 146, 148)
OURO, OURO_CLARO, LARANJA = (254, 174, 52), (255, 231, 97), (227, 113, 52)
FOLHA, FOLHA_CLARA = (74, 140, 84), (140, 188, 96)


def ladrilho(nome, largura, altura, desenhar):
    imagem = Image.new('RGBA', (largura, altura))

    def ponto(x, y, cor, alfa):
        imagem.putpixel((x % largura, y % altura), (*cor, alfa))

    desenhar(ponto, random.Random(nome), largura, altura)
    (ARTE / 'clima').mkdir(exist_ok=True)
    imagem.save(ARTE / f'clima/{nome}.png', optimize=True)


def chuva(ponto, acaso, largura, altura):
    for _ in range(38):
        x, y, tamanho = acaso.randrange(largura), acaso.randrange(altura), acaso.choice((5, 7, 9))
        for i in range(tamanho):
            ponto(x - i // 3, y + i, AZUL_CLARO if i > tamanho - 3 else CINZA, 90 + 110 * i // tamanho)


def neblina(ponto, acaso, largura, altura):
    for _ in range(9):
        x, y, tamanho = acaso.randrange(largura), acaso.randrange(8, altura - 8), acaso.randrange(40, 92)
        for linha, recuo in enumerate((12, 4, 0, 3, 14)):
            for i in range(recuo, tamanho - recuo):
                ponto(x + i, y + linha, (224, 232, 226), 66 if linha in (1, 2, 3) else 34)


def vento(ponto, acaso, largura, altura):
    for _ in range(7):
        x, y, tamanho = acaso.randrange(largura), acaso.randrange(altura), acaso.randrange(18, 40)
        for i in range(tamanho):
            ponto(x + i, y - (1 if i > tamanho * .7 else 0), CREME, 40 + 90 * min(i, tamanho - i) // (tamanho // 2 + 1))
    for _ in range(9):
        x, y, cor = acaso.randrange(largura), acaso.randrange(altura), acaso.choice((FOLHA_CLARA, FOLHA, OURO))
        for dx, dy in ((0, 0), (1, 0), (1, 1), (2, 1), (2, 0) if cor == OURO else (0, 1)):
            ponto(x + dx, y + dy, cor, 235)


def sol(ponto, acaso, largura, altura):
    for _ in range(18):
        x, y = acaso.randrange(largura), acaso.randrange(altura)
        ponto(x, y, OURO_CLARO, 220)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if acaso.random() < .35 else ():
            ponto(x + dx, y + dy, OURO_CLARO, 100)


def icone(nome, desenhar):
    imagem = Image.new('RGBA', (32, 32))
    desenhar(ImageDraw.Draw(imagem))
    # O contorno de um ponto segue a silhueta, como nos outros ícones do projeto.
    cheio = {(x, y) for x in range(32) for y in range(32) if imagem.getpixel((x, y))[3]}
    for x in range(32):
        for y in range(32):
            if (x, y) not in cheio and any((x + dx, y + dy) in cheio for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                imagem.putpixel((x, y), CONTORNO)
    imagem.save(ARTE / f'icones/paralaxe/clima-{nome}.png', optimize=True)


def nuvem(lapis, y, clara, media, escura):
    for caixa in ((4, y + 6, 14, y + 15), (9, y, 21, y + 13), (18, y + 5, 27, y + 15)):
        lapis.ellipse(caixa, fill=media)
    lapis.rectangle((8, y + 9, 23, y + 15), fill=media)
    lapis.ellipse((11, y + 1, 18, y + 6), fill=clara)
    lapis.rectangle((8, y + 14, 23, y + 15), fill=escura)


def icone_do_sol(lapis):
    for x, y, l, a in ((15, 1, 2, 4), (15, 27, 2, 4), (1, 15, 4, 2), (27, 15, 4, 2), (5, 5, 3, 3), (24, 5, 3, 3), (5, 24, 3, 3), (24, 24, 3, 3)):
        lapis.rectangle((x, y, x + l - 1, y + a - 1), fill=OURO)
    lapis.ellipse((8, 8, 23, 23), fill=LARANJA)
    lapis.ellipse((8, 8, 22, 21), fill=OURO)
    lapis.ellipse((11, 10, 17, 15), fill=OURO_CLARO)


def icone_da_chuva(lapis):
    nuvem(lapis, 2, CREME, CINZA, CINZA_ESCURO)
    for x, y in ((8, 21), (15, 23), (22, 21)):
        lapis.rectangle((x, y, x + 1, y + 5), fill=AZUL)
        lapis.point((x, y + 4), fill=AZUL_CLARO)


def icone_da_neblina(lapis):
    for x, y, l, cor in ((8, 5, 16, CINZA), (3, 11, 22, CREME), (7, 17, 22, CINZA), (4, 23, 17, CREME)):
        lapis.rounded_rectangle((x, y, x + l, y + 3), 1, fill=cor)
        lapis.rectangle((x + 1, y + 3, x + l - 1, y + 3), fill=CINZA_ESCURO)


def icone_do_vento(lapis):
    for pontos in (((3, 11), (20, 11), (23, 8), (20, 5), (17, 7)), ((3, 17), (26, 17), (29, 20), (26, 24), (23, 22)), ((5, 23), (15, 23), (17, 26), (14, 28))):
        lapis.line(pontos, fill=CREME, width=2)
    lapis.polygon(((7, 4), (11, 3), (12, 6), (8, 7)), fill=FOLHA_CLARA)


ladrilho('chuva', 96, 96, chuva)
ladrilho('neblina', 192, 64, neblina)
ladrilho('vento', 160, 96, vento)
ladrilho('sol', 96, 96, sol)
for nome, desenho in (('sol', icone_do_sol), ('chuva', icone_da_chuva), ('neblina', icone_da_neblina), ('vento', icone_do_vento)):
    icone(nome, desenho)
