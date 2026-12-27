"""Itens e peças de Cill Bháite sem desenho pronto nos pacotes livres."""
from .pincel import Icone, curva, elipse, poligono, traco

BRONZE, VERDETE, PANO, CREME = 'b8783a', '4f9a88', '3f6f94', 'efe2c0'


def sino(i, x, y, tons, escala=1, boca='2a1a30'):
    """Sino de frente; (x, y) é o alto da coroa."""
    p = lambda dx, dy: (x + dx * escala, y + dy * escala)
    i.volume(elipse(*p(0, 1.6), 3 * escala, 2.6 * escala) - elipse(*p(0, 1.6), 1.3 * escala, 1.1 * escala), tons)
    i.volume(poligono(p(-4, 4), p(4, 4), p(6.4, 8), p(7.4, 16), p(10, 20), p(-10, 20), p(-7.4, 16), p(-6.4, 8)), tons)
    i.volume(poligono(p(-10.6, 19), p(10.6, 19), p(10.6, 22), p(-10.6, 22)), tons, -1); i.cobrir(poligono(p(-8, 22), p(8, 22), p(6, 23.4), p(-6, 23.4)), boca)
    return i


def desenhar():
    d = {}
    def novo(nome): d[nome] = Icone(); return d[nome]

    i = novo('item.mosteiro.bronze')  # caco de sino, com a borda gasta pela água
    i.volume(poligono((5, 9), (13, 4), (19, 8), (24, 6), (28, 15), (24, 20), (27, 27), (16, 29), (10, 25), (3, 26), (6, 17)), BRONZE)
    i.cobrir(curva([(7, 20), (15, 25), (25, 22)], 1.2), '6f4327'); i.cobrir(curva([(8, 12), (15, 10), (23, 12)], 1.2), 'f0c06a')
    i.volume(elipse(21, 25, 3.2, 2.2), VERDETE); i.volume(elipse(9, 22, 2.4, 1.8), VERDETE); i.cobrir([(12, 15), (13, 16), (20, 15), (18, 18)], '6fc0a4')

    i = novo('item.clogaire-badalo')  # badalo pendurado na tira de couro
    i.volume(curva([(6, 5), (10, 1), (15, 6)], 2.4), '7a4a30'); i.volume(traco((14, 5), (20, 19), 3.6, 4.4), '8b93a8'); i.volume(elipse(14, 5.5, 3.4, 3.4) - elipse(14, 5.5, 1.3, 1.3), '8b93a8')
    i.volume(elipse(21.5, 23, 6.6, 6.6), BRONZE); i.cobrir(elipse(19.5, 21, 1.6, 1.2), 'fff0c0'); i.volume(poligono((22, 28.5), (26, 27), (26, 31), (23, 31)), BRONZE)

    i = novo('item.mosteiro.pagina-tratado')  # duas mãos na mesma página, com a barra manchada
    i.volume(poligono((6, 3), (24, 2), (26, 8), (25, 28), (20, 29), (16, 27), (11, 30), (6, 28), (7, 15)), CREME)
    for k, y in enumerate((8, 11, 14)): i.cobrir(traco((10, y), (22 - k, y), 1), '6a4a3a')
    for k, y in enumerate((18, 21)): i.cobrir(curva([(10, y), (14, y - 2 + k), (18, y + 2), (22, y)], 1), '3a7a72')
    i.cobrir({(x, y) for x in range(7, 26) for y in range(25, 30) if (x, y) in i.p}, '9fc0b8'); i.volume(elipse(22, 25, 2.6, 2.6), 'b8283a')

    i = sino(novo('reliquia.sino-mudo'), 16, 5, '8b93a8', .98)  # sem badalo; a trinca explica o silêncio
    i.cobrir([(18, 27), (18, 26), (17, 25), (17, 24), (18, 23), (18, 22), (17, 21), (17, 20), (18, 19)], '2a1a30')
    i.volume(curva([(10, 17), (16, 19), (22, 17)], 1.8), VERDETE, separar=False); i.volume(curva([(8, 6), (16, -2), (24, 6)], 1.8), '7a4a30')

    i = novo('mosteiro.anel-da-mare')
    i.volume(elipse(16, 20, 10, 10) - elipse(16, 20, 6.2, 6.2), BRONZE); i.volume(poligono((9, 9), (23, 9), (20, 15), (12, 15)), VERDETE)
    i.volume(elipse(16, 7.5, 5.6, 5), '3fa9c8'); i.cobrir(curva([(12, 8), (15, 5), (17, 10), (20, 7)], 1), 'e4fbff')

    i = novo('armadura.copista-calcas')  # calça dobrada, com a barra molhada
    i.volume(poligono((8, 4), (24, 4), (26, 29), (18, 29), (16, 13), (14, 29), (6, 29)), PANO); i.volume(poligono((7, 2), (25, 2), (25, 6), (7, 6)), '8a6a44'); i.volume(traco((19, 5), (21, 13), 1.6), 'd8c08c')
    i.cobrir({q for q in i.p if q[1] >= 23 and q[0] % 5 != 2 and i.p[q] != (30, 19, 36)}, '28495f'); i.cobrir([(10, 23), (11, 23), (21, 23), (22, 23)], '86c8dc')

    i = novo('conquista.mosteiro-duas-aguas')  # a mesma régua com a água alta e baixa
    i.volume(poligono((13, 1), (19, 1), (19, 31), (13, 31)), '9aa6bc')
    for y in range(4, 30, 4): i.cobrir(traco((14, y), (17, y), 1), '3a4260')
    i.volume(poligono((1, 10), (12, 10), (12, 30), (1, 30)), '3f8fc0'); i.volume(poligono((20, 23), (31, 23), (31, 30), (20, 30)), '3f8fc0'); i.cobrir(traco((1, 10.5), (12, 10.5), 1), 'd8f6ff'); i.cobrir(traco((20, 23.5), (31, 23.5), 1), 'd8f6ff')
    return d
