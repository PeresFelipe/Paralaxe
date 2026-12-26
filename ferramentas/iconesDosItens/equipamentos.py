"""Equipamentos sem peça pronta nos pacotes livres. Cada arco usa a cor e a textura da madeira que o nomeia."""
from .pincel import Icone, cristal, curva, elipse, folha, mistura, poligono, rampa, traco


def arco(madeira, pontos, corda, esp=3, punho='6b3a2c'):
    i = Icone(); i.cobrir(traco(*corda, 1), 'e9e2d0'); i.volume(curva(pontos, esp, esp * .55), madeira); i.volume(curva(pontos[::-1], esp, esp * .55), madeira, separar=False)
    m = [(x, y) for x, y in curva(pontos, esp + 1.4) if abs(x - y) < 4]
    if m and punho: i.volume(m, punho)
    return i


def desenhar():
    d = {}
    def novo(nome): d[nome] = Icone(); return d[nome]
    a = 'arma.'
    # Beith: bétula branca, curva simples e marcas escuras da casca.
    i = d[a + 'beith-arco'] = arco('e6e0d2', [(4, 28), (2, 11), (11, 2), (28, 4)], ((4, 28), (28, 4)))
    i.cobrir([(4, 23), (5, 23), (4, 18), (5, 18), (18, 4), (18, 5), (23, 4), (23, 5)], '4a4048')
    # Saileach: salgueiro, longo e flexível, ainda com folhas.
    i = d[a + 'saileach-arco'] = arco('9a9a4a', [(5, 30), (2, 6), (6, 2), (30, 5)], ((6, 29), (29, 6)), 2.6, '4f6b3a')
    for x, y, g in ((5, 24, 20), (6, 17, 340), (17, 6, 290), (24, 5, 250)): folha(i, x, y, g, 7, 4, '8fcf5a', 'lanca')
    # Fuinseog: freixo claro, recurvo, com ponteiras de osso.
    i = d[a + 'fuinseog-arco'] = arco('d6a868', [(6, 26), (5, 13), (13, 5), (26, 6)], ((2, 29), (29, 2)), 3.8, '3f5fa8')
    i.volume(curva([(6, 24), (7, 28), (2, 29)], 2.4, 1.4), 'f2ead8'); i.volume(curva([(24, 6), (28, 7), (29, 2)], 2.4, 1.4), 'f2ead8')
    # Iúr e Grianchloch: teixo vermelho com quartzo no punho.
    i = d[a + 'iur-arco-grianchloch'] = arco('a8432e', [(5, 27), (4, 11), (11, 4), (27, 5)], ((5, 27), (27, 5)), 4.4, None)
    for g in (105, 165, 135): cristal(i, 10, 10, g, 10 if g == 135 else 8, 5, 'f3e6a8', .5)
    i.volume(elipse(10.5, 10.5, 2.8, 2.8), 'ffd23f'); i.volume(elipse(5, 27, 2, 2), 'f2b52b'); i.volume(elipse(27, 5, 2, 2), 'f2b52b')
    # Patrulha: arco escuro da guarnição, reforçado com chapas.
    i = d[a + 'patrulha-arco'] = arco('54506a', [(5, 28), (3, 14), (14, 3), (28, 5)], ((5, 28), (28, 5)), 4.4, 'b8283a')
    for q in (((3, 23), (7, 23)), ((4, 18), (8, 18)), ((18, 4), (18, 8)), ((23, 3), (23, 7))): i.volume(traco(*q, 2), 'b9c2d4')
    # Grianchloch: cajado com quartzo que guarda o sol.
    i = novo(a + 'grianchloch-cajado'); i.volume(traco((3, 30), (20, 12), 3), '7a4f34'); i.volume(curva([(17, 16), (13, 8), (21, 2)], 2.6, 1.2), 'e8b32e'); i.volume(curva([(17, 16), (26, 18), (30, 10)], 2.6, 1.2), 'e8b32e')
    cristal(i, 18, 14, 48, 16, 8, 'f6efc8', .45); i.contorno().cintilar((29, 20), (9, 5))

    i = novo('catalisador.simples')  # foco de cristal num suporte de mão
    i.volume(elipse(16, 12, 8.6, 8.6), '8f5fe0'); i.volume(elipse(16, 12, 5, 5) - elipse(17.5, 13.5, 4.6, 4.6), 'd9c2ff', separar=False); i.volume(curva([(6, 9), (5, 22), (16, 22)], 3, 2.4), 'd8a43a'); i.volume(curva([(26, 9), (27, 22), (16, 22)], 3, 2.4), 'd8a43a'); i.volume(poligono((14, 21), (18, 21), (19, 28), (13, 28)), 'd8a43a'); i.volume(poligono((9, 27), (23, 27), (24, 30), (8, 30)), 'b5822a')

    i = novo('armadura.dair-peitoral-hibrido')  # tábuas de carvalho presas por chapas
    c = poligono((8, 6), (12, 5), (16, 9), (20, 5), (24, 6), (25, 14), (24, 27), (16, 30), (8, 27), (7, 14)); i.volume(poligono((3, 7), (10, 4), (11, 12), (3, 14)), '8b93a8'); i.volume(poligono((29, 7), (22, 4), (21, 12), (29, 14)), '8b93a8'); i.volume(c, 'a8683a')
    for x in (12, 16, 20): i.cobrir([q for q in c if q[0] == x and q[1] > 8], '5e3622')
    i.volume({q for q in c if 17 <= q[1] <= 20}, '8b93a8'); i.volume(elipse(16, 18.5, 3.4, 3.4), 'e8b83a'); i.cobrir([(9, 11), (10, 13), (14, 24), (18, 13), (22, 24), (18, 26)], 'd99a5a')

    i = novo('armadura.giuis-bracadeiras')  # talas de pinho amarradas com couro
    for x, y in ((3, 3), (17, 8)):
        p = poligono((x, y), (x + 11, y), (x + 9.5, y + 20), (x + 1.5, y + 20)); i.volume(p, 'd9a05a')
        for k in (4, 7): i.cobrir([q for q in p if q[0] == x + k], '96622f')
        for k in (3, 14): i.volume({q for q in p if y + k <= q[1] <= y + k + 2}, '6b3a2c')
    i = novo('armadura.guarnicao-perneiras')  # calça com joelheiras de aço
    i.volume(poligono((7, 4), (25, 4), (27, 29), (18, 29), (16, 13), (14, 29), (5, 29)), '4d5f8c'); i.volume(poligono((6, 2), (26, 2), (26, 6), (6, 6)), '7a4a30'); i.volume(poligono((14, 2), (18, 2), (18, 6), (14, 6)), 'e8b83a')
    for x in (10, 22): i.volume(elipse(x, 17, 4.2, 4), 'b9c2d4'); i.volume(poligono((x - 3.4, 21), (x + 3.4, 21), (x + 2.6, 28), (x - 2.6, 28)), '96a0b6')
    return d
