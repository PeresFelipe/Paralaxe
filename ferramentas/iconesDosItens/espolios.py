"""Peças, ferramentas e preparos feitos com os espólios dos caminhos."""
from .pincel import Icone, cristal, curva, elipse, folha, poligono, rampa, traco
from .refeicoes import frasco, tigela, vapor

OSSO, COURO, COURO_ESCURO, GOMA, TRAPO, RUBI, OURO, MADEIRA = 'e6dcc0', 'a8643a', '6b3a2c', '6fd06a', '8f86b8', 'e0304e', 'e8b83a', '9a6236'


def pena(ic, x, y, giro, comp=13, larg=5, c='f0eef8'):
    return folha(ic, x, y, giro, comp, larg, rampa(c), 'lanca', separar=True)


def osso(ic, p, q, esp=3.2):
    """Osso inteiro: haste com duas cabeças em cada ponta."""
    dx, dy = q[0] - p[0], q[1] - p[1]; n = (dx * dx + dy * dy) ** .5; a, b = -dy / n * esp * .55, dx / n * esp * .55
    f = traco(p, q, esp)
    for x, y in (p, q): f |= elipse(x + a, y + b, esp * .62, esp * .62) | elipse(x - a, y - b, esp * .62, esp * .62)
    return ic.volume(f, OSSO)


def desenhar():
    d = {}
    def novo(nome): d[nome] = Icone(); return d[nome]
    e = 'espolio.'

    i = novo(e + 'gorro-de-pena')
    pena(i, 19, 14, 62, 15, 6); pena(i, 22, 16, 38, 12, 5, 'c8c4e0')
    i.volume(poligono((6, 21), (8, 13), (13, 9), (19, 9), (24, 13), (26, 21)), '4f8f4a'); i.volume(poligono((2, 21), (30, 20), (28, 25), (16, 27), (4, 25)), '3c7440'); i.volume({(x, y) for x in range(7, 26) for y in (18, 19)}, COURO_ESCURO)

    i = novo(e + 'calca-de-couro')
    i.volume(poligono((7, 5), (25, 5), (27, 29), (18, 29), (16, 14), (14, 29), (5, 29)), COURO); i.volume(poligono((6, 2), (26, 2), (26, 6), (6, 6)), COURO_ESCURO); i.volume(elipse(16, 4, 2.4, 2.2), OURO)
    for x in (9, 23): i.cobrir([(x, y) for y in range(9, 27, 3)], 'e0b080')
    i.volume(poligono((19, 17), (24, 16), (25, 21), (20, 22)), '8a4e30')

    i = novo(e + 'luvas-aderentes')
    i.volume(poligono((9, 28), (8, 17), (4, 13), (6, 10), (10, 13), (10, 4), (13, 4), (14, 11), (15, 3), (18, 3), (18, 11), (20, 4), (23, 5), (22, 12), (25, 8), (27, 10), (23, 19), (22, 28)), COURO); i.volume(poligono((7, 25), (24, 25), (24, 30), (7, 30)), COURO_ESCURO)
    for x, y, r in ((11.5, 5, 2.4), (16.5, 4, 2.4), (21.5, 6, 2.3), (25.5, 10, 2), (5.5, 12, 2), (15, 18, 4)): i.volume(elipse(x, y, r, r), GOMA)
    i.volume(poligono((13, 20), (17, 20), (16, 25), (14, 25)), GOMA)

    i = novo(e + 'arco-emplumado')
    i.cobrir(traco((5, 28), (28, 5), 1.1), 'e8e2d0'); i.volume(curva([(5, 28), (4, 12), (12, 4), (28, 5)], 3.6, 2.6), '7a4f8c')
    i.volume(traco((6, 15), (12, 8), 5), COURO); pena(i, 5, 27, 20, 11, 5); pena(i, 27, 6, 250, 11, 5, 'd0496a'); pena(i, 27, 6, 215, 9, 4)

    i = novo(e + 'picareta-de-osso')
    i.volume(traco((6, 29), (21, 10), 3.4), MADEIRA); i.volume(curva([(5, 8), (15, 1), (25, 7), (30, 21)], 3, 3) | curva([(10, 5), (19, 2), (26, 9)], 5.4, 5.4), OSSO); i.volume(traco((19, 13), (24, 7), 4.6), COURO_ESCURO); i.cobrir([(8, 26), (9, 27), (11, 22), (12, 23)], 'd8a878')

    i = novo(e + 'machado-de-osso')
    i.volume(traco((7, 30), (18, 4), 3.4), MADEIRA); i.volume(poligono((16, 6), (24, 3), (29, 9), (28, 17), (22, 20), (20, 15), (14, 13)), OSSO); i.cobrir(curva([(25, 4), (30, 10), (24, 19)], 1.2), 'fffdf0'); i.volume(traco((13, 12), (19, 7), 4), COURO_ESCURO); i.cobrir([(21, 9), (22, 12), (24, 10)], 'a89878')

    i = novo(e + 'vara-emplumada')
    i.cobrir(curva([(28, 3), (30, 14), (27, 23)], 1), 'd8e4f0'); i.volume(traco((3, 29), (28, 3), 3, 1.4), '4f7f9c'); i.volume(traco((4, 28), (10, 22), 4.4), COURO_ESCURO); i.volume(elipse(13.5, 20.5, 3, 3), GOMA)
    pena(i, 27, 22, 250, 9, 4.6, 'e05a4a'); pena(i, 27, 22, 290, 8, 4); i.volume(elipse(27, 22, 1.8, 1.8), GOMA)

    i = novo(e + 'bolsa-de-ervas')
    for x, y, g, c in ((11, 13, 115, '58b04a'), (16, 12, 90, '3f9a56'), (21, 13, 62, '8cc850')): folha(i, x, y, g, 12, 6, c, 'oval', True)
    i.volume(poligono((5, 14), (27, 14), (29, 25), (25, 30), (7, 30), (3, 25)), TRAPO); i.volume(poligono((4, 12), (28, 12), (27, 17), (16, 21), (5, 17)), '6d6498'); i.volume(elipse(16, 20, 2.4, 2.4), OSSO)
    for x in (8, 24): i.cobrir([(x, 24), (x, 26)], 'd8d0f0')

    i = novo(e + 'elmo-de-osso')
    i.volume(poligono((5, 10), (1, 3), (9, 6)), 'cbbf9c'); i.volume(poligono((27, 10), (31, 3), (23, 6)), 'cbbf9c'); i.volume(elipse(16, 14, 11.5, 11) | poligono((7, 18), (25, 18), (23, 29), (18, 27), (14, 27), (9, 29)), OSSO)
    for x in (11, 21): i.cobrir(elipse(x, 17, 3.2, 2.8), '2a1a30')
    i.cobrir(poligono((15, 20), (17, 20), (18.4, 29), (13.6, 29)), '2a1a30'); i.volume({(x, y) for x in range(6, 27) for y in (9, 10, 11) if (x - 16) ** 2 / 132 + (y - 14) ** 2 / 121 <= 1}, 'c8743a')

    i = novo(e + 'amuleto-do-fantasma')
    i.volume(curva([(4, 2), (6, 14), (16, 15)], 1.8) | curva([(28, 2), (26, 14), (16, 15)], 1.8), '8a7a9c'); i.volume(elipse(16, 20, 7.6, 7.6) | poligono((8.4, 20), (23.6, 20), (24, 31), (20, 28), (16, 31), (12, 28), (8, 31)), 'c4d4f4')
    for x in (13, 19): i.cobrir(elipse(x, 19.5, 1.5, 2.1), '2c2050')
    i.cobrir(elipse(16, 24.6, 1.6, 1.5), '2c2050')

    i = novo(e + 'cajado-de-osso')
    osso(i, (6, 27), (19, 13), 3.4); i.volume(curva([(18, 14), (12, 6), (19, 3)], 2.8, 1.4) | curva([(18, 14), (27, 18), (29, 10)], 2.8, 1.4), OSSO); i.volume(elipse(22.5, 8.5, 4.4, 4.4), '9a5cf0'); i.cobrir([(21, 6), (20, 7), (21, 7)], 'f0e0ff')
    i.volume(poligono((9, 20), (13, 24), (17, 30), (12, 28), (10, 31), (9, 26)), TRAPO)

    i = novo(e + 'botas-do-ogro')
    for x, y in ((2, 3), (14, 7)):
        i.volume(poligono((x + 2, y), (x + 11, y), (x + 11, y + 13), (x + 16, y + 17), (x + 16, y + 21), (x + 1, y + 21)), '7d8a46'); i.volume(poligono((x + 1, y - 1), (x + 12, y - 1), (x + 12, y + 3), (x + 1, y + 3)), 'c89a68'); i.volume({(a, b) for a in range(x + 1, x + 17) for b in (y + 20, y + 21)}, '46362c'); i.volume(poligono((x + 2, y + 9), (x + 11, y + 9), (x + 11, y + 11), (x + 2, y + 11)), COURO_ESCURO)

    i = novo(e + 'colar-de-rubi')
    i.volume(curva([(3, 3), (3, 18), (16, 18)], 2.2) | curva([(29, 3), (29, 18), (16, 18)], 2.2), OURO); i.volume(poligono((16, 13), (24, 19), (21, 28), (16, 31), (11, 28), (8, 19)), 'c8902c'); i.volume(poligono((16, 16), (21, 20), (19, 26), (16, 28.6), (13, 26), (11, 20)), RUBI); i.cobrir([(14, 19), (14, 20), (15, 19)], 'ffd8dc')
    for x in (5.5, 26.5): i.volume(elipse(x, 13, 2, 2), RUBI)

    i = novo(e + 'anel-de-rubi')
    i.volume(elipse(16, 21, 9.4, 9.4) - elipse(16, 21, 5.8, 5.8), OSSO); i.volume(poligono((10, 8), (22, 8), (21, 15), (11, 15)), 'cbbf9c'); cristal(i, 16, 14, 90, 12, 8, RUBI, .45); i.volume(elipse(11, 13, 1.8, 1.8), OSSO); i.volume(elipse(21, 13, 1.8, 1.8), OSSO)

    i = frasco(novo('item.consumivel.tonico-goma'), poligono((9, 13), (23, 13), (27, 20), (26, 28), (22, 30), (10, 30), (6, 28), (5, 20)), (16, 7, 7, 7), GOMA, 17)
    for x, y, r in ((12, 24, 1.8), (19, 21, 1.4), (20, 26, 1.2)): i.cobrir(elipse(x, y, r, r), 'd4ffc0')

    i = tigela(novo('item.comida.caldo-osso'), 'e0a848', '4f6a8c'); osso(i, (11, 14), (22, 5), 3); vapor(i, 8, 25, y=2)
    for x, y in ((9, 15), (21, 16)): i.volume(elipse(x, y, 1.6, 1.2), '58b04a')
    return d
