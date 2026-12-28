"""Madeiras. As comuns seguem a árvore real de cada nome irlandês; as de Prestígio, o sentido do nome."""
import math

from .pincel import (Icone, chama, cor, cristal, elipse, flor, folha, gravar, mistura, poligono, rampa, ruido, traco, curva, CONTORNO, LADO)


def tora(ic, x, y, giro, comp, r, casca, miolo, textura='liso', cerne=None):
    """Tora com o corte na ponta de (x, y), crescendo na direção de `giro`."""
    casca, miolo = rampa(casca), rampa(miolo); c, s = math.cos(math.radians(giro)), -math.sin(math.radians(giro))
    corpo, corte = {}, {}
    for py in range(LADO):
        for px in range(LADO):
            dx, dy = px + .5 - x, py + .5 - y; u, v = dx * c + dy * s, dy * c - dx * s
            if c < -.01: v = -v
            if (u / (r * .55)) ** 2 + (v / r) ** 2 <= 1: corte[(px, py)] = math.hypot(u / (r * .55), v / r); continue
            fim = comp + math.sin(v * 1.7) * .8
            if not (0 <= u <= fim and abs(v) <= r): continue
            t = v / r; n = 4 if t < -.72 else 3 if t < -.3 else 2 if t < .35 else 1
            m = {'liso': 0, 'sulcos': -1 if int(v + 20) % 2 and ruido(int(u / 3), int(v + 20)) > .25 else 0,
                 'escamas': -1 if (int(u / 2.5) + int((v + 20) / 2)) % 2 else 0, 'losangos': -1 if (u + v * 1.4) % 5 < 1 or (u - v * 1.4 + 50) % 5 < 1 else 0,
                 'aneis': -2 if u % 5 < 1 else 0, 'lascas': -1 if ruido(int(u / 2), int(v + 20)) > .62 else 0, 'betula': 0}[textura]
            tom = casca[max(0, min(4, n + m))]
            if textura == 'betula' and int(u) % 4 == 1 and abs(t - (ruido(int(u), 5) * 1.6 - .8)) < .42: tom = cor('3b3440')
            corpo[(px, py)] = tom
    forma = set(corpo) | set(corte)
    for (a, b) in forma:
        for v in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
            if v in ic.p and v not in forma: ic.p[v] = mistura(ic.p[v], CONTORNO, .72)
    for q, k in corpo.items(): ic.cobrir([q], k)
    for q, d in corte.items():
        ic.cobrir([q], casca[1] if d > .84 else miolo[2] if .36 < d < .58 else (cor(cerne) if cerne and d <= .36 else miolo[3]))
    return ic


def feixe(ic, casca, miolo, laco):
    for dx, dy in ((5, -5), (9, -1), (0, 0), (4, 4), (-1, 5)): tora(ic, 7 + dx, 21 + dy, 45, 15, 2.6, casca, miolo)
    return ic.volume(traco((11, 12), (20, 22), 2.4), laco)


def tronco(ic, casca, miolo, textura, cerne=None, r=9, alt=13, y=9):
    """Toco em pé, com o corte virado para cima."""
    casca = rampa(casca); corpo = poligono((16 - r, y), (16 + r, y), (16 + r, y + alt), (16 + r + 3, y + alt + 4), (16 + 3, y + alt + 2), (16, y + alt + 4), (16 - 4, y + alt + 2), (16 - r - 3, y + alt + 4), (16 - r, y + alt))
    for (px, py) in corpo:
        t = (px + .5 - 16) / r; n = 4 if t < -.75 else 3 if t < -.25 else 2 if t < .4 else 1
        if textura == 'sulcos' and px % 3 == 0 and ruido(px, py // 3) > .2: n -= 1
        if textura == 'escamas' and (px // 2 + py // 2) % 2: n -= 1
        if textura == 'losangos' and ((px + py) % 5 == 0 or (px - py) % 5 == 0): n -= 1
        ic.cobrir([(px, py)], casca[max(0, n)])
    m = rampa(miolo)
    for (px, py) in elipse(16, y, r, r * .45):
        d = math.hypot((px + .5 - 16) / r, (py + .5 - y) / (r * .45))
        ic.cobrir([(px, py)], casca[1] if d > .86 else m[2] if .34 < d < .56 else cor(cerne) if cerne and d <= .34 else m[3])
    return ic


def meia(ic, casca, miolo, textura='liso', veio='sulcos'):
    """Tora rachada ao meio, mostrando o veio."""
    tora(ic, 8, 23, 45, 22, 6.5, casca, miolo, textura); m = rampa(miolo); c = math.sqrt(.5)
    for (px, py) in list(ic.p):
        dx, dy = px + .5 - 8, py + .5 - 23; u, v = dx * c - dy * c, dy * c + dx * c
        if u > 2.2 and v < 2: ic.cobrir([(px, py)], m[1] if v > 1 else m[2 if int(v + 20 + math.sin(u / 3)) % 3 == 0 else 3 if v > -5 else 4])
    return ic


def galhos(ic, casca, *segmentos):
    for p, q, e in segmentos: ic.volume(traco(p, q, e, e * .6), casca)
    return ic


def bolota(ic, x, y): ic.volume(elipse(x, y + 1.5, 1.7, 2.4), 'c9913f'); ic.volume(elipse(x, y - .6, 2.3, 1.4), '6d4a2a')


def desenhar():
    d = {}
    def novo(nome): d[nome] = Icone(); return d[nome]
    comum, p = 'material.', 'material.prestigio.lenhador.'
    # Giúis: pinheiro. Casca avermelhada em placas, agulhas e pinha.
    i = novo(comum + 'giuis'); tora(i, 9, 24, 45, 19, 5, 'a4552f', 'f0b46c', 'escamas')
    for g in (70, 95, 120, 145, 170): folha(i, 18, 13, g, 9, 1.6, '3f8a4a', 'agulha')
    i.volume(elipse(24, 24, 3, 4), '8a5a34'); i.cobrir([(23, 23), (25, 24), (23, 26), (24, 21)], '4d2f22')
    # Beith: bétula. Casca branca com riscos escuros.
    i = novo(comum + 'beith'); tora(i, 8, 24, 45, 23, 5.2, 'e6e2da', 'f3d3a0', 'betula'); folha(i, 14, 9, 150, 8, 6, 'a8c545', 'serrilha')
    # Fearn: amieiro. Corte que fica vermelho, pequenas pinhas.
    i = novo(comum + 'fearn'); tora(i, 20, 21, 135, 21, 5.6, '6f6a5c', 'd9643a', 'lascas', 'a83a2a')
    for x, y in ((24, 8), (27, 12)): i.volume(elipse(x, y, 1.9, 2.4), '5a3f2e')
    i.volume(traco((20, 10), (27, 9), 1.2), '6f6a5c')
    # Saileach: salgueiro. Ramo curvo com folhas compridas pendentes.
    i = novo(comum + 'saileach'); i.volume(curva([(4, 24), (10, 8), (22, 5), (28, 9)], 6, 3), '9a8a4e')
    for x, y, t in ((11, 13, 11), (15, 10, 14), (19, 9, 12), (23, 8, 15), (27, 10, 11)): folha(i, x, y, 268, t, 3, '8fbf4d', 'lanca')
    i.volume(elipse(5, 24.5, 2.4, 3), 'ead09a')
    # Coll: aveleira. Varas finas amarradas e avelãs.
    i = novo(comum + 'coll'); feixe(i, '9c7350', 'f2d7a6', 'd8c08a')
    for x, y in ((24, 23), (27, 19)): i.volume(elipse(x, y, 2.4, 2.4), 'c98a45'); i.cobrir([(x - 1, y - 2), (x, y - 2)], '7fae45')
    # Fuinseog: freixo. Casca cinza em losangos, madeira clara rachada.
    i = novo(comum + 'fuinseog'); meia(i, '8f938d', 'f4e2bd', 'losangos')
    # Dair: carvalho. Toco largo, folha lobada e bolotas.
    i = novo(comum + 'dair'); tronco(i, '7a5535', 'e2ab66', 'sulcos', '9a5f35'); folha(i, 25, 14, 100, 11, 7, '5f9a3c', 'lobada', True); bolota(i, 5, 23)
    # Iúr: teixo. Cerne laranja, borda clara, frutinhos vermelhos.
    i = novo(comum + 'iur'); meia(i, '6b3a34', 'e0702c', 'lascas')
    for q in ((13, 12), (15, 10), (17, 8), (19, 6), (12, 14)): i.ponto(*q, 'f6d79a')
    for x, y in ((8, 9), (12, 6)): i.volume(elipse(x, y, 1.9, 1.9), 'e23b3b')
    folha(i, 10, 11, 200, 7, 1.6, '2f7046', 'agulha')

    # Ceo: névoa. Tora pálida engolida por faixas de bruma.
    i = novo(p + 'ceo'); tora(i, 9, 22, 45, 21, 5, '8d9aa6', 'dfe9ea', 'lascas'); i.contorno()
    for x, y, l in ((2, 18, 15), (12, 23, 17), (15, 13, 14), (5, 27, 13)):
        i.cobrir([(x + n, y) for n in range(l)], 'eef7f8'); i.cobrir([(x + 2 + n, y + 1) for n in range(l - 4)], 'b9ccd4')
    # Oíche: noite. Casca azul-escura salpicada de estrelas.
    i = novo(p + 'oiche'); tronco(i, '2f3570', '5a63b8', 'liso', 'f6e27a', 8, 15, 8)
    for q in ((10, 15), (14, 20), (20, 14), (18, 23), (12, 24), (22, 19)): i.ponto(*q, 'fff3b0')
    # Draíocht: magia. Tronco torcido com runas acesas.
    i = novo(p + 'draiocht'); i.volume(curva([(6, 28), (2, 14), (28, 20), (24, 3)], 8, 5), '6d4598'); i.volume(elipse(6.5, 27, 3.6, 2.6), 'c99cf0')
    for q in ((8, 21), (9, 20), (9, 22), (14, 18), (15, 17), (16, 18), (21, 14), (22, 13), (22, 15), (24, 8), (25, 7)): i.ponto(*q, '7df6ff')
    # Aisling: sonho. Meia tora rosada de onde brotam nuvens.
    i = novo(p + 'aisling'); meia(i, 'a56aa8', 'f7c3da')
    for x, y, r in ((21, 21, 3.6), (25, 20, 3.2), (23, 17.5, 3)): i.volume(elipse(x, y, r, r * .85), 'e9e4ff', separar=False)
    # Spiorad: espírito. Tora oca com chama azul por dentro.
    i = novo(p + 'spiorad'); tora(i, 11, 21, 40, 19, 6.8, '5f7f86', '12313d', 'sulcos', '0c1f2a'); chama(i, 11, 25, 7, 13, ('2a8fb8', '4fd0e8', 'b8f7ff', 'ffffff'))
    # Síoraí: eterno. Galho que se fecha em anel, sempre com folhas.
    i = novo(p + 'siorai'); i.volume(elipse(16, 16, 11, 11) - elipse(16, 16, 6.6, 6.6), '94673c')
    for g in range(0, 360, 60): folha(i, 16 + 9 * math.cos(math.radians(g)), 16 - 9 * math.sin(math.radians(g)), g + 55, 7, 4, '58b368', 'oval', True)
    # Treibh: tribo. Três toras iguais amarradas com faixas pintadas.
    i = novo(p + 'treibh')
    for x, y in ((14, 17), (6, 22), (14, 26)): tora(i, x, y, 20, 15, 4, 'a86a3f', 'f0c48a')
    i.volume(traco((17, 9), (23, 26), 2.6), 'cf3f3a'); i.volume(traco((20, 8), (26, 25), 1.6), 'f2e3c2')
    # Dún: forte. Estacas de paliçada.
    i = novo(p + 'dun')
    for x, h in ((5, 8), (11, 5), (17, 7), (23, 4)): i.volume(poligono((x, h + 5), (x + 2.5, h), (x + 5, h + 5), (x + 5, 28), (x, 28)), '80603f')
    i.volume(poligono((3, 14), (29, 14), (29, 17), (3, 17)), '5b5f6e'); i.volume(poligono((3, 22), (29, 22), (29, 25), (3, 25)), '5b5f6e')
    # Ríocht: reino. Tora nobre com cintas de ouro.
    i = novo(p + 'riocht'); tora(i, 8, 23, 45, 22, 5.8, '7a2f3c', 'f3b57c', 'liso')
    for x, y in ((14, 17), (20, 11)): i.volume(traco((x - 4, y - 4), (x + 4, y + 4), 2.8), 'f2b632')
    # Ríshliocht: linhagem real. Toco com coroa.
    i = novo(p + 'rishliocht'); tronco(i, '5d3f63', 'e8b98c', 'sulcos', None, 8, 11, 14)
    i.volume(poligono((8, 14), (8, 5), (12, 9), (16, 3), (20, 9), (24, 5), (24, 14)), 'f5c03a'); i.cobrir([(16, 10), (16, 11), (15, 10)], 'e23b4c'); i.cobrir([(11, 11), (21, 11)], '4fc3e8')
    # Oidhreacht: herança. Tora antiga com broto novo.
    i = novo(p + 'oidhreacht'); tora(i, 6, 22, 8, 21, 6.4, '776252', 'c9a27a', 'losangos', '6e4a35'); i.volume(traco((17, 16), (18, 7), 1.5), '6fae4a'); folha(i, 18, 9, 25, 9, 5, '8edb5c', 'oval'); folha(i, 18, 8, 150, 9, 5, '8edb5c', 'oval')
    # Seanchas: saberes antigos. Tábua entalhada com a história.
    i = novo(p + 'seanchas'); i.volume(poligono((6, 6), (22, 3), (27, 25), (11, 29)), 'b57f4c')
    for n, (a, b) in enumerate(((9, 20), (10, 21), (11, 19), (12, 23), (13, 21))):
        for x in range(a, b):
            if ruido(n, x) > .22: i.ponto(x, 10 + n * 3 - round((x - 9) * .19), '5e3524')
    # Bile: árvore sagrada. Toco com fitas de promessa.
    i = novo(p + 'bile'); tronco(i, '8a7a5c', 'f0dcae', 'sulcos', '8edb5c', 8, 15, 8)
    for x, c, h in ((9, 'e0483f', 11), (13, 'f2e6c8', 8), (17, '3f8fd8', 12), (21, 'f0b93a', 9)): i.volume(poligono((x, 12), (x + 2.6, 12), (x + 2, 12 + h), (x + .6, 12 + h - 2)), c)
    i.volume(poligono((7, 11), (25, 11), (25, 13), (7, 13)), 'd9b56a')
    # Eó Mugna: a árvore que dava maçã, avelã e bolota ao mesmo tempo.
    i = novo(p + 'eo-mugna'); i.volume(curva([(5, 27), (13, 22), (14, 12), (26, 6)], 6.5, 3), '7d5636'); galhos(i, '7d5636', ((15, 16), (25, 19), 3)); i.volume(elipse(5.5, 26, 2.6, 3), 'eec084')
    i.volume(elipse(25, 22.5, 3.3, 3.2), 'e2413b'); bolota(i, 18, 6); i.volume(elipse(27, 11, 2.2, 2.4), 'c98a45'); folha(i, 14, 12, 160, 9, 6, '5fae45', 'lobada')
    # Bile Tortan: o freixo de Tortu. Tronco caído, partido no meio.
    i = novo(p + 'bile-tortan'); tora(i, 6, 23, 30, 11, 5.4, 'a3a08f', 'f1dfb2', 'losangos'); tora(i, 18, 12, 30, 10, 5, 'a3a08f', 'f1dfb2', 'losangos')
    for x, y in ((14, 14), (17, 18), (15, 17)): i.volume(poligono((x, y), (x + 3, y - 1), (x + 1, y + 3)), 'f1dfb2')
    # Eó Rossa: o teixo reto e firme. Pilar de cerne vermelho.
    i = novo(p + 'eo-rossa'); i.volume(poligono((10, 3), (22, 3), (22, 29), (10, 29)), 'b8372e'); i.volume(poligono((7, 2), (25, 2), (25, 6), (7, 6)), '6b2b2c'); i.volume(poligono((7, 26), (25, 26), (25, 30), (7, 30)), '6b2b2c')
    for y in (9, 13, 17, 21): i.cobrir([(15, y), (16, y + 1), (17, y), (14, y + 1), (18, y + 1)], 'ffbe8a')
    # Craeb Dáithí: o ramo de Dáithí. Galho bifurcado com folhas de cobre.
    i = novo(p + 'craeb-daithi'); galhos(i, '5b4a52', ((8, 29), (15, 17), 5), ((15, 18), (7, 7), 3.4), ((15, 18), (25, 8), 3.4))
    for x, y, g in ((7, 8, 100), (9, 11, 175), (22, 11, 20), (25, 9, 80), (17, 14, 95), (12, 13, 60)): folha(i, x, y, g, 8, 5, 'e0843a', 'oval', True)
    # Craeb Uisnig: o ramo do centro da Irlanda. Galho dourado que brilha.
    i = novo(p + 'craeb-uisnig'); i.volume(curva([(5, 28), (15, 25), (14, 12), (22, 4)], 5, 2.4), 'e8c25a')
    for x, y, g in ((12, 21, 170), (15, 18, 10), (14, 13, 165), (17, 10, 15), (21, 5, 60), (18, 7, 150)): folha(i, x, y, g, 8.5, 5, 'fff0a0', 'lanca', True)
    i.contorno().cintilar((26, 22), (5, 7), (28, 11))
    return d
