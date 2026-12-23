"""Ervas. As comuns seguem a planta real de cada nome irlandês; as de Prestígio, o sentido do nome."""
import math

from .pincel import Icone, chama, cor, cristal, curva, elipse, flor, folha, poligono, rampa, rocha, ruido, traco


def haste(ic, *pts, c='4f7f3a', e=1.8, f=1.2): return ic.volume(curva(pts, e, f), c)


def desenhar():
    d = {}
    def novo(nome): d[nome] = Icone(); return d[nome]
    c, p = 'material.', 'material.prestigio.herbologia.'
    # Neantóg: urtiga, folhas serrilhadas em pares.
    i = novo(c + 'neantog'); haste(i, (16, 30), (15, 16), (17, 3))
    for y, t in ((25, 12), (18, 11), (11, 9)): folha(i, 16, y, 25, t, 7, '4f9a3c', 'serrilha', True); folha(i, 16, y, 155, t, 7, '4f9a3c', 'serrilha', True)
    folha(i, 16, 9, 90, 8, 5, '7cc04a', 'serrilha', True)
    # Seamair: trevo.
    i = novo(c + 'seamair'); haste(i, (16, 17), (15, 24), (20, 30), c='3f8a45', e=2)
    for x, y in ((16, 8.5), (9, 16), (23, 16)): i.volume(elipse(x - 2.4, y - .6, 3.9, 3.9) | elipse(x + 2.4, y - .6, 3.9, 3.9) | poligono((x - 5.4, y + 1.4), (x + 5.4, y + 1.4), (x, y + 6)), '3fa34d'); i.cobrir([(x - 2, int(y) + 1), (x - 1, int(y) + 2), (x, int(y) + 2), (x + 1, int(y) + 1)], 'b9ecb0')
    # Caisearbhán: dente-de-leão.
    i = novo(c + 'caisearbhan'); haste(i, (15, 29), (14, 18), (17, 11), c='8fbf5a', e=2)
    for g in (15, 45, 140, 168): folha(i, 15, 29, g, 13, 5, '4f8f3a', 'lobada', True)
    flor(i, 17, 9, 8.4, 11, 'f7c62f', 'f09a24')
    # Fraoch: urze, espigas de sininhos roxos.
    i = novo(c + 'fraoch')
    for x, y in ((8, 7), (16, 3), (24, 6)):
        haste(i, (16, 30), ((x + 16) / 2, 20), (x, y), c='6b5a3a')
        for n in range(5): i.volume(elipse(x + (16 - x) * n * .1 + (1.9 if n % 2 else -1.9), y + 1 + n * 3.4, 2, 1.9), 'b45cc4' if n % 3 else 'd48ae0')
    # Aiteann: tojo, espinhos e flores amarelas.
    i = novo(c + 'aiteann'); haste(i, (14, 30), (16, 16), (18, 3), c='5d6b35', e=2.6)
    for n in range(8): y = 27 - n * 3; i.volume(traco((16, y), (16 + (8 if n % 2 else -8), y - 5), 1.5, .7), '3f7a4a')
    for x, y in ((11, 21), (21, 18), (12, 12), (20, 9), (17, 4)): i.volume(elipse(x, y, 2.5, 2.3), 'ffd22e')
    # Raithneach: samambaia.
    i = novo(c + 'raithneach'); haste(i, (6, 30), (10, 12), (25, 4), c='5a7a35', e=2)
    for n in range(8):
        t = n / 8; x, y = 6 + 19 * t ** 1.25, 28 - 23 * t ** .8; folha(i, x, y, 128 - n * 9, 11 - n, 3.4, '4faf55', 'lanca', True); folha(i, x, y, -15 + n * 4, 11 - n, 3.4, '3f9a4a', 'lanca', True)
    # Sáiste: sálvia, folhas largas e prateadas.
    i = novo(c + 'saiste')
    for g, t in ((150, 14), (30, 14), (118, 17), (62, 17), (90, 20)): folha(i, 16, 27, g, t, 8.5, '9db59a', 'oval', True)
    i.volume(traco((13, 28), (19, 28), 3), 'b5795a')
    # Marós: alecrim, agulhas e florzinhas azuis.
    i = novo(c + 'maros')
    for x0, x1, y1 in ((14, 8, 5), (18, 23, 3)):
        haste(i, (x0, 30), (x0, 18), (x1, y1), c='7a6a45')
        for n in range(8): t = n / 8; x, y = x0 + (x1 - x0) * t ** 1.6, 28 - (28 - y1) * t; folha(i, x, y, 45, 6, 1.6, '4a8a5e', 'agulha'); folha(i, x, y, 135, 6, 1.6, '6fae7c', 'agulha')
    for x, y in ((8, 5), (23, 4), (13, 14), (20, 13), (26, 11)): i.volume(elipse(x, y, 1.8, 1.7), '7fa8f0')

    # Drúcht: orvalho. Folhas redondas com gotas.
    i = novo(p + 'drucht')
    for x, y, r in ((10, 19, 7.5), (22, 14, 7.8)): haste(i, (16, 30), (x + 2, 26), (x, y)); i.volume(elipse(x, y, r, r * .8), '4fa860')
    for x, y in ((8, 17), (13, 20), (20, 11), (25, 15), (19, 16)): i.volume(elipse(x, y, 1.9, 2), '9fe6ff'); i.ponto(x - 1, y - 1, 'ffffff')
    # Suan: sono. Papoula com cápsula.
    i = novo(p + 'suan'); haste(i, (13, 30), (15, 20), (13, 13)); haste(i, (15, 26), (22, 24), (24, 14)); folha(i, 14, 28, 165, 10, 5, '5d9a5a', 'lobada')
    i.volume(poligono((3, 9), (8, 3), (13, 5), (18, 3), (22, 9), (17, 16), (8, 16)), 'c23a5a'); i.volume(elipse(12.5, 11, 3, 2.6), '2b1a2e'); i.volume(elipse(25, 14, 3.6, 4), '8aa86a'); i.volume(poligono((22, 9), (28, 9), (27, 11), (23, 11)), '6f8a52')
    # Cogar: sussurro. Campânulas inclinadas.
    i = novo(p + 'cogar'); haste(i, (8, 30), (6, 8), (24, 4), c='5a8a4a', e=2)
    for x, y in ((9, 10), (16, 6), (24, 6)): i.volume(poligono((x - 1, y), (x + 2, y), (x + 4.4, y + 8), (x + 2.6, y + 7), (x + .6, y + 9), (x - 1.4, y + 7), (x - 3.4, y + 8)), '7f7fe0')
    folha(i, 8, 28, 30, 13, 4.4, '4f8f4a', 'lanca', True)
    # Rún: segredo. Botão fechado com um olho.
    i = novo(p + 'run'); haste(i, (16, 30), (16, 26), (16, 20), e=2.4); folha(i, 16, 29, 20, 12, 5, '3f7f5a', 'oval', True); folha(i, 16, 29, 160, 12, 5, '3f7f5a', 'oval', True)
    i.volume(poligono((16, 2), (24, 11), (23, 19), (16, 24), (9, 19), (8, 11)), '6a3f9a'); i.volume(elipse(16, 13.5, 5, 3.4), 'f7ecff'); i.volume(elipse(16, 13.5, 1.9, 2.6), '1f1430')
    # Beatha: vida. Broto num coração de raízes.
    i = novo(p + 'beatha'); i.volume(elipse(11, 19, 5.6, 5.4) | elipse(21, 19, 5.6, 5.4) | poligono((6, 21), (26, 21), (16, 31)), 'e8506a'); haste(i, (16, 17), (16, 10), (16, 7), c='5fae4a', e=2); folha(i, 16, 9, 35, 11, 6, '8ee05c', 'oval', True); folha(i, 16, 9, 145, 11, 6, '8ee05c', 'oval', True)
    # Bás: morte. Rosa negra com espinhos.
    i = novo(p + 'bas'); haste(i, (16, 30), (14, 22), (16, 14), c='3a4038', e=2.2); i.cobrir([(13, 22), (12, 21), (17, 25), (18, 24)], '3a4038'); folha(i, 15, 26, 20, 11, 5, '46504a', 'serrilha', True)
    for x, y, r in ((10, 11, 5), (22, 11, 5), (13, 6, 5), (19, 6, 5), (16, 12, 6)): i.volume(elipse(x, y, r, r * .9), '3d3048')
    i.cobrir(curva([(16, 9), (20, 10), (17, 15), (12, 12), (15, 7)], 1.2), 'a03a5c')
    # Mosi: musgo. Almofada verde sobre a pedra.
    i = novo(p + 'mosi'); rocha(i, ((3, 29), (4, 20), (11, 16), (23, 16), (29, 22), (28, 29)), '7a7f8c', 5)
    for x, y, r in ((7, 18, 4.6), (14, 14, 5.6), (22, 16, 5.2), (26, 21, 3.6)): i.volume(elipse(x, y, r, r * .85), '6fa53a')
    for x, y in ((10, 6), (17, 4), (23, 7)): haste(i, (x, 14), (x, 10), (x, y), c='a8c85a', e=1); i.volume(elipse(x, y, 1.6, 2), 'c97a3a')
    # Þoka: névoa. Algodão-do-brejo.
    i = novo(p + 'thoka')
    for x, y in ((8, 9), (17, 6), (25, 12)): haste(i, (16, 30), ((x + 16) / 2, 20), (x, y), c='7f9a6a')
    for x, y in ((8, 9), (17, 6), (25, 12)):
        for a, b, r in ((-2, 1, 3), (2, 1, 3), (0, -1.6, 3.4), (0, 3, 2.6)): i.volume(elipse(x + a, y + b, r, r), 'dfe9f2', separar=False)
    # Ís: gelo. Flor de pétalas de cristal.
    i = novo(p + 'is'); haste(i, (16, 30), (15, 24), (16, 15), c='6fa8b8', e=2)
    for g in range(30, 390, 60): cristal(i, 16 + 2 * math.cos(math.radians(g)), 13 - 2 * math.sin(math.radians(g)), g, 10, 5.4, 'a5e4f7', .45)
    i.volume(elipse(16, 13, 2.2, 2.2), 'ffffff'); cristal(i, 15, 28, 25, 11, 4, '7fc4e0'); cristal(i, 15, 28, 155, 11, 4, '7fc4e0')
    # Aska: cinza. Folha queimada nas bordas.
    i = novo(p + 'aska'); folha(i, 6, 28, 48, 31, 17, '8f8b92', 'lobada'); i.cobrir(traco((5, 29), (22, 9), 1.5), '4a4450')
    borda = [q for q in i.p if any((q[0] + a, q[1] + b) not in i.p for a, b in ((1, 0), (0, -1), (-1, 0), (0, 1)))]; i.cobrir([q for q in borda if ruido(*q) > .45], 'ff7a35'); i.cobrir([q for q in borda if ruido(*q) > .86], 'ffd56a')
    # Hraun: lava. Suculenta de folhas incandescentes.
    i = novo(p + 'hraun')
    for g, t in ((165, 13), (15, 13), (140, 14), (40, 14), (115, 15), (65, 15), (90, 17)): folha(i, 16, 27, g, t, 6.4, '5a3038', 'gota', True)
    for g, t in ((165, 10), (15, 10), (140, 11), (40, 11), (115, 12), (65, 12), (90, 14)): i.cobrir(traco((16, 26), (16 + t * math.cos(math.radians(g)), 27 - t * math.sin(math.radians(g))), 1.2), 'ff8a2c')
    i.volume(poligono((6, 27), (26, 27), (23, 31), (9, 31)), '3a2a34')
    # Eldur: fogo. Lírio em chamas.
    i = novo(p + 'eldur'); haste(i, (16, 30), (17, 24), (16, 17), c='6a7a35', e=2.2); folha(i, 16, 30, 25, 13, 4, '7f9a3a', 'lanca', True); folha(i, 16, 30, 155, 13, 4, '7f9a3a', 'lanca', True)
    for g, t in ((150, 13), (30, 13), (118, 15), (62, 15), (90, 16)): folha(i, 16, 18, g, t, 6.4, 'f05a28', 'gota', True)
    chama(i, 16, 18, 7, 10, ('ffb52e', 'ffe27a', 'fffbe0'))
    # Seiður: feitiçaria. Cogumelos que brilham.
    i = novo(p + 'seidur')
    for x, y, r, h in ((23, 15, 6, 14), (9, 19, 5, 10), (15, 10, 8, 19)): i.volume(poligono((x - 2, y), (x + 2, y), (x + 2.6, y + h), (x - 2.6, y + h)), 'e6d6ee'); i.volume(elipse(x, y, r, r * .8) - poligono((0, y + 1.4), (32, y + 1.4), (32, 32), (0, 32)), '8a3fc4'); i.cobrir([(int(x - r * .4), int(y - r * .3)), (int(x + r * .3), int(y - r * .45)), (int(x + r * .5), int(y))], '9dffea')
    # Völva: a vidente. Ramo em forma de cajado, com olho de semente.
    i = novo(p + 'volva'); i.volume(curva([(9, 30), (13, 18), (8, 6), (20, 3), (24, 9)], 3, 2.4), '8a6a4a'); i.volume(curva([(24, 9), (25, 15), (17, 15)], 2.4, 1.6), '8a6a4a'); i.volume(elipse(18.5, 10.5, 3.6, 3.6), 'e8b83a'); i.ponto(18, 10, '3a1f4a'); i.ponto(18, 11, '3a1f4a')
    for x, y, g in ((12, 22, 15), (12, 18, 165), (11, 27, 20)): folha(i, x, y, g, 10, 5, '5fa07a', 'oval', True)
    # Urðr: o passado. Raiz antiga.
    i = novo(p + 'urdr'); i.volume(elipse(16, 10, 7, 6), 'a5764a')
    for a in (((13, 13), (12, 22), (4, 27)), ((16, 14), (17, 22), (14, 31)), ((19, 13), (20, 21), (28, 26)), ((20, 11), (27, 14), (30, 20)), ((11, 11), (5, 13), (2, 19))): i.volume(curva(a, 4, 1.2), 'a5764a')
    i.cobrir(curva([(16, 10), (19, 9), (17, 14), (12, 11), (15, 6), (20, 7)], 1), '5a3a2a'); folha(i, 16, 5, 120, 6, 3, '7f9a5a')
    # Verðandi: o presente. Flor aberta.
    i = novo(p + 'verdandi'); haste(i, (16, 30), (17, 24), (16, 16), e=2.2); folha(i, 16, 28, 25, 12, 5, '4fa05a', 'oval', True); flor(i, 16, 12, 10.5, 6, 'f58ab8', 'ffe27a', 30)
    # Skuld: o futuro. Semente alada ainda fechada.
    i = novo(p + 'skuld'); i.volume(elipse(16, 22, 6.4, 7.6), 'c8a05a'); i.cobrir(traco((16, 16), (16, 29), 1), '7a5530'); folha(i, 15, 16, 130, 16, 8, 'cfeaff', 'oval', True); folha(i, 17, 16, 50, 16, 8, 'cfeaff', 'oval', True); i.cobrir([(13, 21), (13, 22), (14, 20)], 'fff3c4')
    # Örlög: o destino. Três fios de planta trançados.
    i = novo(p + 'orlog')
    for q, k in ((((5, 30), (30, 21), (2, 12), (26, 2)), 'e0504a'), (((16, 31), (0, 20), (30, 12), (14, 1)), 'f0c040'), (((27, 30), (2, 22), (32, 10), (6, 2)), '4fa8e0')): i.volume(curva(q, 3.4, 2.4), k)
    for x, y, g, k in ((25, 4, 30, 'e0504a'), (14, 3, 90, 'f0c040'), (7, 4, 150, '4fa8e0')): folha(i, x, y, g, 6, 4, k)
    return d
