"""Comidas, preparos e itens de missão. Os pratos reaproveitam a forma do peixe de cada receita."""
import math

from .pincel import Icone, chama, cor, cristal, curva, elipse, flor, folha, gravar, poligono, rampa, rocha, ruido, traco
from .peixes import peixe

VIDRO = [cor(x) for x in ('4a5a78', '7f93b0', 'b4c8dc', 'dcebf4', 'ffffff')]


def prato(ic, y=22, c='d8d4e0', rx=14.5): ic.volume(elipse(16, y, rx, rx * .42), c); return ic.volume(elipse(16, y - .6, rx * .74, rx * .27), rampa(c), -1)


def limao(ic, x, y): return ic.volume(elipse(x, y, 3, 3), 'f7dc3a').cobrir([(int(x), int(y)), (int(x) - 1, int(y)), (int(x), int(y) - 1)], 'fff7b0')


def vapor(ic, *xs, y=2, h=7, c='e8eef4'):
    for x in xs: ic.cobrir(curva([(x, y + h), (x + 4, y + h * .6), (x - 4, y + h * .4), (x, y)], 1.1), c)
    return ic


def frasco(ic, corpo, gargalo, liquido, nivel, rolha='b5763f'):
    """Vidro com líquido até `nivel`; `gargalo` é (x, y, largura, altura)."""
    x, y, l, h = gargalo; g = {(a, b) for a in range(round(x - l / 2), round(x + l / 2)) for b in range(y, y + h + 1)}
    vidro = corpo | g; ic.volume(vidro, VIDRO, -1); borda = {q for q in vidro if any((q[0] + a, q[1] + b) not in vidro for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
    dentro = {q for q in corpo - borda if q[1] >= nivel}; ic.volume(dentro, liquido); ic.cobrir([q for q in dentro if q[1] == nivel], rampa(liquido)[4])
    topo = [q for q in corpo - borda if q[1] >= min(b for _, b in corpo) + 2]
    if topo: e = min(q[0] for q in topo if q[1] < nivel + 3); ic.cobrir([q for q in topo if q[0] - e in (1, 2) and nivel - 3 <= q[1] <= nivel + 4 and q[0] < x], 'ffffff')
    ic.volume(poligono((x - l / 2 - 1, y), (x + l / 2 + 1, y), (x + l / 2 + 1, y + 2), (x - l / 2 - 1, y + 2)), VIDRO)
    return ic.volume(poligono((x - l / 2, y - 3), (x + l / 2, y - 3), (x + l / 2, y), (x - l / 2, y)), rolha) if rolha else ic


def xicara(ic, liquido, louca, y=14):
    ic.volume(elipse(24.5, y + 6, 5, 5) - elipse(24.5, y + 6, 2.6, 2.6), louca); ic.volume(poligono((5, y), (25, y), (23, y + 11), (20, y + 14), (10, y + 14), (7, y + 11)), louca)
    ic.volume(elipse(15, y, 10, 3.2), louca); return ic.cobrir(elipse(15, y, 8, 2.2), liquido)


def tigela(ic, liquido, louca, y=15):
    ic.volume(poligono((2, y), (30, y), (27, y + 9), (21, y + 13), (11, y + 13), (5, y + 9)), louca); ic.volume(elipse(16, y, 14, 4.6), louca); return ic.volume(elipse(16, y, 11.8, 3.3), liquido)


def desenhar():
    d = {}
    def novo(nome): d[nome] = Icone(); return d[nome]
    f, u = 'item.comida.', 'item.consumivel.'
    i = prato(novo(f + 'assado-scadan')); peixe(i, 16, 18, -4, 25, 7.5, 'a8602e', 'e8b060', nadadeira='7a4424', desenho='faixas', marca='6b3820'); limao(i, 25, 23); vapor(i, 10, 17)
    i = novo(f + 'breac-assado')  # no espeto
    i.volume(traco((2, 30), (30, 2), 1.8), '9a7448'); peixe(i, 16, 16, 45, 23, 9.5, 'c4742e', 'f0c070', 'leque', '8a4a24', 'faixas', '6b3a20'); folha(i, 22, 24, 30, 8, 4, '5fa84a', 'oval', True)
    i = novo(f + 'conserva-sairdin')  # pote com sardinhas em pé
    i.volume(poligono((6, 9), (26, 9), (27, 12), (27, 28), (25, 30), (7, 30), (5, 28), (5, 12)), VIDRO, -1); i.volume(poligono((7, 14), (25, 14), (25, 28), (7, 28)), 'd8a83a')
    for x in (11, 16, 21): i.volume(elipse(x, 21, 2, 6.6), '6fa3b0'); i.ponto(x, 17, '1a1424')
    i.volume(poligono((5, 4), (27, 4), (27, 9), (5, 9)), 'c0423a'); i.cobrir([(8, y) for y in range(13, 27)], 'ffffff')
    i = tigela(novo(f + 'ensopado-ronnach-fraoch'), 'c8793a', '7a5a48')  # com urze por cima
    for x, y in ((11, 14), (17, 16)): i.volume(elipse(x, y, 2.6, 1.6), '3f9a86')
    for x, y in ((21, 13), (23, 14), (20, 15)): i.volume(elipse(x, y, 1.3, 1.3), 'c070d0')
    vapor(i, 9, 16, 23)
    i = novo(f + 'trosc-defumado')  # pendurado sobre a fumaça
    i.volume(traco((2, 4), (30, 4), 2.6), '7a5236'); i.volume(traco((16, 4), (16, 9), 1), 'e0cfa0'); peixe(i, 16, 17, -90, 22, 10, 'b07c34', 'e8c070', 'leque', '80541f', 'escamas'); vapor(i, 6, 26, y=13, h=16, c='9aa0b0')
    i = prato(novo(f + 'bradan-raithneach'), c='b7cfd8')  # postas de salmão com samambaia
    for x, y in ((9, 18), (14, 16), (19, 18)): i.volume(poligono((x - 3, y + 4), (x, y - 5), (x + 6, y - 3), (x + 4, y + 5)), 'f58a68'); i.cobrir(traco((x, y + 2), (x + 3, y - 3), 1), 'ffd6c0')
    for n in range(4): folha(i, 23 + n, 20 - n * 3.4, 160 - n * 12, 6, 2.6, '4faf55', 'lanca'); folha(i, 23 + n, 20 - n * 3.4, 20 + n * 9, 5, 2.6, '4faf55', 'lanca')
    i = novo(f + 'tuinnin-saiste')  # posta alta de atum
    i.volume(poligono((3, 16), (29, 16), (29, 22), (24, 27), (8, 27), (3, 22)), '9c4a3a'); i.volume(elipse(16, 15, 13, 7), 'e0655a'); i.volume(elipse(16, 15, 3, 2), 'f6d8c0')
    for r in (.55, .8): i.cobrir([q for q in elipse(16, 15, 13 * r, 7 * r) - elipse(16, 15, 13 * r - 1, 7 * r - .9)], 'f2a090')
    folha(i, 16, 14, 35, 13, 6, '9db59a', 'oval', True); folha(i, 16, 14, 145, 11, 5, '9db59a', 'oval', True)
    i = prato(novo(f + 'doingean-maros'), 23, 'e0b84a', 15.5); peixe(i, 16, 17, 0, 28, 11, '8a6a3c', 'f0d490', 'leque', '6a4a2a', 'linha', '5a3a24')  # banquete em travessa dourada
    for x in (6, 12, 19, 25): limao(i, x, 25)
    for x in (10, 14, 18, 22): folha(i, x, 12, 90 + (x - 16) * 6, 8, 1.6, '4a8a5e', 'agulha')

    q = u + 'p2.'
    i = novo(q + 'racao-de-campanha')  # embrulho de pano com pão e carne-seca
    i.volume(poligono((3, 17), (29, 17), (26, 30), (6, 30)), 'b59a6a'); i.volume(elipse(12, 13, 8, 5.4), 'd89a4a'); i.cobrir(traco((8, 12), (10, 15), 1) | traco((12, 11), (14, 14), 1), '8a5426'); i.volume(poligono((19, 5), (25, 4), (26, 18), (20, 18)), '8c3430'); i.volume(poligono((3, 17), (16, 21), (29, 17), (28, 22), (16, 25), (4, 22)), 'c9b080')
    i = novo(q + 'conservacao-extrema')  # carne presa num bloco de gelo
    i.volume(poligono((4, 10), (13, 4), (29, 7), (29, 23), (19, 29), (4, 25)), '9fdcf2'); i.volume(elipse(16, 17, 6.6, 5), 'c0504a'); i.volume(elipse(14, 16, 1.7, 1.7), 'f7ead8'); i.cobrir(traco((7, 12), (13, 8), 1.4) | traco((7, 16), (9, 14), 1.2) | traco((24, 25), (27, 22), 1.2), 'ffffff')
    i = novo(q + 'refeicao-de-companhia')  # panela para todos, com concha
    i.volume(curva([(3, 14), (6, 0), (26, 0), (29, 14)], 1.8), '7c8496'); i.volume(poligono((3, 13), (29, 13), (28, 24), (23, 29), (9, 29), (4, 24)), '4d5468'); i.volume(elipse(16, 13, 13, 4), '6d7589'); i.volume(elipse(16, 13, 10.6, 2.7), 'd9822e')
    for x, y, k in ((11, 13, 'f0c040'), (16, 12, '7fae45'), (14, 14, 'e0504a')): i.volume(elipse(x, y, 1.5, 1.2), k)
    i.volume(traco((21, 13), (26, 4), 2), 'c9a070')
    i = prato(novo(q + 'banquete-de-guerra'), 25, '8a92a6', 15)  # pernil com faca cravada
    i.volume(elipse(15, 18, 10.5, 7.6), 'b5562e'); i.volume(traco((24, 20), (30, 17), 3), 'f2e8d4'); i.volume(elipse(30, 16, 1.8, 1.8), 'f2e8d4'); i.cobrir(curva([(8, 17), (14, 13), (21, 17)], 1), 'f0a860'); i.volume(poligono((13, 15), (17, 15), (16, 5), (14, 5)), 'dbe3f0'); i.volume(poligono((13, 1), (17, 1), (17, 6), (13, 6)), '6b3a2c')
    q = u + 'p3.'
    i = novo(q + 'mesa-dos-povos')  # mesa posta
    i.volume(poligono((2, 15), (30, 15), (30, 19), (2, 19)), 'a06a3c')
    for x in (4, 25): i.volume(poligono((x, 19), (x + 3, 19), (x + 3, 30), (x, 30)), '80512c')
    i.volume(poligono((9, 18), (23, 18), (23, 25), (16, 22), (9, 25)), 'c23a48'); i.volume(elipse(8, 12, 4.4, 3), 'd89a4a'); i.volume(elipse(17, 12, 3.4, 3.4), 'e04a3c'); i.volume(poligono((22, 6), (28, 6), (27, 15), (23, 15)), 'c9a23c'); i.volume(elipse(14, 9, 2.4, 2.4), '8fc04a')
    i = prato(novo(q + 'grande-banquete'), 25, 'dfe3ee', 15.5)  # ave assada
    i.volume(elipse(16, 17, 11, 8), 'd98a38'); i.volume(elipse(8, 19, 4, 3), 'c4742c'); i.volume(elipse(24, 19, 4, 3), 'c4742c')
    for a, b in ((4, 13), (28, 13)): i.volume(traco((8 if a < 9 else 24, 17), (a, b), 2), 'f7ecd8')
    for x, k in ((9, 'c23a48'), (13, '8fc04a'), (18, 'c23a48'), (22, 'f0c040')): i.volume(elipse(x, 26, 2.2, 2), k)
    vapor(i, 12, 20, y=1, h=6)
    i = prato(novo(q + 'banquete-de-lenda'), 25, 'f2b632', 15.5)  # torta régia em bandeja de ouro
    i.volume(poligono((5, 17), (27, 17), (24, 26), (8, 26)), 'c4803a'); i.volume(elipse(16, 16, 12.4, 6.4), 'e8ab54'); i.volume(poligono((10, 14), (10, 6), (13, 10), (16, 4), (19, 10), (22, 6), (22, 14), (16, 16)), 'ffd84a'); i.ponto(16, 11, 'e23b4c'); i.ponto(16, 12, 'e23b4c'); i.contorno().cintilar((4, 9), (28, 8))

    q = u + 'p1.'
    i = frasco(novo(q + 'preparo-sobrenatural'), elipse(16, 20, 10, 9.5), (16, 5, 6, 7), '7a3fc0', 17)
    for a in ((12, 22), (18, 20), (15, 26), (21, 24)): i.ponto(*a, 'fff3b0')
    i = xicara(novo(q + 'infusao-superior'), 'c8562e', 'e8e2f0', 15); i.cobrir([(8, 21), (10, 22), (12, 21), (14, 22), (16, 21), (18, 22), (20, 21)], '4a7fd0'); vapor(i, 11, 18, y=3, h=8)
    i = frasco(novo(q + 'concentracao-arcana'), poligono((12, 10), (20, 10), (20, 29), (12, 29)), (16, 5, 6, 5), '2f7ff0', 13, 'c9cede'); i.contorno().cintilar((6, 12), (26, 18), (7, 25))
    i = novo(q + 'neutralizacao'); g = elipse(16, 20, 10, 9.5); frasco(i, g, (16, 5, 6, 7), 'eef0f6', 13); i.volume({a for a in elipse(16, 20, 8.6, 8.2) if a[0] >= 16 and a[1] > 13}, '3a3448'); i.ponto(12, 21, '3a3448'); i.ponto(20, 21, 'eef0f6')
    i = novo(q + 'preparo-hibrido')  # dois bulbos ligados
    i.volume(traco((10, 12), (22, 12), 3), VIDRO, -1); frasco(i, elipse(9, 21, 7, 7.4), (9, 7, 4, 7), 'e0503a', 18); frasco(i, elipse(23, 21, 7, 7.4), (23, 7, 4, 7), '3fae6a', 18)
    i = frasco(novo(q + 'elixir-espiritual'), poligono((16, 6), (22, 14), (25, 29), (7, 29), (10, 14)), (16, 5, 5, 4), '4fd0d8', 15); i.volume(elipse(16, 22, 3.6, 3.8) | poligono((12.4, 22), (19.6, 22), (19.6, 28), (17, 26), (16, 28), (14, 26), (12.4, 28)), 'f2ffff', separar=False); i.cobrir([(14, 22), (17, 22)], '14505a')
    i = novo(q + 'grande-preparo-sobrenatural'); i.volume(elipse(4.5, 16, 4, 4.4) - elipse(4.5, 16, 2, 2.4), 'e8b83a'); i.volume(elipse(27.5, 16, 4, 4.4) - elipse(27.5, 16, 2, 2.4), 'e8b83a'); frasco(i, elipse(16, 20, 12, 10.5), (16, 5, 9, 6), 'a03fd0', 15, 'e8b83a'); i.volume(poligono((13, 23), (16, 18), (19, 23), (16, 27)), 'fff0a0')
    q = u + 'p2.'
    i = novo(q + 'tonico-de-marcha'); i.volume(curva([(6, 14), (4, 0), (28, 0), (26, 14)], 1.6), 'c9a070'); i.volume(elipse(16, 19, 11.5, 11), '8a5a38'); i.volume(elipse(16, 19, 7, 6.6), 'a8724a'); i.volume(poligono((13, 5), (19, 5), (19, 9), (13, 9)), 'd8c090'); i.cobrir([(14, 21), (15, 20), (16, 19), (17, 18), (15, 23), (16, 22), (17, 21), (18, 20)], 'f0dcb0')  # cantil
    i = novo(q + 'medicina-de-campo'); i.volume(poligono((3, 12), (29, 12), (29, 28), (3, 28)), 'a8693f'); i.volume(poligono((3, 12), (6, 7), (26, 7), (29, 12)), 'bf7f50'); i.volume(curva([(11, 8), (12, 2), (20, 2), (21, 8)], 2), '5a4030'); i.volume(elipse(16, 20, 6, 6), 'f2ead8'); i.cobrir(poligono((15, 16), (17, 16), (17, 19), (20, 19), (20, 21), (17, 21), (17, 24), (15, 24), (15, 21), (12, 21), (12, 19), (15, 19)), '3f9a52')
    i = novo(q + 'preparo-de-cerco'); i.volume(elipse(15, 20, 11, 10), '4a4f60'); i.volume(poligono((12, 7), (18, 7), (18, 11), (12, 11)), '7c8496'); i.volume(curva([(15, 7), (16, 2), (23, 4)], 1.5), 'd8c090'); i.volume(elipse(15, 20, 5, 4.6), 'f0702c'); chama(i, 25, 8, 6, 8); i.cobrir([(8, 15), (9, 14), (8, 16)], 'c8d0e0')
    q = u + 'p3.'
    i = novo(q + 'preparo-ancestral'); i.volume(elipse(6, 11, 4, 5) - elipse(6, 11, 2, 3), 'c4683a'); i.volume(elipse(26, 11, 4, 5) - elipse(26, 11, 2, 3), 'c4683a'); i.volume(poligono((12, 3), (20, 3), (19, 8), (25, 13), (24, 21), (19, 28), (20, 30), (12, 30), (13, 28), (8, 21), (7, 13), (13, 8)), 'c4683a'); i.cobrir([(x, 15 + (x % 4 > 1)) for x in range(9, 24)] + [(x, 20 - (x % 4 > 1)) for x in range(10, 23)], 'f7dca8')  # ânfora
    i = novo(q + 'essencia-perfeita'); frasco(i, elipse(16, 22, 7.6, 7.6) | poligono((16, 5), (23, 20), (9, 20)), (16, 6, 4, 4), 'ffe066', 14, None); cristal(i, 16, 7, 90, 7, 5, 'e9f6ff', .5); i.contorno().cintilar((5, 13), (27, 11), (26, 26))
    i = novo(q + 'preparo-condicional')  # ampulheta de poções
    i.volume(poligono((7, 5), (25, 5), (17.5, 16), (25, 27), (7, 27), (14.5, 16)), VIDRO, -1); i.volume(poligono((11, 9), (21, 9), (16, 15)), 'e0508a'); i.volume(poligono((16, 20), (22, 26), (10, 26)), '4f8fe0'); i.cobrir([(16, 16), (16, 17), (16, 19)], 'e0508a')
    for y in (2, 27): i.volume(poligono((5, y), (27, y), (27, y + 3), (5, y + 3)), 'a8743c')
    i = novo(q + 'receita-perdida'); i.volume(poligono((4, 6), (21, 6), (21, 27), (4, 27)), 'ecd8a8'); i.volume(poligono((2, 3), (23, 3), (23, 7), (2, 7)), 'd8bc80'); i.volume(poligono((2, 25), (23, 25), (23, 29), (2, 29)), 'd8bc80')
    for y in (11, 14, 17, 20): i.cobrir([(x, y) for x in range(7, 18) if ruido(x, y) > .25], '7a5a3a')
    frasco(i, elipse(24, 23, 6, 6), (24, 12, 4, 6), '3fc0a0', 21)

    i = novo(u + 'neantog-preparacao'); i.volume(poligono((3, 15), (29, 15), (26, 25), (21, 29), (11, 29), (6, 25)), '8a7f8c'); i.volume(elipse(16, 15, 13, 4.2), 'a39aa6'); i.volume(elipse(16, 15, 10.4, 2.8), '6fae3a'); i.volume(traco((17, 14), (27, 2), 4, 3), 'c9b8a0'); folha(i, 12, 15, 125, 11, 7, '4f9a3c', 'serrilha', True)  # pilão com urtiga
    i = xicara(novo(u + 'infusao-seamair'), '9ac04a', '5f9a6a', 14); vapor(i, 9, 20, y=2, h=7)  # caneca com trevo
    for x, y in ((15, 17), (12, 21), (18, 21)): i.volume(elipse(x, y + 1, 2.2, 2.2), 'c8f0a8')
    i.cobrir(traco((15, 22), (16, 26), 1), 'c8f0a8')
    i = novo(u + 'infusao-caisearbhan')  # bule amarelo
    i.volume(elipse(26, 18, 4.6, 5.4) - elipse(26, 18, 2.4, 3.2), 'e8b83a'); i.volume(poligono((8, 20), (1, 11), (4, 10), (10, 16)), 'e8b83a'); i.volume(elipse(16, 20, 10, 9), 'e8b83a'); i.volume(elipse(16, 11.5, 6, 2.4), 'c8922a'); i.volume(elipse(16, 8.6, 1.9, 1.9), 'c8922a'); flor(i, 16, 21, 5, 8, 'fff3c0', 'f09a24')
    i = novo(u + 'extrato-aiteann'); frasco(i, poligono((9, 13), (23, 13), (24, 16), (24, 29), (8, 29), (8, 16)), (16, 9, 7, 4), 'ffd22e', 17, '3f4a5c'); i.volume(elipse(16, 4, 3, 3.4), 'c0423a'); i.volume(poligono((11, 19), (21, 19), (21, 26), (11, 26)), 'f4ecd8'); i.cobrir([(16, y) for y in range(20, 26)] + [(14, 21), (18, 21), (13, 23), (19, 23)], '3f7a4a')  # conta-gotas
    i = novo(u + 'elixir-maros'); frasco(i, poligono((16, 8), (26, 18), (16, 30), (6, 18)), (16, 5, 5, 6), '4f7fe8', 15, 'e8b83a'); i.volume(poligono((6, 16), (26, 16), (26, 19), (6, 19)), 'e8b83a'); folha(i, 16, 27, 90, 8, 4, 'c8e8ff', 'lanca')
    i = novo(u + 'campo-preparacao'); i.volume(poligono((8, 12), (24, 12), (26, 16), (26, 27), (23, 30), (9, 30), (6, 27), (6, 16)), 'c23a3a'); i.volume(poligono((6, 6), (26, 6), (25, 13), (7, 13)), 'd8c090'); i.volume(traco((7, 12), (25, 12), 1.8), '7a5a3a'); i.volume(poligono((11, 18), (21, 18), (21, 26), (11, 26)), 'f4ecd8'); folha(i, 13, 25, 45, 10, 5, '4f9a4a')  # pote com pano amarrado

    i = novo('item.dun-liath.sucata')  # engrenagem partida e pregos
    for g in range(0, 360, 45): a = math.radians(g); i.volume(elipse(13 + 9.4 * math.cos(a), 14 + 9.4 * math.sin(a), 2.6, 2.6), '8a6a52')
    i.volume(elipse(13, 14, 9, 9) - elipse(13, 14, 3.4, 3.4), '8a6a52'); i.volume(poligono((17, 22), (29, 17), (31, 22), (20, 28)), '6d7589'); i.volume(traco((6, 29), (18, 26), 2.4), 'a5adc0')
    i = novo('item.dun-liath.viga'); i.volume(poligono((2, 22), (22, 3), (30, 8), (11, 29)), '7d5a3c'); i.volume(poligono((2, 22), (11, 29), (11, 31), (2, 25)), 'd8a468'); i.volume(traco((13, 11), (22, 18), 3), '5b6478'); i.cobrir([(15, 13), (19, 16)], 'd3d9e6')
    i = novo('item.dun-liath.lacre-comandante')  # lacre de cera com fita
    i.volume(poligono((10, 18), (15, 18), (13, 31), (10, 28), (7, 30)), '3f5fa8'); i.volume(poligono((17, 18), (22, 18), (25, 30), (22, 28), (19, 31)), '3f5fa8'); i.volume(elipse(16, 13, 11, 10.4), 'b8283a'); i.volume(elipse(16, 13, 7.4, 7), rampa('b8283a'), -1); i.volume(poligono((12, 9), (20, 9), (20, 14), (16, 18), (12, 14)), 'f0a0a0')
    i = novo('item.dun-liath.fragmento-tratado')  # pergaminho rasgado
    i.volume(poligono((6, 3), (25, 5), (24, 12), (27, 15), (23, 19), (25, 24), (20, 23), (17, 28), (13, 25), (8, 28), (5, 24)), 'e8d3a0')
    for y in (9, 12, 15, 18): i.cobrir([(x, y) for x in range(9, 21) if ruido(x, y, 2) > .25], '6a4a34')
    i.volume(elipse(12, 23, 2.6, 2.4), 'b8283a')
    i = novo('item.fairtheoir-fragmento')  # lasca do vigia de pedra, com o olho aceso
    rocha(i, ((5, 26), (3, 13), (11, 4), (22, 3), (29, 13), (24, 20), (27, 28), (14, 30)), '5f6f86', 9, 9); i.volume(elipse(15, 14, 6, 4), '1f2a3c'); i.volume(elipse(15, 14, 2.6, 2.8), '6af0ff'); i.cobrir(traco((19, 18), (24, 27), 1), '6af0ff')
    return d
