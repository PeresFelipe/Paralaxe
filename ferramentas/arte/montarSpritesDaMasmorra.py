"""Monta os sprites, cenários e encontros animados de Dún Liath.

Uso: python3 ferramentas/arte/montarSpritesDaMasmorra.py <pasta-com-os-pacotes>
A pasta é a mesma de montarCenasEmPixel.py: "Tiny Dungeon", "Tiny Town" e "Tiny Farm", de Kenney (CC0).
Requer Pillow e NumPy. A mesma entrada sempre produz as mesmas imagens.

Os corpos dos heróis vêm do Tiny Dungeon; armas, inimigos, poses, objetos e salas são desenhados aqui.
Saídas em publico/arte/masmorra: herois.png, inimigos.png, objetos.png, sala-<tema>.png e encontro-<inimigo>.{gif,png}.
Quadros de cada personagem: 0-3 parado, 4-7 andar, 8 preparo, 9 golpe, 10 e 11 retorno, 12 dano, 13-15 queda.
"""
import math
import random

import numpy as np
from PIL import Image, ImageDraw

import montarCenasEmPixel as base
from montarCenasEmPixel import CIANO, CIANO_CLARO, CONTORNO, CREME, MADEIRA, MADEIRA_CLARA, MADEIRA_ESCURA, NOITE, OURO, PEDRA, PEDRA_CLARA, PEDRA_ESCURA, VERMELHO, Tela, contornar, fogo, ruina

DESTINO = base.RAIZ / 'aplicativos/jogo/publico/arte/masmorra'
FERRUGEM, FERRUGEM_CLARA = (150, 74, 52), (204, 112, 66)
MUSGO, MUSGO_CLARO = (62, 112, 100), (104, 160, 128)
ACO, ACO_CLARO, ACO_ESCURO = (120, 138, 164), (204, 216, 230), (72, 84, 112)
ANGULO = (20, 16, 20, 24, 24, 14, 24, 34, -75, 95, 80, 45, 0, 20, 40, 70)  # graus da arma; 0 aponta para cima
AVANCO = (0, 0, 0, 0, 0, 0, 0, 0, -2, 5, 4, 1, -3, -3, -4, -4)
RESPIRO = (0, 0, 1, 1, 0, -1, 0, -1, 1, 0, 0, 0, 0, 0, 0, 0)


def prancha(l, a):
    i = Image.new('RGBA', (l, a)); return i, ImageDraw.Draw(i)


def ponta(x, y, graus, distancia):
    r = math.radians(graus - 90); return x + math.cos(r) * distancia, y + math.sin(r) * distancia


def haste(d, x, y, graus, de, ate, cor, largura=1):
    d.line((*ponta(x, y, graus, de), *ponta(x, y, graus, ate)), fill=cor, width=largura)


def lamina(d, x, y, graus, de, ate, meia, cor, claro):
    """Lâmina afilada: losango longo com o fio iluminado."""
    a, b = ponta(x, y, graus, de), ponta(x, y, graus, ate)
    l, r = ponta(*a, graus - 90, meia), ponta(*a, graus + 90, meia)
    d.polygon([l, b, r], fill=cor); d.line((*l, *b), fill=claro)


def rastro(i, x, y, raio, de, ate, cor):
    camada = Image.new('RGBA', i.size); d = ImageDraw.Draw(camada)
    d.arc((x - raio, y - raio, x + raio, y + raio), de - 90, ate - 90, fill=cor + (210,), width=2)
    d.arc((x - raio + 2, y - raio + 2, x + raio - 2, y + raio - 2), de - 60, ate - 90, fill=cor + (110,), width=2)
    i.alpha_composite(camada)


def finalizar(i, q, pe):
    """Aplica clarão de dano ou queda a um personagem de costas para o lado do adversário."""
    if q == 12:
        dados = np.array(i); dados[dados[..., 3] > 0, :3] = (255, 240, 226); return Image.fromarray(dados)
    if q >= 13:
        caido = i.rotate((30, 68, 90)[q - 13], Image.Resampling.NEAREST, expand=True)
        caixa = caido.getbbox(); caixa = (caixa[0], caixa[1], min(caixa[2], caixa[0] + i.width), caixa[3]); novo = Image.new('RGBA', i.size)
        novo.alpha_composite(caido.crop(caixa), ((i.width - (caixa[2] - caixa[0])) // 2, pe - (caixa[3] - caixa[1])))
        if q == 15:
            dados = np.array(novo); dados[..., :3] = (dados[..., :3] * .62).astype('uint8'); novo = Image.fromarray(dados)
        return novo
    return i


HEROIS = (('guerreiro', 96, 'espada'), ('cacador', 112, 'arco'), ('mago', 84, 'cajado'), ('acolito', 100, 'maca'), ('ladino', 88, 'adaga'), ('errante', 87, 'lanca'))


CORES_DA_MIRA = {(189, 108, 74): (52, 60, 92), (225, 154, 101): (84, 98, 132), (118, 59, 54): (36, 38, 62), (155, 76, 163): (70, 104, 112), (209, 118, 208): (150, 178, 176)}


def corpo_da_mira():
    """Figura de cabelo comprido de Tiny Dungeon, com cabelo escuro e roupa de viagem."""
    i = ruina(99).copy(); p = i.load()
    for x in range(16):
        for y in range(16): p[x, y] = (*CORES_DA_MIRA.get(p[x, y][:3], p[x, y][:3]), p[x, y][3])
    return i


def heroi(numero, arma, q):
    i, _ = prancha(32, 32); corpo = corpo_da_mira() if numero == 'mira' else ruina(numero)
    y = 14 + RESPIRO[q]; x = 7 + (AVANCO[q] if q < 12 else 0)
    if 4 <= q <= 7:  # passada: a faixa das pernas alterna de lado
        pernas = corpo.crop((0, 12, 16, 16)); corpo = corpo.copy(); corpo.paste((0, 0, 0, 0), (0, 13, 16, 16))
        i.alpha_composite(pernas.crop((0, 1, 16, 4)), (x + (1, 0, -1, 0)[q - 4], 27))
    i.alpha_composite(corpo, (x, y))
    camada, d = prancha(32, 32); mx, my, g = x + 13, y + 11, ANGULO[q]
    if q >= 12: g = 60
    if arma == 'espada':
        haste(d, mx, my, g, -2, 2, MADEIRA, 2); lamina(d, mx, my, g, 2, 13, 1.6, PEDRA, ACO_CLARO)
        d.line((*ponta(*ponta(mx, my, g, 2), g - 90, 2), *ponta(*ponta(mx, my, g, 2), g + 90, 2)), fill=OURO)
    elif arma == 'adaga':
        haste(d, mx, my, g, -1, 2, MADEIRA, 2); lamina(d, mx, my, g, 2, 8, 1.4, PEDRA, ACO_CLARO)
    elif arma == 'lanca':
        haste(d, mx, my, g, -5, 11, MADEIRA, 1); lamina(d, mx, my, g, 10, 15, 1.8, PEDRA, ACO_CLARO)
    elif arma == 'maca':
        haste(d, mx, my, g, -2, 8, MADEIRA, 1); px, py = ponta(mx, my, g, 9); d.ellipse((px - 2, py - 2, px + 2, py + 2), fill=PEDRA); d.point((px - 1, py - 1), fill=ACO_CLARO)
    elif arma == 'cajado':
        haste(d, mx, my, g if q in (8, 9, 10, 11) else 6, -5, 9, MADEIRA, 1); px, py = ponta(mx, my, g if q in (8, 9, 10, 11) else 6, 11)
        r = 3 if q in (8, 9) else 2; d.ellipse((px - r, py - r, px + r, py + r), fill=CIANO); d.point((px, py), fill=CIANO_CLARO)
    else:
        a = 90 if q in (8, 9, 10, 11) else 70; cx, cy = ponta(mx - 2, my, a, 2)
        d.arc((cx - 5, cy - 7, cx + 4, cy + 7), -80, 80, fill=MADEIRA_CLARA, width=1)
        puxa = -4 if q == 8 else 0; d.line((cx + 1, cy - 6, cx + puxa, cy), fill=CREME); d.line((cx + puxa, cy, cx + 1, cy + 6), fill=CREME)
        if q == 8: d.line((cx - 4, cy, cx + 6, cy), fill=ACO_CLARO)
    i.alpha_composite(contornar(camada) if arma != 'arco' else camada)
    if numero == 96 and q < 12:
        e, d = prancha(32, 32); ex = x + (3 if q in (9, 10) else 0); d.polygon([(ex, y + 9), (ex + 5, y + 9), (ex + 5, y + 12), (ex + 2, y + 15), (ex, y + 13)], fill=(58, 104, 148)); d.line((ex + 2, y + 9, ex + 2, y + 14), fill=OURO)
        i.alpha_composite(contornar(e))
    if q == 9 and arma not in ('arco', 'cajado'): rastro(i, mx, my, 12, 0, 100, CREME)
    return finalizar(i, q, 31)


def crubach(q):
    """Emboscador encurvado, de garras longas e capuz rasgado."""
    i, d = prancha(48, 48); b, a, g = RESPIRO[q], -AVANCO[q], ANGULO[q]; x, y = 24 + a, 24 + b
    passo = (0, 0, 0, 0, 2, 0, -2, 0)[q] if q < 8 else 0
    pele, pele_clara, pano, pano_claro = (122, 96, 118), (170, 134, 146), (78, 50, 74), (112, 72, 92)
    d.line((x + 2, y + 13, x + 4 + passo, y + 22), fill=pele, width=3); d.line((x - 3, y + 13, x - 5 - passo, y + 22), fill=pele, width=3)
    d.polygon([(x - 8, y + 4), (x + 4, y - 3), (x + 11, y + 3), (x + 9, y + 16), (x + 4, y + 13), (x, y + 17), (x - 5, y + 14)], fill=pano)
    d.line((x + 4, y - 2, x + 10, y + 4), fill=pano_claro, width=2)
    d.polygon([(x - 14, y + 2), (x - 9, y - 7), (x, y - 8), (x + 3, y - 1), (x - 3, y + 7), (x - 10, y + 7)], fill=pano); d.polygon([(x - 13, y + 2), (x - 9, y - 3), (x - 3, y), (x - 5, y + 6), (x - 10, y + 6)], fill=(36, 22, 36))
    d.line((x - 9, y - 7, x, y - 8), fill=pano_claro); d.rectangle((x - 11, y + 1, x - 10, y + 2), fill=OURO); d.rectangle((x - 7, y + 1, x - 6, y + 2), fill=OURO)
    for ombro, extra in ((x + 5, 12), (x - 2, 0)):  # braços com garras; o ângulo segue a pose
        ang = -(95 + (g - 20) * -.9) - extra; mx, my = ponta(ombro, y + 6, ang, 11); d.line((ombro, y + 6, mx, my), fill=pele, width=3); d.line((ombro, y + 5, mx, my - 1), fill=pele_clara)
        for k in (-28, 0, 28): haste(d, mx, my, ang + k, 0, 6, CREME)
    i = contornar(i)
    if q == 9: rastro(i, x - 8, y + 6, 15, 215, 320, (255, 190, 170))
    return finalizar(i, q, 47)


def tromghiallach(q):
    """Massa de pedra e musgo com mandíbula de ferro."""
    i, d = prancha(48, 48); b, a = RESPIRO[q], -AVANCO[q]; x, y = 25 + a, 22 + b
    p = (0, 0, 0, 0, 2, 0, -2, 0)[q] if q < 8 else 0; couro, claro, escuro = (104, 112, 124), (146, 156, 162), (70, 74, 92)
    for px in (x - 9 + p, x + 6 - p): d.rectangle((px, y + 15, px + 6, y + 24), fill=escuro); d.rectangle((px - 1, y + 22, px + 6, y + 24), fill=couro)
    d.ellipse((x - 16, y - 10, x + 18, y + 21), fill=couro); d.ellipse((x - 9, y - 15, x + 16, y + 6), fill=couro)
    d.arc((x - 9, y - 15, x + 16, y + 8), 190, 300, fill=claro, width=2); d.ellipse((x + 4, y + 4, x + 17, y + 19), fill=escuro)
    for mx, my, l in ((x - 2, y - 14, 9), (x + 8, y - 10, 7), (x + 12, y - 2, 4)): d.rectangle((mx, my, mx + l, my + 2), fill=MUSGO); d.rectangle((mx + 1, my, mx + l - 2, my), fill=MUSGO_CLARO)
    d.rectangle((x - 13, y - 6, x - 3, y - 1), fill=(40, 32, 44)); d.rectangle((x - 12, y - 4, x - 10, y - 2), fill=VERMELHO if q != 8 else OURO); d.rectangle((x - 7, y - 4, x - 5, y - 2), fill=VERMELHO if q != 8 else OURO)
    abre = 4 if q in (8, 9) else 0
    d.polygon([(x - 19, y + 3 + abre), (x - 1, y + 3 + abre), (x, y + 12 + abre), (x - 5, y + 15 + abre), (x - 16, y + 13 + abre)], fill=FERRUGEM); d.line((x - 18, y + 3 + abre, x - 1, y + 3 + abre), fill=FERRUGEM_CLARA, width=2)
    for k in range(4): d.polygon([(x - 18 + k * 5, y + 3 + abre), (x - 15 + k * 5, y + 3 + abre), (x - 17 + k * 5, y - 2 + abre)], fill=CREME)
    if q in (8, 9, 10):  # punhos erguidos e depois no chão
        for k in (0, 7): px, py = ((x - 12 + k, y - 19) if q == 8 else (x - 21 + k, y + 17)); d.line((x + 4, y, px + 3, py + 3), fill=couro, width=4); d.rectangle((px, py, px + 7, py + 6), fill=claro)
    else: d.line((x + 6, y + 2, x + 9, y + 14), fill=claro, width=4); d.rectangle((x + 5, y + 13, x + 12, y + 18), fill=claro)
    i = contornar(i)
    if q == 9:
        d = ImageDraw.Draw(i)
        for k in range(5): d.rectangle((3 + k * 5, 42 - k % 2 * 3, 4 + k * 5, 43 - k % 2 * 3), fill=CREME)
    return finalizar(i, q, 47)


def cosantoir(q):
    """Guardião de armadura gasta, escudo de torre e lança."""
    i, d = prancha(48, 48); b, a, g = RESPIRO[q], -AVANCO[q], ANGULO[q]; x, y = 27 + a, 22 + b
    p = (0, 0, 0, 0, 2, 0, -2, 0)[q] if q < 8 else 0
    d.polygon([(x + 3, y - 6), (x + 12, y + 2), (x + 13, y + 22), (x + 2, y + 20)], fill=(52, 82, 104)); d.line((x + 11, y + 2, x + 12, y + 21), fill=(80, 122, 142))
    for px in (x - 6 + p, x + 2 - p): d.rectangle((px, y + 11, px + 4, y + 24), fill=ACO_ESCURO); d.rectangle((px, y + 17, px + 1, y + 23), fill=ACO); d.rectangle((px - 1, y + 23, px + 4, y + 24), fill=ACO)
    d.rectangle((x - 7, y - 3, x + 7, y + 12), fill=ACO); d.rectangle((x - 7, y - 3, x - 5, y + 11), fill=ACO_CLARO); d.rectangle((x - 7, y + 8, x + 7, y + 10), fill=FERRUGEM); d.ellipse((x + 3, y - 6, x + 11, y + 2), fill=ACO); d.arc((x + 3, y - 6, x + 11, y + 2), 180, 300, fill=ACO_CLARO)
    d.rectangle((x - 6, y - 15, x + 5, y - 4), fill=ACO); d.rectangle((x - 6, y - 15, x - 4, y - 5), fill=ACO_CLARO); d.rectangle((x - 6, y - 10, x + 1, y - 9), fill=(28, 24, 40)); d.point((x - 4, y - 10), fill=CIANO); d.point((x - 1, y - 10), fill=CIANO)
    d.polygon([(x - 1, y - 15), (x + 8, y - 21), (x + 11, y - 14), (x + 5, y - 13)], fill=VERMELHO)
    l, dl = prancha(48, 48); ang = {8: -65, 9: -92, 10: -92, 11: -30}.get(q, 6 + b); recuo = 7 if q == 8 else (-7 if q in (9, 10) else 0)
    ox, oy = ponta(x + (5 if 8 <= q <= 10 else 11), y + 6, ang, -recuo); haste(dl, ox, oy, ang, -9, 20, MADEIRA, 1); lamina(dl, ox, oy, ang, 19, 27, 2.4, ACO, ACO_CLARO); i.alpha_composite(contornar(l))
    e, de = prancha(48, 48); ex = x - 13 + (3 if q in (8, 9, 10) else 0)
    de.polygon([(ex, y - 3), (ex + 10, y - 3), (ex + 10, y + 13), (ex + 5, y + 19), (ex, y + 13)], fill=(66, 96, 116)); de.line((ex, y - 3, ex, y + 13), fill=(120, 160, 172), width=2); de.line((ex, y - 3, ex + 10, y - 3), fill=ACO_CLARO); de.rectangle((ex + 4, y, ex + 6, y + 14), fill=FERRUGEM_CLARA); de.rectangle((ex + 2, y + 5, ex + 8, y + 7), fill=FERRUGEM_CLARA)
    i.alpha_composite(contornar(e)); return finalizar(contornar(i), q, 47)


def fairtheoir(q, fase):
    """O Último Vigia: elmo de um só olho, manto encharcado e martelo de sino. Na segunda fase, a armadura racha."""
    i, d = prancha(48, 48); b, a = RESPIRO[q], -AVANCO[q]; x, y = 28 + a // 2, 20 + b
    luz, luz_clara = ((CIANO, CIANO_CLARO) if fase == 1 else ((236, 70, 56), (255, 190, 120)))
    manto, manto_claro = ((44, 58, 84), (70, 92, 120)) if fase == 1 else ((74, 36, 52), (116, 54, 62))
    onda = (0, 1, 1, 0)[q % 4]
    d.polygon([(x - 11, y - 4), (x + 12, y - 4), (x + 17, y + 24 - onda), (x + 11, y + 27), (x + 6, y + 23 + onda), (x, y + 27), (x - 6, y + 23 + onda), (x - 13, y + 27)], fill=manto)
    d.line((x + 12, y - 2, x + 16, y + 23), fill=manto_claro); d.line((x + 5, y + 6, x + 7, y + 22), fill=manto_claro)
    d.rectangle((x - 9, y - 4, x + 8, y + 12), fill=ACO_ESCURO); d.rectangle((x - 9, y - 4, x - 6, y + 11), fill=ACO); d.rectangle((x - 9, y + 9, x + 8, y + 12), fill=FERRUGEM); d.rectangle((x - 2, y + 9, x + 1, y + 12), fill=OURO)
    for ox in (x - 14, x + 6): d.ellipse((ox, y - 9, ox + 10, y + 1), fill=ACO); d.arc((ox, y - 9, ox + 10, y + 1), 180, 300, fill=ACO_CLARO, width=2); d.polygon([(ox + 3, y - 8), (ox + 5, y - 14), (ox + 7, y - 8)], fill=ACO_CLARO)
    d.polygon([(x - 8, y - 5), (x - 8, y - 15), (x - 1, y - 20), (x + 6, y - 15), (x + 6, y - 5), (x - 1, y - 2)], fill=ACO); d.line((x - 8, y - 6, x - 8, y - 15), fill=ACO_CLARO, width=2); d.line((x - 8, y - 15, x - 1, y - 20), fill=ACO_CLARO)
    r = 4 if q == 8 else 3; d.ellipse((x - 4 - r, y - 12 - r // 2, x - 2 + r, y - 9 + r // 2), fill=(20, 18, 32)); d.rectangle((x - 5, y - 12, x - 2, y - 10), fill=luz); d.rectangle((x - 4, y - 12, x - 4, y - 11), fill=luz_clara)
    if fase == 2:
        d.line((x - 4, y - 3, x, y + 2, x - 2, y + 8), fill=luz, width=1); d.line((x + 3, y - 19, x + 1, y - 14, x + 4, y - 10), fill=luz)
    m, dm = prancha(48, 48); ang = {8: -12, 9: -100, 10: -108, 11: -130}.get(q, -164 + b * 2); ox, oy = (x - 13, y + 4) if q != 8 else (x - 8, y)
    haste(dm, ox, oy, ang, -7, 15, MADEIRA_ESCURA, 2); hx, hy = ponta(ox, oy, ang, 15)
    cantos = [ponta(*ponta(hx, hy, ang, u), ang + 90, v) for u, v in ((-4, -6), (4, -6), (4, 6), (-4, 6))]; dm.polygon(cantos, fill=ACO); dm.line((*cantos[0], *cantos[1]), fill=ACO_CLARO, width=2); dm.line((*ponta(hx, hy, ang + 90, 0), *ponta(hx, hy, ang + 90, 5)), fill=luz)
    i.alpha_composite(contornar(m)); i = contornar(i)
    if q == 9: rastro(i, x - 6, y + 6, 20, 205, 330, luz_clara)
    return finalizar(i, q, 47)


def protetor(q):
    """Criatura ferida que abriga outra menor; nunca ataca."""
    i, d = prancha(48, 48); b = RESPIRO[q % 4]; x, y = 24, 28 + b; pelo, claro = (118, 122, 104), (160, 162, 134)
    d.ellipse((x - 14, y - 6, x + 13, y + 19), fill=pelo); d.ellipse((x - 13, y - 15, x + 3, y + 1), fill=pelo); d.arc((x - 13, y - 15, x + 3, y + 1), 180, 290, fill=claro, width=2); d.arc((x - 13, y - 6, x + 13, y + 18), 260, 350, fill=claro, width=2)
    d.polygon([(x - 11, y - 12), (x - 13, y - 20), (x - 7, y - 14)], fill=pelo); d.polygon([(x - 2, y - 14), (x + 3, y - 20), (x + 2, y - 10)], fill=pelo); d.rectangle((x - 10, y - 7, x - 9, y - 6), fill=OURO); d.rectangle((x - 4, y - 7, x - 3, y - 6), fill=OURO)
    d.line((x + 3, y, x + 10, y + 7), fill=VERMELHO, width=2); d.rectangle((x + 2, y + 9, x + 12, y + 11), fill=CREME)
    d.ellipse((x - 12, y + 6 - b, x, y + 19), fill=(92, 84, 96)); d.rectangle((x - 9, y + 10 - b, x - 8, y + 11 - b), fill=CIANO_CLARO); d.rectangle((x - 5, y + 10 - b, x - 4, y + 11 - b), fill=CIANO_CLARO)
    d.line((x + 8, y + 4, x - 3, y + 17), fill=claro, width=4); return finalizar(contornar(i), q if q >= 12 else 0, 47)


INIMIGOS = (('crubach', crubach), ('tromghiallach', tromghiallach), ('cosantoir', cosantoir), ('fairtheoir-fase1', lambda q: fairtheoir(q, 1)), ('fairtheoir-fase2', lambda q: fairtheoir(q, 2)), ('protetor', protetor))


def frio(p, forca=1.0):
    """Leva os tons quentes do pacote à paleta de pedra molhada da fortaleza."""
    dados = np.array(p).astype(float); cinza = dados[..., :3] @ np.array((.3, .55, .15)); alvo = np.stack((cinza * .62 + 10, cinza * .74 + 14, cinza * .92 + 26), -1)
    dados[..., :3] = dados[..., :3] * (1 - forca) + alvo * forca; return Image.fromarray(np.clip(dados, 0, 255).astype('uint8'))


def objetos():
    """Folha de 16 x 16, oito por linha. A ordem é a de quadrosDosObjetos em fonte/funcionalidades/aventura/masmorra/palco."""
    lista = []
    def novo(): i, d = prancha(16, 16); lista.append(i); return i, d
    lista += [ruina(89), ruina(91)]                                            # 0 baú fechado, 1 aberto
    for q in range(2):                                                        # 2 altar, 3 altar usado
        i, d = novo(); d.rectangle((2, 9, 13, 15), fill=PEDRA); d.rectangle((2, 9, 13, 10), fill=PEDRA_CLARA); d.rectangle((4, 12, 11, 15), fill=PEDRA_ESCURA)
        d.polygon([(8, 0), (11, 4), (8, 8), (5, 4)], fill=CIANO if not q else PEDRA_ESCURA); d.line((8, 1, 6, 4), fill=CIANO_CLARO if not q else PEDRA); lista[-1] = contornar(i)
    for h in (1, 5, 10, 5):                                                   # 4-7 estacas
        i, d = novo(); d.rectangle((1, 12, 14, 15), fill=(30, 28, 42))
        for x in (2, 6, 10): d.rectangle((x + 1, 13, x + 2, 14), fill=(12, 12, 22)); d.polygon([(x, 14), (x + 3, 14), (x + 1.5, 14 - h)], fill=ACO); d.line((x + 1, 13, x + 1, 15 - h), fill=ACO_CLARO)
    lista += [ruina(82), ruina(63), ruina(66)]                                 # 8 barril, 9 estante, 10 baú de couro
    i, d = novo(); d.ellipse((1, 9, 14, 15), fill=(120, 112, 106)); d.rectangle((3, 7, 7, 11), fill=CREME); d.rectangle((4, 9, 4, 9), fill=CONTORNO); d.rectangle((6, 9, 6, 9), fill=CONTORNO); d.line((8, 12, 13, 9), fill=CREME); d.line((2, 13, 7, 13), fill=CREME); lista[-1] = contornar(i)  # 11 ossos
    i, d = novo(); d.rectangle((2, 13, 13, 15), fill=(58, 46, 60)); d.line((3, 14, 8, 11), fill=MADEIRA); d.line((7, 14, 12, 12), fill=MADEIRA_ESCURA); lista[-1] = contornar(i)  # 12 vasculhado
    for aberta in (0, 1):                                                     # 13 porta fechada, 14 aberta
        i, d = novo(); d.rectangle((0, 0, 15, 15), fill=PEDRA_ESCURA); d.rectangle((1, 1, 14, 15), fill=PEDRA); d.rectangle((3, 3, 12, 15), fill=(16, 14, 28))
        if not aberta:
            d.rectangle((3, 3, 12, 15), fill=MADEIRA_ESCURA); d.line((6, 3, 6, 15), fill=MADEIRA); d.line((9, 3, 9, 15), fill=MADEIRA); d.rectangle((3, 6, 12, 6), fill=ACO_ESCURO); d.rectangle((3, 12, 12, 12), fill=ACO_ESCURO); d.rectangle((10, 9, 11, 9), fill=OURO)
        else: d.rectangle((3, 13, 12, 15), fill=(50, 52, 78)); d.rectangle((5, 14, 10, 15), fill=(82, 88, 120))
    i, d = novo(); d.rectangle((0, 0, 15, 15), fill=PEDRA_ESCURA); d.rectangle((1, 1, 14, 15), fill=PEDRA); d.rectangle((3, 3, 12, 15), fill=(16, 14, 28)); [d.line((x, 3, x, 15), fill=FERRUGEM) for x in (4, 7, 10)]; d.rectangle((3, 8, 12, 9), fill=FERRUGEM); d.rectangle((6, 7, 9, 11), fill=OURO)  # 15 trancada
    for t in range(4):                                                        # 16-19 tocha
        c = Tela(16, 16); c.imagem = Image.new('RGBA', (16, 16)); c.lapis = ImageDraw.Draw(c.imagem); c.caixa(7, 9, 2, 6, MADEIRA); c.caixa(6, 8, 4, 2, CONTORNO); fogo(c, 7, 8, t * 3, 7, 8); lista.append(c.imagem)
    i, d = novo(); d.rectangle((1, 7, 9, 8), fill=MADEIRA_CLARA); d.polygon([(9, 5), (15, 7.5), (9, 10)], fill=ACO_CLARO); lista[-1] = contornar(i)  # 20 dardo ou flecha
    i, d = novo(); d.ellipse((4, 4, 11, 11), fill=CIANO); d.ellipse((6, 6, 9, 9), fill=CIANO_CLARO)  # 21 magia
    i, d = novo(); d.polygon([(2, 2), (13, 2), (13, 8), (8, 14), (2, 8)], fill=(58, 104, 148)); d.line((2, 2, 13, 2), fill=CIANO_CLARO); d.line((2, 2, 2, 8), fill=CIANO_CLARO); d.line((7, 4, 7, 11), fill=OURO, width=2); lista[-1] = contornar(i)  # 22 guarda
    lista.append(ruina(60))                                                   # 23 mira do destino
    folha = Image.new('RGBA', (128, 16 * math.ceil(len(lista) / 8)))
    for n, p in enumerate(lista): folha.alpha_composite(p, (n % 8 * 16, n // 8 * 16))
    return folha


TEMAS = ('patio', 'alojamento', 'arquivo', 'galeria', 'arsenal', 'capela', 'bastiao')


def sala(tema):
    """Piso e paredes de 15 x 9 casas. Decoração só nas paredes e nos cantos, que o jogo trata como bloqueados."""
    c = Tela(240, 144, (24, 26, 42)); r = random.Random(TEMAS.index(tema) + 11)
    pisos = {'patio': ((66, 84, 98), (58, 75, 90)), 'alojamento': ((84, 74, 82), (76, 66, 76)), 'arquivo': ((76, 70, 88), (68, 62, 82)), 'galeria': ((72, 78, 98), (64, 70, 90)), 'arsenal': ((82, 80, 90), (74, 72, 84)), 'capela': ((70, 88, 100), (62, 78, 94)), 'bastiao': ((66, 64, 86), (58, 56, 78))}[tema]
    for l in range(9):
        for x in range(-1, 16):
            px, py = x * 16 + (l % 2) * 8, l * 16; cor = r.choice(pisos); c.caixa(px, py, 16, 16, cor); c.caixa(px, py, 16, 1, tuple(v + 14 for v in cor)); c.caixa(px, py + 15, 16, 1, tuple(v - 22 for v in cor)); c.caixa(px + 15, py, 1, 16, tuple(v - 22 for v in cor))
            if r.random() < .2: c.caixa(px + r.randrange(3, 10), py + r.randrange(4, 11), r.randrange(2, 5), 1, tuple(v - 26 for v in cor))
            if r.random() < .1: c.caixa(px + r.randrange(2, 9), py + r.randrange(3, 10), 4, 2, MUSGO); c.caixa(px + 3, py + 4, 2, 1, MUSGO_CLARO)
    if tema in ('patio', 'galeria'):  # poças
        for x, y, l in ((52, 74, 34), (150, 104, 40), (176, 52, 26)): c.lapis.ellipse((x, y, x + l, y + 9), fill=(48, 74, 102)); c.lapis.arc((x + 3, y + 2, x + l - 4, y + 7), 190, 290, fill=(136, 172, 192))
    if tema in ('capela', 'bastiao', 'arquivo'):  # passadeira
        cor, claro = {'capela': ((44, 104, 112), (92, 160, 154)), 'bastiao': ((104, 40, 50), (160, 82, 62)), 'arquivo': ((86, 60, 74), (128, 92, 94))}[tema]
        c.caixa(96, 32, 48, 112, cor); c.caixa(98, 32, 1, 112, claro); c.caixa(141, 32, 1, 112, claro)
        for y in range(36, 144, 12): c.lapis.polygon([(120, y), (124, y + 4), (120, y + 8), (116, y + 4)], fill=claro)
    # Paredes
    for y in (0, 16):
        for x in range(0, 240, 16): c.por(frio(ruina(r.choice((40, 40, 14))), .55), x, y)
    c.caixa(0, 0, 240, 4, (34, 38, 58)); c.caixa(0, 31, 240, 1, CONTORNO)
    camada = Image.new('RGBA', c.imagem.size); ImageDraw.Draw(camada).rectangle((0, 32, 239, 36), fill=(8, 8, 20, 96)); c.imagem.alpha_composite(camada)
    for x in (0, 232): c.caixa(x, 0, 8, 144, (40, 45, 66)); c.caixa(x + (6 if not x else 0), 0, 2, 144, (78, 90, 116))
    c.caixa(0, 136, 240, 8, (40, 45, 66)); c.caixa(0, 136, 240, 2, (78, 90, 116)); c.caixa(104, 136, 32, 8, (16, 14, 28)); c.caixa(104, 136, 32, 2, (52, 58, 82))
    for x in (20, 204): c.por(frio(ruina({'capela': 32, 'bastiao': 19, 'arquivo': 28}.get(tema, 28)), .3), x, 8)
    if tema == 'patio':
        c.caixa(28 + 16, 6, 28, 18, (70, 96, 120), CONTORNO); c.caixa(45, 18, 26, 5, (44, 80, 104)); c.caixa(168, 6, 28, 18, (70, 96, 120), CONTORNO); c.caixa(169, 18, 26, 5, (44, 80, 104))
        for x in (54, 64, 178, 188): c.caixa(x, 6, 2, 18, FERRUGEM)
    if tema == 'bastiao':
        for x in (48, 176): c.caixa(x, 4, 16, 24, (116, 42, 50), CONTORNO); c.lapis.polygon([(x, 28), (x + 8, 22), (x + 15, 28)], fill=(60, 66, 90)); c.caixa(x + 5, 10, 6, 6, OURO); c.caixa(x + 7, 12, 2, 2, NOITE)
    cantos = {'patio': (66, 82), 'alojamento': (72, 82), 'arquivo': (63, 75), 'galeria': (65, 64), 'arsenal': (74, 63), 'capela': (64, 65), 'bastiao': (65, 65)}[tema]
    for n, (x, y) in enumerate(((16, 32), (208, 32), (16, 118), (208, 118))): c.por(ruina(cantos[n % 2]), x, y)
    if tema == 'arsenal':
        for k, n in enumerate((104, 118, 106, 119)): c.por(ruina(n), (44, 60, 164, 180)[k], 8)
    if tema == 'arquivo':
        for x in (44, 60, 164, 180): c.por(ruina(63), x, 14)
    if tema == 'alojamento':
        for x in (46, 168): c.caixa(x, 14, 26, 12, MADEIRA, CONTORNO); c.caixa(x + 1, 15, 7, 9, CREME); c.caixa(x + 9, 15, 15, 9, (96, 60, 72))
    frio_ = {'patio': (.78, .9, 1.02), 'capela': (.74, .92, 1.0)}.get(tema, (.7, .7, .86))
    return c.iluminar(frio_, [(38, 20, 74, (.5, .3, .1)), (202, 20, 74, (.5, .3, .1)), (120, 84, 96, (.24, .24, .24))], 6)


def tocha_na_parede(c, x, y, t): c.caixa(x - 1, y, 3, 8, MADEIRA); c.caixa(x - 2, y - 1, 5, 2, CONTORNO); fogo(c, x, y - 1, t + x, 8, 10)


def encontro(tema, desenhar, chuva=False):
    """Cartaz 16:9 do inimigo em sua sala, ampliado oito vezes: 1920 x 1080."""
    fundo = sala(tema).crop((0, 0, 240, 135)).convert('RGBA'); quadros = []
    for t in range(12):
        c = Tela(240, 135); c.imagem.paste(fundo, (0, 0)); c.lapis = ImageDraw.Draw(c.imagem)
        for x in (38, 202): tocha_na_parede(c, x, 14, t)
        sprite = desenhar((0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3)[t]).resize((96, 96), Image.Resampling.NEAREST)
        camada = Image.new('RGBA', (240, 135)); ImageDraw.Draw(camada).ellipse((78, 110, 166, 126), fill=(6, 6, 16, 130)); c.imagem.alpha_composite(camada); c.imagem.alpha_composite(sprite, (72, 26))
        for k in range(14):  # cinzas ou chuva
            x, y = (k * 53 + 17) % 240, (k * 37 - t * (135 / 12) * (1 if not chuva else -2)) % 135
            c.ponto(x, y, (222, 138, 82) if not chuva else (150, 184, 206), 1, 1 if not chuva else 5)
        quadros.append(c.iluminar((.62, .62, .74), [(38, 18, 70 + (t // 2 % 2) * 4, (.6, .36, .12)), (202, 18, 70 + ((t + 3) // 2 % 2) * 4, (.6, .36, .12)), (120, 74, 84, (.55, .52, .5))], 6))
    return quadros


def folha(lista, lado):
    f = Image.new('RGBA', (lado * 16, lado * len(lista)))
    for l, desenhar in enumerate(lista):
        for q in range(16): f.alpha_composite(desenhar(q), (q * lado, l * lado))
    return f


if __name__ == '__main__':
    DESTINO.mkdir(parents=True, exist_ok=True)
    folha([lambda q, n=n, a=a: heroi(n, a, q) for _, n, a in (*HEROIS, ('mira', 'mira', 'arco'))], 32).save(DESTINO / 'herois.png', optimize=True)
    folha([d for _, d in INIMIGOS], 48).save(DESTINO / 'inimigos.png', optimize=True)
    objetos().save(DESTINO / 'objetos.png', optimize=True)
    for tema in TEMAS: sala(tema).save(DESTINO / f'sala-{tema}.png', optimize=True)
    for nome, tema, chuva in (('crubach', 'galeria', True), ('tromghiallach', 'galeria', False), ('cosantoir', 'bastiao', False), ('fairtheoir', 'bastiao', False)):
        base.salvar(f'encontro-{nome}', encontro(tema, dict(INIMIGOS).get(nome) or dict(INIMIGOS)['fairtheoir-fase1'], chuva), 8, DESTINO)
