"""Monta os inimigos, as salas e os encontros animados de Cill Bháite, o Mosteiro Alagado.

Uso: python3 ferramentas/arte/montarSpritesDoMosteiro.py <pasta-com-os-pacotes>
A pasta e as poses de cada personagem são as de montarSpritesDaMasmorra.py; a mesma entrada produz as mesmas imagens.
Inimigos e chefe são desenhados aqui. Só paredes e mobília das salas vêm do "Tiny Dungeon", de Kenney (CC0).

Saídas em publico/arte/masmorra: inimigos-mosteiro.png, agua.png, comporta.png, sala-<tema>.png e encontro-<inimigo>.{gif,png}.
Em publico/arte/cenas-em-pixel: cill-bhaite.{gif,png}, a entrada do mosteiro.
"""
import math
import random

from PIL import Image, ImageDraw

import montarCenasEmPixel as base
import montarSpritesDaMasmorra as forte
from montarCenasEmPixel import CIANO, CIANO_CLARO, CONTORNO, CREME, MADEIRA, MADEIRA_CLARA, MADEIRA_ESCURA, OURO, PEDRA, PEDRA_CLARA, PEDRA_ESCURA, Tela, contornar, ruina
from montarSpritesDaMasmorra import ACO, ACO_CLARO, ACO_ESCURO, ANGULO, AVANCO, MUSGO, MUSGO_CLARO, RESPIRO, finalizar, frio, haste, ponta, prancha, rastro

BRONZE, BRONZE_CLARO, BRONZE_ESCURO = (168, 112, 56), (232, 180, 96), (104, 66, 48)
VERDETE, VERDETE_CLARO = (62, 128, 116), (120, 190, 164)
VENENO, VENENO_CLARO = (120, 176, 62), (204, 232, 120)
GELO, GELO_CLARO, GELO_ESCURO = (112, 176, 214), (222, 246, 255), (62, 104, 156)
PASSO = (0, 0, 0, 0, 2, 0, -2, 0)


def passo(q): return PASSO[q] if q < 8 else 0


def baite(q):
    """O Afogado: hábito encharcado, algas nos ombros e uma lanterna submersa no lugar do rosto."""
    i, d = prancha(48, 48); b, a, g = RESPIRO[q], -AVANCO[q], ANGULO[q]; x, y = 25 + a, 21 + b; p = passo(q)
    pano, claro, escuro = (52, 78, 92), (84, 118, 128), (32, 50, 66)
    d.polygon([(x - 8, y), (x + 8, y), (x + 13, y + 24 - p // 2), (x + 8, y + 26), (x + 4, y + 23), (x, y + 26), (x - 5, y + 23), (x - 11, y + 26)], fill=pano)
    d.line((x + 7, y + 4, x + 11, y + 23), fill=claro); d.line((x - 1, y + 9, x - 3, y + 22), fill=escuro, width=2); d.line((x + 4, y + 8, x + 5, y + 21), fill=escuro)
    d.rectangle((x - 8, y + 10, x + 9, y + 12), fill=(142, 118, 84)); d.line((x + 2, y + 12, x + 1 + p // 2, y + 19), fill=(182, 156, 112), width=2)
    d.polygon([(x - 9, y + 3), (x - 9, y - 9), (x - 3, y - 16), (x + 5, y - 15), (x + 9, y - 7), (x + 9, y + 3)], fill=pano); d.line((x - 3, y - 16, x + 5, y - 15, x + 9, y - 7), fill=claro)
    d.polygon([(x - 8, y + 1), (x - 8, y - 7), (x - 3, y - 12), (x + 3, y - 8), (x + 3, y + 1)], fill=(12, 20, 32))
    brilho = CREME if q == 8 else VERDETE_CLARO; d.rectangle((x - 6, y - 5, x - 5, y - 4), fill=brilho); d.rectangle((x - 1, y - 5, x, y - 4), fill=brilho); d.point((x - 4, y - 1), fill=VERDETE)
    for ax, ay, n in ((x - 8, y + 2, 7), (x + 3, y + 1, 9), (x + 9, y + 2, 6), (x - 3, y - 14, 4)):  # algas
        d.line((ax, ay, ax + (q % 4) // 2, ay + n), fill=MUSGO, width=2); d.point((ax, ay + 1), fill=MUSGO_CLARO)
    m, dm = prancha(48, 48); ang = {8: -20, 9: -95, 10: -105, 11: -120}.get(q, -150 + b * 2); ox, oy = x - 7, y + 6
    dm.line((x + 2, y + 5, ox, oy), fill=claro, width=4); haste(dm, ox, oy, ang, -6, 15, MADEIRA_ESCURA, 2)  # âncora de mão
    px, py = ponta(ox, oy, ang, 15); dm.line((*ponta(px, py, ang - 90, 6), *ponta(px, py, ang + 90, 6)), fill=ACO, width=3)
    for lado in (-90, 90): qx, qy = ponta(px, py, ang + lado, 6); dm.line((qx, qy, *ponta(qx, qy, ang + 180, 4)), fill=ACO_CLARO, width=2)
    i.alpha_composite(contornar(m)); i = contornar(i)
    if q % 4 in (1, 2) and q < 8: ImageDraw.Draw(i).point((x - 10, y + 22 + q % 4), fill=CIANO_CLARO)
    if q == 9: rastro(i, x - 6, y + 7, 18, 210, 325, CIANO_CLARO)
    return finalizar(i, q, 47)


def siocan(q):
    """Espírito de geada: lascas de gelo em volta de um núcleo claro, flutuando sobre a água."""
    i, d = prancha(48, 48); b, a = (0, -1, -2, -1)[q % 4] if q < 12 else 0, -AVANCO[q]; x, y = 24 + a, 21 + b
    abre = 4 if q == 8 else (-1 if q == 9 else 0)
    d.polygon([(x - 7, y + 6), (x + 7, y + 6), (x + 3, y + 15), (x + 1, y + 24), (x - 2, y + 15)], fill=GELO_ESCURO); d.line((x - 4, y + 7, x - 1, y + 16), fill=GELO)
    for dx, dy, ang, n in ((-9, 1, -58, 13), (9, 1, 58, 13), (-7, -6, -34, 14), (7, -6, 34, 14)):  # asas de lascas
        cx, cy = x + dx + (abre if dx > 0 else -abre), y + dy; bx, by = ponta(cx, cy, ang, n); l, r = ponta(cx, cy, ang - 90, 3), ponta(cx, cy, ang + 90, 3); d.polygon([l, (bx, by), r], fill=GELO); d.line((*l, bx, by), fill=GELO_CLARO)
    d.polygon([(x, y - 17), (x + 8, y - 7), (x + 9, y + 3), (x, y + 11), (x - 9, y + 3), (x - 8, y - 7)], fill=GELO); d.polygon([(x, y - 17), (x, y + 11), (x - 9, y + 3), (x - 8, y - 7)], fill=(156, 212, 238))
    d.line((x, y - 17, x - 8, y - 7), fill=GELO_CLARO, width=2); d.line((x - 8, y - 7, x - 9, y + 3), fill=GELO_CLARO)
    d.polygon([(x - 7, y - 5), (x - 2, y - 3), (x - 6, y - 1)], fill=(18, 36, 74)); d.polygon([(x + 5, y - 5), (x + 1, y - 3), (x + 4, y - 1)], fill=(18, 36, 74))
    if q in (8, 9): d.rectangle((x - 4, y + 2, x + 1, y + 4 + (q == 9)), fill=(18, 36, 74))
    i = contornar(i); d = ImageDraw.Draw(i)
    if q < 12:
        for k in range(4): d.rectangle(((x - 16 + k * 10 + q * 3 % 5) % 47, (y + 16 - (q * 2 + k * 5) % 13), (x - 16 + k * 10 + q * 3 % 5) % 47, (y + 16 - (q * 2 + k * 5) % 13)), fill=GELO_CLARO)
    if q == 9:
        for k in range(3): d.polygon([(x - 13 - k * 4, y - 5 + k * 6), (x - 22 - k, y - 3 + k * 6), (x - 13 - k * 4, y - 2 + k * 6)], fill=GELO_CLARO)
    return finalizar(i, q, 47)


def eascann(q):
    """Enguia de claustro: corpo em laço, barbatana de veneno e boca cheia de agulhas."""
    i, d = prancha(48, 48); b, a = RESPIRO[q], -AVANCO[q]; x, y = 24 + a, 22 + b; onda = (0, 1, 2, 1)[q % 4]
    corpo, claro, ventre = (54, 92, 84), (98, 146, 112), (186, 190, 128)
    pontos = [(x + 19, y + 13 - onda), (x + 14, y + 20), (x + 5, y + 21), (x - 4, y + 19), (x - 4, y + 12), (x + 5, y + 10), (x + 9, y + 3), (x + 5, y - 5)]
    if q in (9, 10): pontos[-2:] = [(x + 5, y + 2), (x - 3, y)]
    for (x1, y1), (x2, y2), l in zip(pontos, pontos[1:], (4, 7, 9, 10, 10, 10, 9)):
        d.line((x1, y1, x2, y2), fill=corpo, width=l); d.ellipse((x2 - l / 2, y2 - l / 2, x2 + l / 2, y2 + l / 2), fill=corpo)
    for (x1, y1), (x2, y2) in zip(pontos[1:5], pontos[2:6]): d.line((x1, y1 + 2, x2, y2 + 2), fill=ventre)
    for k, (fx, fy) in enumerate(((x + 13, y + 15), (x + 13, y + 1), (x + 11, y - 7), (x + 17, y + 11))): d.polygon([(fx - 3, fy + 3), (fx + 4, fy - 4 - (k + q) % 2), (fx + 3, fy + 4)], fill=VENENO); d.point((fx + 2, fy - 2), fill=VENENO_CLARO)
    cx, cy = (x + 1, y - 9) if q not in (9, 10) else (x - 7, y); boca = 5 if q in (8, 9) else 2
    d.polygon([(cx + 9, cy - 5), (cx - 3, cy - 7), (cx - 14, cy - 1 - boca // 2), (cx - 3, cy + 1), (cx + 8, cy + 5)], fill=corpo); d.line((cx + 8, cy - 5, cx - 3, cy - 7, cx - 13, cy - 2 - boca // 2), fill=claro)
    d.polygon([(cx + 6, cy + 2), (cx - 2, cy + 2), (cx - 12, cy + 2 + boca), (cx - 3, cy + 6 + boca // 2), (cx + 6, cy + 6)], fill=claro); d.polygon([(cx - 1, cy), (cx - 13, cy - boca // 2), (cx - 11, cy + 2 + boca), (cx - 1, cy + 3)], fill=(74, 22, 40))
    for k in range(4): d.line((cx - 11 + k * 3, cy - boca // 2, cx - 11 + k * 3, cy + 1 - boca // 2 + 1), fill=CREME); d.point((cx - 10 + k * 3, cy + 1 + boca), fill=CREME)
    d.rectangle((cx - 3, cy - 5, cx - 1, cy - 3), fill=OURO); d.point((cx - 3, cy - 4), fill=CONTORNO)
    i = contornar(i); d = ImageDraw.Draw(i)
    if q in (8, 9, 10):
        for k in range(4): px, py = cx - 15 - k * 2 * (q - 8), cy + 4 + k * 3; d.rectangle((px, py, px + 1, py + 1), fill=VENENO_CLARO if k % 2 else VENENO)
    return finalizar(i, q, 47)


def maor(q):
    """Guardião das comportas: placas de bronze azinhavrado, roda da comporta como escudo e gancho de barqueiro."""
    i, d = prancha(48, 48); b, a = RESPIRO[q], -AVANCO[q]; x, y = 27 + a, 20 + b; p = passo(q)
    for px in (x - 8 + p, x + 3 - p): d.rectangle((px, y + 13, px + 6, y + 26), fill=BRONZE_ESCURO); d.rectangle((px, y + 19, px + 2, y + 25), fill=BRONZE); d.rectangle((px - 1, y + 24, px + 6, y + 26), fill=VERDETE)
    d.polygon([(x - 11, y - 3), (x + 11, y - 3), (x + 12, y + 9), (x + 8, y + 16), (x - 8, y + 16), (x - 11, y + 9)], fill=VERDETE); d.rectangle((x - 10, y - 2, x - 7, y + 9), fill=VERDETE_CLARO); d.rectangle((x - 10, y + 10, x + 10, y + 13), fill=BRONZE); d.line((x - 10, y + 10, x + 10, y + 10), fill=BRONZE_CLARO)
    for k in range(3): d.rectangle((x - 3 + k * 5, y + 1 + k % 2 * 4, x - 2 + k * 5, y + 2 + k % 2 * 4), fill=BRONZE_CLARO)
    d.ellipse((x + 4, y - 9, x + 17, y + 4), fill=BRONZE); d.arc((x + 4, y - 9, x + 17, y + 4), 180, 310, fill=BRONZE_CLARO, width=2); d.line((x + 13, y + 3, x + 15, y + 12), fill=VERDETE, width=5)
    d.ellipse((x - 8, y - 18, x + 8, y - 1), fill=BRONZE); d.arc((x - 8, y - 18, x + 8, y - 1), 170, 290, fill=BRONZE_CLARO, width=2); d.rectangle((x - 9, y - 4, x + 8, y - 1), fill=BRONZE_ESCURO)  # elmo de mergulho
    d.ellipse((x - 8, y - 13, x + 1, y - 5), fill=BRONZE_ESCURO); d.ellipse((x - 7, y - 12, x, y - 6), fill=(20, 48, 66)); d.rectangle((x - 5, y - 10, x - 3, y - 9), fill=OURO if q == 8 else CIANO_CLARO); d.rectangle((x + 4, y - 12, x + 6, y - 8), fill=(20, 48, 66)); d.rectangle((x - 1, y - 21, x + 1, y - 18), fill=VERDETE)
    l, dl = prancha(48, 48); ang = {8: -35, 9: -92, 10: -96, 11: -50}.get(q, 8 + b); recuo = 6 if q == 8 else (-6 if q in (9, 10) else 0); ox, oy = ponta(x + (6 if 8 <= q <= 10 else 14), y + 7, ang, -recuo)
    haste(dl, ox, oy, ang, -12, 20, MADEIRA, 2); px, py = ponta(ox, oy, ang, 20); dl.line((px, py, *ponta(px, py, ang, 5)), fill=ACO_CLARO, width=2); cx, cy = ponta(px, py, ang - 90, 4); dl.line((px, py, cx, cy, *ponta(cx, cy, ang + 180, 4)), fill=ACO, width=2); i.alpha_composite(contornar(l))
    e, de = prancha(48, 48); ex, ey = x - 10 + (3 if q in (8, 9, 10) else 0), y + 8; gira = q * 11 if q < 8 else 20
    de.ellipse((ex - 9, ey - 9, ex + 9, ey + 9), outline=BRONZE, width=3); de.arc((ex - 9, ey - 9, ex + 9, ey + 9), 170, 300, fill=BRONZE_CLARO, width=1)
    for k in range(0, 180, 45): de.line((*ponta(ex, ey, gira + k, 7), *ponta(ex, ey, gira + k + 180, 7)), fill=BRONZE_ESCURO if k % 90 else BRONZE, width=2)
    for k in range(0, 360, 90): hx, hy = ponta(ex, ey, gira + k, 10); de.rectangle((hx - 1, hy - 1, hx + 1, hy + 1), fill=BRONZE_CLARO)
    de.ellipse((ex - 3, ey - 3, ex + 3, ey + 3), fill=VERDETE); de.point((ex - 1, ey - 1), fill=VERDETE_CLARO)
    i.alpha_composite(contornar(e)); return finalizar(contornar(i), q, 47)


def sino(d, x, y, inclina, luz, largura=8):
    """Sino de bronze com a boca para baixo; a inclinação desloca a boca."""
    d.polygon([(x - 3, y - 9), (x + 3, y - 9), (x + largura - 3 + inclina, y + 1), (x + largura + inclina, y + 6), (x - largura + inclina, y + 6), (x - largura + 3 + inclina, y + 1)], fill=BRONZE)
    d.line((x - 3, y - 9, x - largura + 3 + inclina, y + 1, x - largura + inclina, y + 5), fill=BRONZE_CLARO, width=2); d.rectangle((x - largura + inclina, y + 5, x + largura + inclina, y + 6), fill=BRONZE_ESCURO); d.line((x - 5 + inclina // 2, y - 1, x + 5 + inclina // 2, y - 1), fill=BRONZE_ESCURO)
    d.rectangle((x - 1, y - 11, x + 1, y - 9), fill=BRONZE_ESCURO); d.ellipse((x - 2 - inclina // 2 + inclina, y + 5, x + 2 - inclina // 2 + inclina, y + 9), fill=luz)


def clogaire(q, fase):
    """An Clogaire, o Sineiro: sem rosto sob o capuz, carrega nas costas o sino e golpeia com o badalo na corrente."""
    i, d = prancha(48, 48); b, a = RESPIRO[q], -AVANCO[q]; x, y = 27 + a // 2, 22 + b
    luz, luz_clara = (CIANO, CIANO_CLARO) if fase == 1 else (VENENO, VENENO_CLARO); manto, claro, escuro = ((60, 54, 78), (96, 88, 116), (38, 34, 54)) if fase == 1 else ((44, 60, 62), (82, 108, 98), (26, 38, 42)); o = (0, 1, 1, 0)[q % 4]
    badala = {8: 5, 9: -5, 10: -3, 11: 2}.get(q, (0, 1, 0, -1)[q % 4] * fase)
    d.rectangle((x + 4, y - 20, x + 6, y + 8), fill=MADEIRA_ESCURA); d.line((x + 2, y - 20, x + 17, y - 20), fill=MADEIRA, width=3); d.line((x + 2, y - 21, x + 17, y - 21), fill=MADEIRA_CLARA)
    s, ds = prancha(48, 48); sino(ds, x + 11, y - 8, badala, luz_clara if q in (8, 9) else luz); i.alpha_composite(contornar(s))
    d.polygon([(x - 10, y - 2), (x + 8, y - 2), (x + 14, y + 23 - o), (x + 9, y + 25), (x + 4, y + 21 + o), (x - 1, y + 25), (x - 6, y + 21 + o), (x - 14, y + 25)], fill=manto)
    d.line((x + 8, y, x + 13, y + 22), fill=claro); d.line((x - 2, y + 9, x - 4, y + 22), fill=escuro, width=2); d.line((x + 4, y + 8, x + 6, y + 20), fill=escuro)
    d.polygon([(x - 5, y + 2), (x + 1, y + 2), (x, y + 23), (x - 6, y + 23)], fill=(132, 112, 82) if fase == 1 else (92, 112, 78)); d.line((x - 4, y + 7, x, y + 7), fill=OURO); d.line((x - 2, y + 4, x - 3, y + 14), fill=OURO)
    d.polygon([(x - 13, y + 3), (x - 9, y - 12), (x - 1, y - 19), (x + 6, y - 12), (x + 9, y + 3)], fill=manto); d.line((x - 13, y + 2, x - 9, y - 12, x - 1, y - 19), fill=claro, width=2)
    d.polygon([(x - 9, y), (x - 7, y - 9), (x - 2, y - 13), (x + 3, y - 8), (x + 4, y)], fill=(10, 12, 24)); r = 1 if q != 8 else 2
    for ox in (x - 5, x + 1): d.rectangle((ox - r + 1, y - 7, ox + r - 1, y - 6 + r - 1), fill=luz_clara if q == 8 else luz)
    if fase == 2:  # sino rachado: água verde escorre do manto
        d.line((x + 12, y - 14, x + 15, y - 9, x + 12, y - 4), fill=CONTORNO); [d.line((x - 11 + k * 7, y + 12 + k % 2 * 3, x - 11 + k * 7, y + 18 + (k + q) % 3), fill=VENENO_CLARO if k % 2 else VENENO) for k in range(4)]
    m, dm = prancha(48, 48); ox, oy = x - 11, y + 7; dm.line((x - 7, y + 3, ox, oy), fill=claro, width=5); dm.rectangle((ox - 2, oy - 2, ox + 1, oy + 1), fill=(196, 184, 160))
    ang = {8: 20, 9: -98, 10: -120, 11: -150}.get(q, -178 + (0, 7, 0, -7)[q % 4]); n = {8: 15, 9: 8, 10: 9}.get(q, 11)
    for k in range(2, n, 3): cx, cy = ponta(ox, oy, ang, k); dm.rectangle((cx - 1, cy - 1, cx, cy), fill=ACO_CLARO if k % 2 else ACO)
    cx, cy = ponta(ox, oy, ang, n); dm.ellipse((cx - 4, cy - 4, cx + 4, cy + 4), fill=BRONZE); dm.arc((cx - 4, cy - 4, cx + 4, cy + 4), 170, 300, fill=BRONZE_CLARO, width=2); dm.point((cx + 1, cy + 1), fill=luz)
    i.alpha_composite(contornar(m)); i = contornar(i)
    if q in (8, 9):  # ondas do sino
        d = ImageDraw.Draw(i)
        for raio in ((11,), (11, 14))[q - 8]: d.arc((x + 13 - raio, y - 8 - raio, x + 13 + raio, y - 8 + raio), 285, 350, fill=luz_clara)
    if q == 9: rastro(i, x - 9, y + 5, 19, 215, 325, luz_clara)
    return finalizar(i, q, 47)


INIMIGOS = (('baite', baite), ('siocan', siocan), ('eascann', eascann), ('maor', maor), ('clogaire-fase1', lambda q: clogaire(q, 1)), ('clogaire-fase2', lambda q: clogaire(q, 2)))
TEMAS = ('claustro', 'scriptorium', 'cripta', 'nave', 'campanario')


def sala(tema):
    """Piso e paredes de 15 x 9 casas, nas mesmas medidas das salas de Dún Liath. Decoração só nas paredes e nos cantos."""
    c = Tela(240, 144, (18, 28, 40)); r = random.Random(TEMAS.index(tema) + 41); d = c.lapis
    pisos = {'claustro': ((74, 98, 96), (66, 90, 90)), 'scriptorium': ((96, 84, 74), (88, 76, 68)), 'cripta': ((62, 74, 96), (54, 66, 88)), 'nave': ((82, 92, 104), (74, 84, 98)), 'campanario': ((84, 78, 70), (76, 70, 66))}[tema]
    lado = 24 if tema == 'nave' else 16
    for l in range(10):
        for k in range(-1, 16):
            px, py = k * lado + (l % 2) * (lado // 2), l * 16; cor = r.choice(pisos)
            c.caixa(px, py, lado, 16, cor); c.caixa(px, py, lado, 1, tuple(v + 13 for v in cor)); c.caixa(px, py + 15, lado, 1, tuple(v - 20 for v in cor)); c.caixa(px + lado - 1, py, 1, 16, tuple(v - 20 for v in cor))
            if r.random() < .25: c.caixa(px + r.randrange(2, 9), py + r.randrange(3, 11), r.randrange(2, 6), 1, tuple(v - 24 for v in cor))
            if r.random() < .16: c.caixa(px + r.randrange(2, 9), py + r.randrange(3, 10), 5, 2, MUSGO); c.caixa(px + 4, py + 4, 2, 1, MUSGO_CLARO)
    if tema in ('nave', 'scriptorium', 'campanario'):  # passadeira puída
        cor, claro = {'nave': ((48, 74, 112), (96, 136, 168)), 'scriptorium': ((112, 58, 52), (170, 108, 80)), 'campanario': ((92, 78, 48), (168, 134, 72))}[tema]
        for y in range(32, 144, 4): borda = r.choice((0, 0, 1, 2)); c.caixa(98 + borda, y, 44 - borda * 2, 4, cor)
        c.caixa(101, 32, 1, 112, claro); c.caixa(138, 32, 1, 112, claro)
        for y in range(40, 144, 16): d.ellipse((117, y, 123, y + 6), outline=claro)
    for y in (0, 16):
        for x in range(0, 240, 16): c.por(frio(ruina(r.choice((40, 40, 14))), .7), x, y)
    c.caixa(0, 0, 240, 4, (28, 40, 56)); c.caixa(0, 31, 240, 1, CONTORNO)
    camada = Image.new('RGBA', c.imagem.size); ImageDraw.Draw(camada).rectangle((0, 32, 239, 36), fill=(8, 8, 20, 96)); c.imagem.alpha_composite(camada)
    for x in (0, 232): c.caixa(x, 0, 8, 144, (34, 50, 66)); c.caixa(x + (6 if not x else 0), 0, 2, 144, (72, 100, 116))
    c.caixa(0, 136, 240, 8, (34, 50, 66)); c.caixa(0, 136, 240, 2, (72, 100, 116)); c.caixa(104, 136, 32, 8, (14, 16, 28)); c.caixa(104, 136, 32, 2, (48, 64, 82))
    # Marca da cheia: a água deixou uma faixa clara e limo em todas as paredes.
    c.caixa(8, 22, 224, 1, (120, 150, 140)); [c.caixa(x, 23 + r.randrange(0, 2), r.randrange(3, 9), r.randrange(2, 6), MUSGO) for x in range(10, 226, 11)]
    if tema == 'claustro':  # arcos com chuva ao fundo
        for x in (44, 72, 146, 174): d.pieslice((x, 2, x + 20, 26), 180, 360, fill=(98, 140, 158)); c.caixa(x, 13, 21, 13, (98, 140, 158)); c.caixa(x, 20, 21, 6, (54, 96, 112)); d.arc((x, 2, x + 20, 26), 180, 360, fill=PEDRA_CLARA); [d.line((x + 4 + k * 5, 8 + k * 2, x + 3 + k * 5, 13 + k * 2), fill=(170, 204, 214)) for k in range(3)]
    if tema == 'scriptorium':
        for x in (44, 60, 164, 180): c.por(ruina(63), x, 14)
        for x in (78, 146): c.caixa(x, 14, 16, 12, MADEIRA, CONTORNO); d.polygon([(x + 2, 13), (x + 8, 11), (x + 14, 13), (x + 14, 18), (x + 8, 16), (x + 2, 18)], fill=CREME); d.line((x + 8, 11, x + 8, 16), fill=MADEIRA_ESCURA)
    if tema == 'cripta':
        for x in (44, 70, 146, 172): c.caixa(x, 8, 20, 16, PEDRA_ESCURA, CONTORNO); c.caixa(x + 2, 17, 16, 6, PEDRA); d.ellipse((x + 3, 12, x + 8, 17), fill=CREME); c.caixa(x + 4, 14, 1, 1, CONTORNO); c.caixa(x + 9, 14, 8, 2, CREME)
    if tema == 'nave':  # vitrais
        for x in (46, 74, 148, 176):
            d.pieslice((x, 1, x + 18, 19), 180, 360, fill=CONTORNO); c.caixa(x, 10, 19, 17, CONTORNO)
            for px, py, cor in ((x + 2, 9, (58, 118, 168)), (x + 10, 9, (196, 92, 74)), (x + 2, 16, (214, 164, 78)), (x + 10, 16, (78, 156, 126)), (x + 6, 4, (120, 190, 214))): c.caixa(px, py, 7, 6, cor); c.caixa(px, py, 3, 1, tuple(min(255, v + 50) for v in cor))
    if tema == 'campanario':  # sinos menores e cordas
        for x, n in ((50, 0), (76, 1), (150, 1), (176, 0)): c.caixa(x + 7, 0, 1, 8 + n * 3, MADEIRA_CLARA); sino(d, x + 8, 17 + n * 3, 0, BRONZE_CLARO, 7)
        for x in (26, 212): c.caixa(x, 26, 1, 40, (150, 122, 78)); c.caixa(x - 1, 64, 3, 5, (184, 150, 96))
    cantos = {'claustro': (66, 64), 'scriptorium': (63, 72), 'cripta': (65, 64), 'nave': (65, 65), 'campanario': (82, 82)}[tema]
    for n, (x, y) in enumerate(((16, 32), (208, 32), (16, 118), (208, 118))): c.por(ruina(cantos[n % 2]), x, y)
    tom = {'claustro': (.76, .94, 1.0), 'scriptorium': (.8, .78, .82), 'cripta': (.6, .72, .96), 'nave': (.74, .84, 1.02), 'campanario': (.84, .8, .8)}[tema]
    luz = (.16, .3, .34) if tema in ('cripta', 'claustro') else (.46, .3, .12)
    return c.iluminar(tom, [(38, 20, 74, luz), (202, 20, 74, luz), (120, 84, 100, (.24, .26, .26))], 6)


def agua():
    """Quatro quadros de 240 x 104 com a superfície da água, para cobrir o piso das salas com a comporta fechada."""
    folha = Image.new('RGBA', (240, 104 * 4)); r = random.Random(7)
    marcas = [(r.randrange(8, 216), r.randrange(4, 98), r.randrange(6, 18)) for _ in range(46)]
    for t in range(4):
        q = Image.new('RGBA', (240, 104)); d = ImageDraw.Draw(q); d.rectangle((8, 0, 231, 103), fill=(44, 108, 140, 118))
        for n, (x, y, l) in enumerate(marcas):
            f = (t + n) % 4; d.line((x + f, y, min(230, x + f + l - abs(2 - f)), y), fill=(148, 212, 222, 150) if n % 3 else (24, 72, 108, 130))
            if n % 3 and f < 2: d.line((x + f + 2, y + 1, min(230, x + f + l // 2), y + 1), fill=(92, 164, 184, 110))
        d.line((8, 0, 231, 0), fill=(176, 228, 232, 170)); folha.alpha_composite(q, (0, t * 104))
    return folha


def comporta():
    """Roda de bronze que move a água, em quatro quadros de 32 x 32 do giro."""
    folha = Image.new('RGBA', (128, 32))
    for q in range(4):
        i, d = prancha(32, 32); d.rectangle((13, 16, 18, 30), fill=PEDRA_ESCURA); d.rectangle((14, 16, 15, 30), fill=PEDRA); d.rectangle((8, 28, 23, 31), fill=PEDRA_ESCURA); d.rectangle((9, 28, 22, 28), fill=PEDRA_CLARA)
        for k in range(3): p, r = ponta(16, 13, q * 15 + k * 60, 12), ponta(16, 13, q * 15 + k * 60 + 180, 12); d.line((*p, *r), fill=BRONZE_ESCURO if k % 2 else BRONZE, width=2)
        d.ellipse((6, 3, 26, 23), outline=BRONZE, width=3); d.arc((6, 3, 26, 23), 170, 300, fill=BRONZE_CLARO, width=1); d.ellipse((13, 10, 19, 16), fill=BRONZE_CLARO); d.rectangle((15, 12, 17, 14), fill=BRONZE_ESCURO); d.point((10, 21), fill=VERDETE_CLARO); d.point((23, 19), fill=VERDETE)
        folha.alpha_composite(contornar(i), (q * 32, 0))
    return folha


def encontro(tema, desenhar):
    forte.sala, original = sala, forte.sala
    try: return forte.encontro(tema, desenhar, True)
    finally: forte.sala = original


def cill_bhaite(t):
    """A entrada: nave alagada, livros secando num varal e o sino acima da água."""
    c = Tela(); d = c.lapis; r = random.Random(11); AGUA = 112
    base.parede(c, [40, 40, 40, 14], AGUA, lambda n: frio(ruina(n), .75), 5)
    d.rectangle((0, 0, 319, 9), fill=(26, 38, 54)); d.line((0, 10, 319, 10), fill=CONTORNO)
    for n, x in enumerate((16, 72, 216, 272)):  # vitrais com chuva por trás
        d.pieslice((x, 22, x + 32, 54), 180, 360, fill=CONTORNO); c.caixa(x, 38, 33, 46, CONTORNO)
        d.pieslice((x + 2, 24, x + 30, 52), 180, 360, fill=(98, 160, 188)); c.caixa(x + 2, 38, 29, 44, (74, 132, 166))
        for k in range(5): c.caixa(x + 2 + (k * 11) % 24, 40 + (k * 9 + t * 4) % 38, 1, 4, (186, 226, 236))
        for px, py, cor in ((x + 2, 52, (196, 92, 74)), (x + 22, 52, (214, 164, 78)), (x + 12, 66, (78, 156, 126)), (x + 12, 38, (120, 110, 190))): c.caixa(px, py, 9, 10, cor); c.caixa(px, py, 9, 1, tuple(min(255, v + 50) for v in cor))
        c.caixa(x + 15, 24, 2, 58, CONTORNO); c.caixa(x + 2, 50, 29, 1, CONTORNO); c.caixa(x + 2, 64, 29, 1, CONTORNO)
    for x in (112, 194):  # colunas
        c.caixa(x, 10, 14, AGUA - 8, PEDRA_ESCURA, CONTORNO); c.caixa(x + 3, 11, 3, AGUA - 10, PEDRA); c.caixa(x - 3, 10, 20, 8, PEDRA, CONTORNO); c.caixa(x - 3, AGUA - 10, 20, 10, PEDRA_ESCURA, CONTORNO)
    d.pieslice((130, 20, 190, 80), 180, 360, fill=CONTORNO); c.caixa(130, 50, 61, AGUA - 50, CONTORNO); d.pieslice((133, 23, 187, 77), 180, 360, fill=(18, 28, 46)); c.caixa(133, 50, 55, AGUA - 50, (18, 28, 46))
    balanco = round(math.sin(t / base.QUADROS * 2 * math.pi) * 3)
    c.caixa(160, 11, 1, 18, (184, 150, 96)); d.line((160, 28, 160 + balanco, 36), fill=(184, 150, 96)); x = 160 + balanco  # o sino
    d.polygon([(x - 6, 36), (x + 6, 36), (x + 9, 44), (x + 10, 56), (x + 15, 62), (x - 15, 62), (x - 10, 56), (x - 9, 44)], fill=BRONZE, outline=CONTORNO); d.line((x - 5, 38, x - 7, 45, x - 8, 56), fill=BRONZE_CLARO, width=2); d.line((x + 7, 45, x + 8, 56), fill=BRONZE_ESCURO, width=2); c.caixa(x - 15, 60, 31, 4, BRONZE_ESCURO, CONTORNO); d.rectangle((x - 2 - balanco, 64, x + 2 - balanco, 68), fill=PEDRA_CLARA, outline=CONTORNO)
    d.line((10, 87, 60, 92, 108, 87), fill=(184, 150, 96)); d.line((212, 87, 262, 92, 312, 87), fill=(184, 150, 96))  # livros ao varal
    for n, x in enumerate((20, 38, 58, 80, 96, 222, 242, 262, 284, 300)):
        y = 88 + (2 if n % 5 in (1, 2, 3) else 0) + ((t + n) % 6 < 3); cor = ((156, 60, 54), (62, 104, 148), (80, 132, 88), (176, 126, 58))[n % 4]
        d.polygon([(x - 6, y + 9), (x, y), (x + 6, y + 9)], fill=cor, outline=CONTORNO); d.line((x - 3, y + 8, x, y + 3, x + 3, y + 8), fill=CREME)
    for x in (120, 200): base.tocha(c, x, 56, t)
    # Água, com o reflexo do que está acima dela
    acima = c.imagem.crop((0, AGUA - 66, 320, AGUA)).transpose(Image.Transpose.FLIP_TOP_BOTTOM); espelho = Image.new('RGBA', (320, 68), (24, 62, 86, 255))
    for y in range(66): espelho.paste(acima.crop((0, y, 320, y + 1)), (round(math.sin((y / 7) + t / base.QUADROS * 2 * math.pi) * (1 + y / 24)), y))
    espelho = Image.blend(espelho, Image.new('RGBA', espelho.size, (30, 84, 112, 255)), .62); c.imagem.paste(espelho, (0, AGUA)); d = c.lapis
    for k in range(34):
        y = AGUA + 3 + r.randrange(0, 62); l = 6 + (y - AGUA) // 4 + r.randrange(6); x = (r.randrange(0, 340) + round(math.sin(t / base.QUADROS * 2 * math.pi + k) * 3)) - 10
        d.line((x, y, x + l, y), fill=(120, 196, 208) if k % 3 else (18, 54, 78))
    d.line((0, AGUA, 319, AGUA), fill=(176, 228, 232))
    # Passadiço, viajante, copista e monstro no mesmo ofício
    d.polygon([(136, AGUA + 4), (184, AGUA + 4), (206, 179), (114, 179)], fill=MADEIRA, outline=CONTORNO)
    for k in range(6): y = AGUA + 10 + k * 11 + k; m = (y - AGUA) * 22 // 68; d.line((135 - m, y, 185 + m, y), fill=MADEIRA_ESCURA); d.line((136 - m, y + 1, 184 + m, y + 1), fill=MADEIRA_CLARA)
    base.figura(c, ruina(96), 152, 142, t, 0)
    for x, peca, fase in ((62, ruina(84), 3), (242, ruina(108), 1)):
        c.caixa(x - 18, 146, 52, 7, MADEIRA, CONTORNO); c.caixa(x - 17, 147, 50, 1, MADEIRA_CLARA); base.figura(c, peca, x, 130, t, fase, x > 160)
        c.caixa(x - 14 if x < 160 else x + 18, 141, 10, 5, CREME, CONTORNO)
    return c.iluminar((.5, .58, .74), [(120, 58, 76 + base.brilho(t), (.8, .46, .18)), (200, 58, 76 + base.brilho(t, 3), (.8, .46, .18)), (160, 60, 70, (.36, .3, .2)), (32, 50, 60, (.12, .26, .32)), (288, 50, 60, (.12, .26, .32)), (160, 150, 90, (.26, .3, .3))])


if __name__ == '__main__':
    base.salvar('cill-bhaite', [cill_bhaite(t) for t in range(base.QUADROS)], 6)
    destino = forte.DESTINO; destino.mkdir(parents=True, exist_ok=True)
    forte.folha([desenhar for _, desenhar in INIMIGOS], 48).save(destino / 'inimigos-mosteiro.png', optimize=True)
    comporta().save(destino / 'comporta.png', optimize=True)
    agua().save(destino / 'agua.png', optimize=True)
    for tema in TEMAS: sala(tema).save(destino / f'sala-{tema}.png', optimize=True)
    for nome, tema in (('baite', 'claustro'), ('siocan', 'cripta'), ('eascann', 'claustro'), ('maor', 'nave'), ('clogaire', 'campanario')):
        base.salvar(f'encontro-{nome}', encontro(tema, dict(INIMIGOS).get(nome) or dict(INIMIGOS)['clogaire-fase1']), 8, destino)
