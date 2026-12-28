"""Minérios. Os comuns seguem o metal de cada nome irlandês; os de Prestígio, o sentido do nome ou a divindade."""
from .pincel import Icone, chama, cor, cristal, curva, elipse, folha, poligono, rampa, rocha, traco

PEDRA = ((4, 22), (6, 12), (13, 6), (22, 7), (28, 15), (27, 24), (20, 28), (9, 28))


def pepita(ic, x, y, r, c): return ic.volume(elipse(x, y, r * 1.15, r), c)


def cubo(ic, x, y, l, c):
    t = rampa(c); h = l / 2
    ic.volume(poligono((x, y), (x + l, y - h), (x + 2 * l, y), (x + l, y + h)), [t[4]] * 5)
    ic.cobrir(poligono((x, y), (x + l, y + h), (x + l, y + h + l), (x, y + l)), t[2]); ic.cobrir(poligono((x + l, y + h), (x + 2 * l, y), (x + 2 * l, y + l), (x + l, y + h + l)), t[1])
    return ic


def desenhar():
    d = {}
    def novo(nome): d[nome] = Icone(); return d[nome]
    c, p = 'material.', 'material.prestigio.mineracao.'
    # Cloch: pedra comum, em blocos soltos.
    i = novo(c + 'cloch'); rocha(i, ((9, 14), (13, 5), (22, 4), (27, 11), (24, 19), (13, 20)), '9298a6', 3); rocha(i, ((2, 26), (4, 17), (12, 15), (17, 21), (15, 28), (6, 29)), '868b9b', 8); rocha(i, ((16, 28), (18, 20), (25, 18), (30, 23), (28, 29)), 'a2a6b0', 5)
    # Stán: estanho, cristais claros em degraus.
    i = novo(c + 'stan'); rocha(i, PEDRA, '6c6470', 4)
    for x, y, l in ((8, 13, 4), (17, 10, 3.4), (15, 19, 4.2)): cubo(i, x, y, l, 'cfd8dc')
    # Copar: cobre laranja com pátina verde.
    i = novo(c + 'copar'); rocha(i, PEDRA, '6d5a55', 6)
    for x, y, r in ((11, 13, 4), (20, 12, 3.6), (22, 21, 3.6), (13, 22, 3.8)): pepita(i, x, y, r, 'e07a3c')
    for x, y in ((15, 17), (24, 16), (8, 18)): pepita(i, x, y, 1.9, '4fb39a')
    # Iarann: hematita, gomos arredondados cor de ferrugem.
    i = novo(c + 'iarann')
    for x, y, r in ((21, 11, 6), (11, 13, 6.2), (24, 20, 5), (8, 22, 5), (16, 21, 7)): pepita(i, x, y, r, '9c4436')
    for q in ((14, 17), (9, 10), (20, 8), (23, 18)): i.ponto(*q, 'f3b9a0')
    # Luaidhe: galena, cubos pesados e escuros.
    i = novo(c + 'luaidhe'); cubo(i, 12, 8, 7, '5e6880'); cubo(i, 3, 17, 6, '6a748c'); cubo(i, 16, 20, 5.4, '525b72')
    # Airgead: prata nativa em fios sobre rocha escura.
    i = novo(c + 'airgead'); rocha(i, ((3, 28), (6, 19), (14, 16), (24, 18), (29, 28)), '4b4a5e', 9)
    for a in (((10, 20), (6, 10), (12, 4)), ((15, 19), (14, 10), (19, 3)), ((20, 20), (27, 13), (24, 6)), ((14, 13), (9, 12), (7, 15)), ((23, 13), (18, 12), (17, 8))): i.volume(curva(a, 3, 1.4), 'dfe6f2')
    # Ór: pepitas de ouro.
    i = novo(c + 'or')
    for x, y, r in ((20, 10, 5), (11, 15, 6), (23, 20, 5.4), (14, 24, 4.6), (6, 24, 3)): pepita(i, x, y, r, 'f2b52b')
    i.contorno().cintilar((9, 11), (25, 7))
    # Grianchloch: "pedra do sol", quartzo claro com luz dourada.
    i = novo(c + 'grianchloch')
    for a in ((9, 26, 118, 14, 6), (23, 26, 58, 14, 6), (16, 28, 92, 24, 8.5)): cristal(i, *a, 'e9ecf6')
    rocha(i, ((4, 29), (8, 23), (24, 23), (29, 29)), '7b7488', 3); i.cobrir([(15, 14), (16, 15), (15, 16), (16, 12), (17, 17)], 'ffd76a')

    # Scáth: sombra. Lascas negras com fio violeta.
    i = novo(p + 'scath')
    for a in ((7, 28, 125, 15, 7), (25, 28, 52, 16, 7), (12, 29, 104, 24, 9), (20, 29, 80, 20, 9)): cristal(i, *a, '4a3a78', .55)
    # Gealach: lua. Crescente de pedra clara.
    i = novo(p + 'gealach'); i.volume(elipse(15, 16, 12, 12) - elipse(20.5, 13, 9.5, 9.5), 'c9d6f5'); i.cobrir([(7, 15), (8, 16), (10, 23), (11, 23), (16, 25), (6, 19)], '8fa0cf'); i.contorno().cintilar((22, 12))
    # Fuil: sangue. Gema em gota.
    i = novo(p + 'fuil'); rocha(i, ((16, 2), (24, 15), (25, 21), (21, 28), (11, 28), (7, 21), (8, 15)), 'd4243c', 11, 9)
    # Cuimhne: memória. Geodo com espiral guardada.
    i = novo(p + 'cuimhne'); i.volume(elipse(16, 16, 13, 11.5), '7a6d7e'); i.volume(elipse(17, 16, 9.5, 8.4), '3f9fb0')
    i.cobrir(curva([(17, 16), (22, 14), (20, 22), (11, 20), (10, 11), (18, 9), (23, 11)], 1.4), 'c8fbff')
    # Anam: alma. Cristal que arde sem queimar.
    i = novo(p + 'anam'); chama(i, 16, 29, 22, 27, ('2c6f9e', '58c4e0', 'aef3f0', 'ffffff')); i.contorno()
    i.cobrir([(13, 21), (13, 22), (18, 21), (18, 22)], '1f3d5c')
    # Réalta: estrela de cinco pontas.
    i = novo(p + 'realta'); rocha(i, ((16, 1), (20, 11), (31, 12), (22, 18), (26, 29), (16, 22.5), (6, 29), (10, 18), (1, 12), (12, 11)), 'f7d64a', 5, 11)
    # Cath: batalha. Pedra lascada como ponta de flecha.
    i = novo(p + 'cath'); rocha(i, ((27, 3), (24, 17), (18, 20), (12, 18), (10, 12), (15, 6)), 'b0474d', 2, 9); rocha(i, ((3, 28), (6, 18), (12, 20), (13, 27)), '8d3b48', 7, 5); rocha(i, ((17, 29), (20, 22), (27, 21), (28, 28)), 'c4666a', 4, 5)
    # Luaith: cinza. Monte cinzento com brasas.
    i = novo(p + 'luaith'); i.volume(poligono((2, 28), (8, 19), (13, 13), (18, 10), (23, 17), (30, 28)), '8b8790')
    i.cobrir([(12, 20), (13, 20), (18, 15), (21, 23), (8, 25), (16, 25), (25, 26), (17, 20)], 'ff8a3c'); i.cobrir([(13, 21), (18, 16), (21, 24), (16, 26)], 'ffd36b')
    for q in ((15, 7), (20, 5), (23, 9)): i.ponto(*q, 'c5c0c8')
    # Mionn: juramento. Cristais formando um diadema.
    i = novo(p + 'mionn')
    for a in ((6, 23, 100, 13, 5), (26, 23, 80, 13, 5), (11, 23, 95, 17, 5), (21, 23, 85, 17, 5), (16, 23, 90, 21, 6)): cristal(i, *a, '4f7be0')
    i.volume(poligono((3, 22), (29, 22), (27, 28), (5, 28)), 'e7b53c')
    # Créacht: ferida. Pedra aberta por um corte rubro.
    i = novo(p + 'creacht'); rocha(i, PEDRA, '726a86', 12, 9); i.volume(curva([(20, 5), (12, 13), (22, 17), (12, 28)], 3.6, 2.4), 'e8344a')
    i.cobrir([(17, 10), (16, 13), (17, 17), (16, 20)], 'ffc0b4')
    # Fothrach: ruína. Pedaço de coluna antiga.
    i = novo(p + 'fothrach'); i.volume(poligono((9, 11), (12, 8), (16, 11), (20, 7), (23, 10), (23, 25), (9, 25)), 'b9ad92')
    for x in (12, 16, 20): i.cobrir([(x, y) for y in range(13, 25)], '7d7263')
    i.volume(poligono((6, 24), (26, 24), (28, 29), (4, 29)), 'a39880'); i.cobrir([(9, 22), (10, 23), (9, 23), (10, 21), (6, 25), (7, 26), (8, 25), (22, 12), (23, 13)], '6fa04c')
    # Cogadh: guerra. Lasca de aço vermelho em forma de lança.
    i = novo(p + 'cogadh'); cristal(i, 7, 25, 45, 27, 9, 'c22a2a', .55); i.volume(traco((4, 20), (12, 28), 3.4), '3a3346'); i.volume(traco((3, 29), (8, 24), 3), '5a4a52')
    # Brigid: deusa do fogo e da forja. Rocha com lava acesa.
    i = novo(p + 'brigid'); chama(i, 16, 19, 15, 18); rocha(i, ((4, 26), (6, 18), (12, 16), (20, 16), (26, 18), (28, 26), (22, 30), (10, 30)), '54404a', 3)
    i.cobrir(curva([(8, 21), (14, 26), (17, 20), (25, 25)], 1.5), 'ffb13c')
    # Nuada: o da mão de prata.
    i = novo(p + 'nuada'); t = 'd3dcec'; i.volume(poligono((9, 16), (24, 16), (23, 25), (20, 30), (12, 30)), t)
    for x, y in ((9, 6), (13, 3), (17, 4), (21, 7)): i.volume(poligono((x, y + 1), (x + 1.5, y), (x + 3, y + 1), (x + 3, 18), (x, 18)), t)
    i.volume(traco((9, 23), (4, 16), 3.4), t); i.cobrir([(15, 22), (16, 21), (17, 22), (16, 23)], '58c4ff')
    # Goibniu: o ferreiro. Minério moldado em bigorna.
    i = novo(p + 'goibniu'); rocha(i, ((2, 10), (28, 8), (30, 13), (21, 17), (19, 22), (25, 28), (7, 28), (12, 22), (11, 17)), '5d6a86', 6, 9); i.cobrir([(6, 12), (7, 12), (16, 25), (22, 11), (14, 19)], 'ff9f43')
    # Lugh: deus da luz. Disco solar.
    i = novo(p + 'lugh')
    import math
    for g in range(0, 360, 45): a = math.radians(g); i.volume(poligono((16 + 14.5 * math.cos(a), 16 + 14.5 * math.sin(a)), (16 + 8 * math.cos(a + .36), 16 + 8 * math.sin(a + .36)), (16 + 8 * math.cos(a - .36), 16 + 8 * math.sin(a - .36))), 'f58f2a')
    rocha(i, [(16 + 8.6 * math.cos(math.radians(g)), 16 + 8.6 * math.sin(math.radians(g))) for g in range(0, 360, 30)], 'ffd23f', 4, 8)
    # Mórrigan: a deusa-corvo. Obsidiana em forma de asa.
    i = novo(p + 'morrigan')
    for n, g in enumerate((20, 38, 56, 74, 92)): cristal(i, 5, 28, g, 26 - n * 1.4, 8, '3a4060', .45)
    i.volume(elipse(6, 26, 3.4, 3.4), '9b1f3c')
    # Dagda: o do caldeirão que nunca esvazia.
    i = novo(p + 'dagda'); rocha(i, ((3, 13), (29, 13), (27, 23), (21, 29), (11, 29), (5, 23)), '3f7a55', 10, 9); i.volume(elipse(16, 12.5, 14, 4), '2b523f')
    for x, y, r in ((10, 11, 3), (16, 9, 3.6), (22, 11, 3)): pepita(i, x, y, r, 'f4c43c')
    return d
