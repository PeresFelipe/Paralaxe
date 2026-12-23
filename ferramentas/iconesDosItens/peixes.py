"""Pescados. Os comuns têm a silhueta da espécie; os de Prestígio, a criatura ou a cena do nome."""
import math

from .pincel import Icone, chama, cor, cristal, curva, elipse, folha, mistura, poligono, rampa, traco, ruido, CONTORNO, LADO


def peixe(ic, cx=16, cy=16, giro=0, comp=24, alt=8, dorso='4f6f95', barriga='dfe8ee', cauda='garfo', nadadeira=None, desenho='liso', marca='2c3550', espelho=False,
          dorsal=((-.1, .55),), olho=True, curvar=0):
    """Corpo em volta de uma linha; a frente aponta para a direita antes do giro."""
    d, b, nd = rampa(dorso), rampa(barriga), rampa(nadadeira or dorso); c, s = math.cos(math.radians(giro)), -math.sin(math.radians(giro)); m = comp / 2; novo = {}
    for y in range(LADO):
        for x in range(LADO):
            dx, dy = x + .5 - cx, y + .5 - cy
            if espelho: dx = -dx
            u, v = (dx * c + dy * s) / m, dy * c - dx * s; v += curvar * (u * u - .4)
            t = (u + 1) / 2; h = alt / 2 * ((1 - ((t - .62) / .38) ** 2) ** .5 if t > .62 else .26 + .74 * math.sin(math.pi / 2 * max(0, (t - .1) / .52)) ** 1.1) if 0 <= t <= 1 else 0
            if u < -.8: h = 0
            if abs(v) <= h and h > .3:
                f = v / h; k = d[4] if f < -.72 else d[3] if f < -.42 else d[2] if f < .05 else b[3] if f < .55 else b[2]
                if desenho == 'listras' and f < .15 and int(u * m + 30) % 4 == (0 if int(v) % 2 else 1): k = cor(marca)
                if desenho == 'faixas' and int(u * m + 30) % 5 < 2 and f < .7: k = cor(marca)
                if desenho == 'pintas' and f < .35 and ruido(int(u * m + 40), int(v + 40)) > .8: k = cor(marca)
                if desenho == 'linha' and abs(f - .05) < .16: k = cor(marca)
                if desenho == 'escamas' and f < .5 and (int(u * m + 40) + int(v + 40)) % 3 == 0: k = mistura(k, CONTORNO, .28)
                if .34 < u < .34 + 1.1 / m and abs(f) < .72: k = mistura(k, CONTORNO, .35)
                novo[(x, y)] = k; continue
            if u < -.68:  # cauda
                w = (-.68 - u) * m; lim = {'garfo': w * 1.05 + .8, 'lua': w * 1.5 + .6, 'leque': min(w * 1.1 + .8, alt * .55), 'ponta': 1.4 - w * .1}[cauda]
                vazio = {'garfo': (w - 2.4) * .9, 'lua': (w - 1.6) * 1.35, 'leque': 0, 'ponta': 0}[cauda]
                if w <= {'garfo': 6, 'lua': 5, 'leque': 5, 'ponta': 7}[cauda] and vazio <= abs(v) <= lim: novo[(x, y)] = nd[3 if v < 0 else 1 if int(w) % 2 else 2]; continue
            for a, z in dorsal:
                if a <= u <= z and -alt / 2 - 1.6 - 2.2 * (u - a) / (z - a) * (1 if len(dorsal) < 3 else .6) <= v < 0: novo[(x, y)] = nd[3 if int(u * m) % 2 else 2]
            if -.25 <= u <= 0 and 0 < v <= alt / 2 + 2.2 + u * 6: novo[(x, y)] = nd[1]
    for (x, y) in novo:
        for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if q in ic.p and q not in novo: ic.p[q] = mistura(ic.p[q], CONTORNO, .72)
    for q, k in novo.items(): ic.cobrir([q], k)
    if olho:
        u, v = .66 * m, -alt * .1 - curvar * (.66 ** 2 - .4); ex, ey = u * c - v * s, u * s + v * c
        ex = cx + (-ex if espelho else ex); ey = cy + ey; ic.cobrir([(int(ex), int(ey)), (int(ex) + 1, int(ey))] if alt > 7 else [(int(ex), int(ey))], '1a1424')
        if alt > 7: ic.cobrir([(int(ex), int(ey) - 1)], 'ffffff')
    return ic


def desenhar():
    d = {}
    def novo(nome): d[nome] = Icone(); return d[nome]
    c, p = 'material.', 'material.prestigio.pesca.'
    peixe(novo(c + 'scadan'), giro=-20, comp=26, alt=8, dorso='3f78a8', barriga='e8eef4')  # arenque
    peixe(novo(c + 'breac'), giro=-25, comp=24, alt=10, dorso='a8743c', barriga='f0d9a4', cauda='leque', desenho='pintas', marca='c22f2f')  # truta
    i = novo(c + 'sairdin')  # sardinhas, sempre em trio
    for x, y in ((18, 7), (13, 15), (18, 23)): peixe(i, x, y, 0, 21, 5.6, '4d8fa0', 'eef3f2')
    peixe(novo(c + 'ronnach'), giro=18, comp=28, alt=8, dorso='2f9a86', barriga='e6eee4', cauda='lua', desenho='listras', marca='173f4a', dorsal=((.1, .4), (-.5, -.3)))  # cavala
    i = peixe(novo(c + 'trosc'), giro=0, cy=15, comp=26, alt=11, dorso='7f8450', barriga='efe8cf', cauda='leque', desenho='pintas', marca='5b5a34', dorsal=((.2, .5), (-.2, .1), (-.55, -.3)))  # bacalhau, com barbilhão
    i.cobrir([(26, 20), (26, 21), (27, 22)], 'efe8cf')
    i = peixe(novo(c + 'bradan'), giro=35, comp=28, alt=9.5, dorso='d9665a', barriga='f7d8c8', cauda='leque', desenho='pintas', marca='6e2b3c', curvar=2)  # salmão saltando
    for q in ((4, 27), (6, 29), (10, 28), (2, 24), (13, 30)): i.ponto(*q, 'bdeaff')
    peixe(novo(c + 'tuinnin'), giro=-12, comp=27, alt=12.5, dorso='27427e', barriga='dfe5ee', cauda='lua', nadadeira='f0c23c', dorsal=((.15, .4), (-.05, .1), (-.4, -.3)))  # atum
    peixe(novo(c + 'doingean'), giro=-8, comp=25, alt=11.5, dorso='6f7f8c', barriga='f1f1e6', cauda='leque', desenho='linha', marca='35424f', nadadeira='56636f', dorsal=((.1, .2), (.26, .36), (.42, .5), (-.4, -.05)))  # robalo

    i = novo(p + 'tonn')  # onda
    i.volume(curva([(2, 27), (4, 8), (22, 1), (27, 12), (20, 15)], 8, 3.4), '2f8fd0'); i.volume(poligono((1, 24), (12, 18), (31, 25), (31, 30), (1, 30)), '2474b8'); i.cobrir(curva([(4, 20), (7, 8), (20, 3), (26, 9)], 1.4), 'e9fbff'); peixe(i, 20, 23, 15, 13, 5, 'f08a4a', 'ffe0b0')
    i = peixe(novo(p + 'solas'), giro=0, comp=25, alt=11, dorso='f0c038', barriga='fff6cc', cauda='leque', nadadeira='ffe27a'); i.contorno().cintilar((6, 6), (26, 6), (15, 27))  # luz
    i = novo(p + 'taibhse')  # fantasma: só a espinha aparece
    peixe(i, 16, 16, -10, 26, 12, '7fb8c4', 'c6edf0', 'leque', olho=False)
    i.cobrir(traco((6, 17), (21, 15), 1.2), 'ffffff'); [i.cobrir(traco((x, 13), (x - 1, 20), 1), 'ffffff') for x in (10, 13, 16, 19)]; i.volume(elipse(24, 14, 1.8, 1.8), '12313d')
    i = novo(p + 'lasair'); chama(i, 8, 23, 15, 22); chama(i, 15, 14, 10, 12); peixe(i, 18, 18, 0, 22, 9, 'e0442a', 'ffd36b', 'garfo', 'ff8a2c')  # chama
    i = peixe(novo(p + 'stoirm'), giro=-20, comp=27, alt=8, dorso='3d3f6e', barriga='8f97c4', cauda='lua', nadadeira='5a5f9c')  # tempestade
    i.cobrir(poligono((17, 4), (10, 17), (15, 17), (11, 28), (22, 13), (16, 13), (21, 4)), 'ffe14a')
    i = novo(p + 'doimhneacht')  # das profundezas, com a isca acesa
    i.volume(elipse(14, 19, 12, 9.5), '3a2c52'); i.volume(poligono((2, 18), (0, 11), (6, 15)), '4c3a69'); i.volume(curva([(14, 11), (18, 1), (27, 6)], 1.6), '5a467a'); i.volume(elipse(27, 8, 2.6, 2.6), '8dffe0')
    i.cobrir(poligono((15, 21), (26, 18), (25, 25), (17, 26)), '120c1c'); i.cobrir([(17, 21), (19, 20), (21, 20), (23, 19), (18, 25), (20, 25), (22, 25), (24, 24)], 'ffffff'); i.cobrir([(19, 15), (20, 15), (19, 16), (20, 16)], 'ffe27a'); i.ponto(20, 16, '120c1c')
    i = novo(p + 'ancaire')  # âncora
    i.volume(traco((16, 7), (16, 28), 3), '6f7c92'); i.volume(curva([(4, 18), (6, 30), (26, 30), (28, 18)], 3.6), '6f7c92'); i.volume(traco((10, 11), (22, 11), 2.6), '6f7c92'); i.volume(elipse(16, 5, 3.6, 3.6) - elipse(16, 5, 1.5, 1.5), '6f7c92'); peixe(i, 17, 18, 0, 20, 7, 'd08a3c', 'f7e2b0')
    i = novo(p + 'cabhlach')  # frota: cardume em formação
    for x, y in ((9, 7), (9, 25), (14, 16)): peixe(i, x + (8 if y == 16 else 0), y, 0, 16, 6, '3f6fc0' if y == 16 else '6f96d0', 'eef3ff', 'garfo', 'e0b23c' if y == 16 else None)
    i = peixe(novo(p + 'ruathar'), giro=0, cx=18, comp=25, alt=8.5, dorso='b03038', barriga='f3d2c4', cauda='garfo')  # investida: peixe-espada
    i.volume(traco((25, 16), (31, 15), 1.8, .8), 'e8edf5'); i.contorno()
    for y, a, b in ((9, 1, 8), (16, 0, 3), (23, 2, 9)): i.cobrir([(x, y) for x in range(a, b)], 'dff4ff')
    i = novo(p + 'raic')  # naufrágio
    i.volume(poligono((3, 16), (29, 13), (25, 25), (9, 27)), '7a5436'); i.volume(traco((14, 15), (12, 3), 2), '5e4030'); i.volume(poligono((13, 4), (23, 8), (14, 12)), 'd9d2be'); i.cobrir(poligono((15, 18), (21, 17), (20, 23), (16, 24)), '1c1628'); peixe(i, 20, 21, 0, 12, 5, '4fb8a8', 'dff7ee')
    i = novo(p + 'baite')  # afogado: baú submerso com bolhas
    i.volume(poligono((4, 15), (26, 15), (26, 28), (4, 28)), '3f6f78'); i.volume(poligono((4, 15), (7, 9), (23, 9), (26, 15)), '4f8790'); i.volume(poligono((13, 13), (17, 13), (17, 19), (13, 19)), 'd8b04a')
    for x, y, r in ((9, 5, 1.8), (24, 6, 1.3), (28, 11, 1.8)): i.volume(elipse(x, y, r, r), 'bfefff')
    i.cobrir(curva([(6, 28), (3, 22), (8, 18), (5, 12)], 1.6), '5fae5a')
    i = novo(p + 'uaigh')  # sepultura
    i.volume(poligono((6, 28), (6, 11), (10, 4), (20, 4), (24, 11), (24, 28)), '7d8494'); i.volume(poligono((2, 27), (28, 27), (30, 30), (1, 30)), '4f7050'); peixe(i, 15, 15, 0, 14, 5.6, '474d5e', 'aeb6c4', olho=False); i.cobrir([(12, 22), (13, 22), (15, 22), (16, 22), (18, 22)], '474d5e')
    i = novo(p + 'each-uisce')  # cavalo-d'água
    i.volume(curva([(14, 9), (24, 14), (18, 22), (17, 29), (9, 29), (10, 24)], 7.5, 1.8), '2f8f8a'); i.volume(poligono((5, 12), (13, 3), (19, 6), (17, 13), (8, 15)), '2f8f8a'); i.volume(poligono((14, 5), (15, 0), (18, 5)), '2f8f8a')
    for a in (((17, 4), (24, 3), (22, 9)), ((20, 9), (28, 9), (24, 14)), ((21, 15), (28, 18), (22, 19))): i.volume(poligono(*a), '7de0c4')
    i.cobrir([(12, 7), (12, 8)], '10202c')
    i = novo(p + 'dobhar-chu')  # cão-d'água, a lontra-rei
    i.volume(curva([(9, 10), (24, 12), (25, 24), (8, 27)], 9, 5), '7a5138'); i.volume(curva([(9, 27), (4, 27), (2, 22)], 4, 2), '7a5138'); i.volume(elipse(8.5, 9, 6.6, 5.6), '8d6245'); i.volume(elipse(5, 11, 3.2, 2.5), 'e6cfae')
    for x in (7, 14): i.volume(elipse(x, 4, 1.7, 1.7), '6a4430')
    i.cobrir([(8, 8), (9, 8)], '15101c'); i.cobrir([(3, 10), (4, 10)], '15101c')
    i = novo(p + 'muruch')  # sereia: cauda saindo da água
    i.volume(curva([(9, 29), (6, 16), (20, 16), (18, 7)], 9, 3), '2fae9c'); i.volume(poligono((18, 9), (8, 5), (7, 1), (17, 4), (19, 6), (22, 3), (30, 2), (28, 7)), '7fe8c8')
    for q in ((9, 22), (12, 20), (10, 25), (14, 18), (13, 23), (17, 15), (18, 12)): i.ponto(*q, 'c8fff0')
    i.volume(elipse(12, 29, 11, 2.4), '3f8fd0')
    i = novo(p + 'tarbh-uisce')  # touro-d'água
    i.volume(elipse(16, 17, 8.4, 10), '3b4f78'); i.volume(curva([(9, 11), (0, 11), (3, 2)], 4, 1.4), 'e9dfc6'); i.volume(curva([(23, 11), (32, 11), (29, 2)], 4, 1.4), 'e9dfc6'); i.volume(elipse(16, 24, 6, 4.4), '7c94c0')
    i.cobrir([(13, 24), (19, 24), (13, 25), (19, 25)], '141828'); i.cobrir([(12, 16), (13, 16), (19, 16), (20, 16)], '7df6ff'); i.volume(elipse(16, 28.5, 2.6, 2.4) - elipse(16, 28, 1.2, 1.2), 'f0bd3c')
    i = novo(p + 'ollpheist')  # serpente gigante, em arcos
    for x in (24, 14): i.volume(elipse(x, 25, 6, 9) - elipse(x, 26, 2.4, 5.6), '3f8f4c')
    i.volume(curva([(7, 27), (3, 16), (10, 12), (7, 6)], 5.4, 5), '3f8f4c'); i.volume(poligono((3, 3), (12, 2), (19, 6), (18, 9), (10, 11), (4, 9)), '4fa85a'); i.cobrir([(9, 5), (10, 5)], 'ffe14a'); i.cobrir([(17, 9), (15, 9)], 'ffffff'); i.volume(poligono((0, 26), (32, 26), (32, 30), (0, 30)), '2f78b8')
    i = novo(p + 'muirdris')  # monstro que incha e desincha: cheio de espinhos
    for g in range(0, 360, 30): a = math.radians(g); i.volume(poligono((16 + 15.4 * math.cos(a), 16 + 15.4 * math.sin(a)), (16 + 8 * math.cos(a + .26), 16 + 8 * math.sin(a + .26)), (16 + 8 * math.cos(a - .26), 16 + 8 * math.sin(a - .26))), 'e8c34a')
    i.volume(elipse(16, 16, 10.4, 10), '8c3a86'); i.cobrir(poligono((9, 18), (23, 18), (20, 23), (12, 23)), '1d1024'); i.cobrir([(10, 18), (13, 18), (16, 18), (19, 18), (22, 18), (13, 22), (16, 22), (19, 22)], 'ffffff')
    for x in (11, 19): i.volume(elipse(x + 1, 12.5, 2.4, 2.4), 'fff3c4'); i.ponto(x + 1, 13, 'b01c2c')
    return d
