"""Lingotes e ligas: formato muda com o metal; ligas de Prestígio levam gravado o sinal do minério de origem."""
from .pincel import Icone, chama, cor, cristal, curva, elipse, gravar, poligono, rampa, rocha, traco
from .minerios import cubo


def barra(ic, x, y, c, l=18, a=6, f=7):
    """Barra deitada em perspectiva; (x, y) é o canto inferior esquerdo da frente."""
    t = rampa(c); base = {'frente': poligono((x, y), (x + 1.5, y - a), (x + l - 1.5, y - a), (x + l, y)), 'topo': poligono((x + 1.5, y - a), (x + 1.5 + f, y - a - f * .7), (x + l - 1.5 + f, y - a - f * .7), (x + l - 1.5, y - a)),
                          'lado': poligono((x + l, y), (x + l - 1.5, y - a), (x + l - 1.5 + f, y - a - f * .7), (x + l + f, y - f * .7))}
    tudo = set().union(*base.values()); ic.volume(tudo, t)
    ic.cobrir(base['frente'], t[2]); ic.cobrir(base['topo'], t[3]); ic.cobrir(base['lado'], t[1])
    ic.cobrir([q for q in base['topo'] if (q[0], q[1] - 1) not in base['topo'] or (q[0] - 1, q[1]) not in base['topo']], t[4])
    return ic


def liga(ic, nome, c, forma, tinta):
    if forma == 'tablete': ic.volume(poligono((7, 4), (25, 4), (27, 6), (27, 26), (25, 28), (7, 28), (5, 26), (5, 6)), c); ic.volume(poligono((9, 8), (23, 8), (23, 24), (9, 24)), rampa(c), -1); gravar(ic, nome, 14, 14, tinta)
    elif forma == 'disco': ic.volume(elipse(16, 16, 13, 13), c); ic.volume(elipse(16, 16, 9.4, 9.4), rampa(c), -1); gravar(ic, nome, 14, 14, tinta)
    elif forma == 'hexagono': ic.volume(poligono((16, 2), (28, 9), (28, 23), (16, 30), (4, 23), (4, 9)), c); ic.volume(poligono((16, 7), (24, 11.5), (24, 20.5), (16, 25), (8, 20.5), (8, 11.5)), rampa(c), -1); gravar(ic, nome, 14, 14, tinta)
    elif forma == 'losango': ic.volume(poligono((16, 1), (30, 16), (16, 31), (2, 16)), c); ic.volume(poligono((16, 7), (25, 16), (16, 25), (7, 16)), rampa(c), -1); gravar(ic, nome, 14, 14, tinta)
    elif forma == 'barra': barra(ic, 2, 27, c, 20, 11, 8); gravar(ic, nome, 10, 19, tinta)
    elif forma == 'dupla': barra(ic, 5, 28, c, 18, 7, 7); barra(ic, 2, 20, c, 18, 8, 8); gravar(ic, nome, 9, 14, tinta)
    elif forma == 'escudo': ic.volume(poligono((4, 4), (28, 4), (28, 17), (23, 25), (16, 30), (9, 25), (4, 17)), c); gravar(ic, nome, 14, 12, tinta)
    elif forma == 'machado': ic.volume(poligono((3, 6), (11, 9), (21, 9), (29, 6), (29, 26), (21, 23), (11, 23), (3, 26)), c); gravar(ic, nome, 14, 14, tinta)
    return ic


def desenhar():
    d = {}
    def novo(nome): d[nome] = Icone(); return d[nome]
    c, p = 'material.', 'material.prestigio.metalurgia.'
    i = novo(c + 'tratada-cloch')  # pedra lavrada em blocos encaixados
    for x, y in ((12, 5), (3, 13), (12, 18)): cubo(i, x, y, 8 if x != 3 else 7, 'a7adba')
    i = novo(c + 'lingote-stan'); barra(i, 3, 25, 'cdd6d8', 19, 7, 7)
    i = novo(c + 'lingote-copar'); barra(i, 6, 28, 'd9743a', 18, 6, 6); barra(i, 3, 20, 'e5834a', 18, 6, 6)
    i = novo(c + 'lingote-iarann'); barra(i, 1, 27, '7c8496', 21, 12, 8); i.cobrir([(5, 19), (6, 20), (5, 21), (17, 19), (16, 20), (17, 21)], '4c5268')
    i = novo(c + 'cre-umha')  # bronze: cobre e estanho fundidos na mesma barra, com pátina
    barra(i, 5, 28, 'b8842e', 17, 13, 8); barra(i, 8, 13, 'c8d2d4', 7, 4, 3); barra(i, 17, 13, 'e07a3c', 7, 4, 3); i.cobrir([(8, 26), (9, 26), (8, 25), (19, 20), (20, 20), (20, 21), (25, 22), (25, 23)], '6f9c74')
    i = novo(c + 'lingote-luaidhe')  # chumbo em pão arredondado
    i.volume(elipse(16, 18, 14, 8.5), '626b82'); i.volume(elipse(15, 15.5, 9.5, 4), rampa('7d879f'), 0)
    i = novo(c + 'placa-fundicao-pesada'); i.volume(poligono((3, 7), (29, 5), (29, 25), (3, 27)), '5a6072')
    for q in ((6, 10), (25, 8), (6, 23), (25, 21), (15, 9), (15, 22)): i.volume(elipse(q[0] + 1, q[1] + 1, 1.7, 1.7), 'aab2c4')
    i = novo(c + 'lingote-airgead')  # prata em três barrinhas
    for x, y in ((9, 29), (5, 22), (2, 15)): barra(i, x, y, 'dbe3f0', 15, 4, 6)
    i = novo(c + 'cruach')  # aço em varas amarradas
    for x, y in ((14, 24), (5, 22), (10, 27), (9, 19)): i.volume(traco((x - 3, y), (x + 13, y - 14), 4), '9fb0c8')
    i.volume(traco((9, 13), (20, 24), 3), '4c5a78')
    i = novo(c + 'lingote-or')  # ouro em pirâmide
    barra(i, 1, 28, 'f0ae26', 12, 6, 4); barra(i, 15, 28, 'f0ae26', 12, 6, 4); barra(i, 8, 19, 'f7c53c', 12, 6, 4)
    i = novo(c + 'metais-nobres'); barra(i, 6, 28, 'dbe3f0', 18, 7, 7); barra(i, 3, 19, 'f0b52e', 18, 7, 7)
    i = novo(c + 'grianchloch-refinado')  # quartzo lapidado
    t = rampa('f3e6a8')
    for pts, n in ((((5, 12), (11, 4), (13, 12)), 4), (((11, 4), (21, 4), (19, 12), (13, 12)), 3), (((21, 4), (27, 12), (19, 12)), 2), (((5, 12), (13, 12), (16, 29)), 3), (((13, 12), (19, 12), (16, 29)), 2), (((19, 12), (27, 12), (16, 29)), 1)): i.cobrir(poligono(*pts), t[n])
    i.contorno().cintilar((9, 8), (24, 20))

    for nome, cores, forma, tinta in (
        ('scath', '4a3a78', 'losango', 'b89cff'), ('gealach', 'a9bbe6', 'disco', 'fff7d0'), ('fuil', 'a3283a', 'tablete', 'ff9a8a'), ('anam', '3f9fb5', 'escudo', 'dffcff'),
        ('realta', 'd8ae3a', 'hexagono', 'fff6c0'), ('cath', '8a4450', 'machado', 'f7c9b4'), ('mionn', '3f63c4', 'barra', 'ffd95c'), ('creacht', '6d5f8c', 'dupla', 'ff5e6c'),
        ('cogadh', 'b03a2c', 'escudo', 'ffd08a'), ('brigid', 'd8632a', 'barra', 'fff0a0'), ('nuada', 'c3d0e2', 'tablete', '3b7fd0'), ('goibniu', '58688a', 'machado', 'ffa94d'),
        ('lugh', 'f2b62c', 'disco', 'fffbe0'), ('morrigan', '363a52', 'hexagono', 'e0455c'), ('dagda', '3f8a5e', 'dupla', 'ffd95c')):
        liga(novo(p + 'liga-de-' + nome), nome, cores, forma, tinta)
    i = novo(p + 'cuimhne-estabilizado')  # a memória presa num aro
    i.volume(elipse(16, 15, 10, 10), '49b4c6'); i.cobrir(curva([(16, 15), (21, 13), (19, 21), (10, 19), (10, 9), (18, 8)], 1.3), 'd8ffff'); i.volume(elipse(16, 15, 13, 13) - elipse(16, 15, 10.4, 10.4), 'c79a45'); i.volume(poligono((9, 26), (23, 26), (26, 30), (6, 30)), 'c79a45')
    i = novo(p + 'vidro-de-luaith')  # placa de vidro de cinzas
    i.volume(poligono((6, 5), (24, 2), (27, 26), (9, 30)), '8fb3b5'); i.cobrir(traco((10, 14), (18, 6), 1.6) | traco((11, 19), (23, 7), 1.2), 'eefcfa')
    for q in ((14, 22), (19, 17), (21, 23), (13, 25), (22, 14)): i.ponto(*q, 'ff9a55')
    i = novo(p + 'fothrach-reforcado')  # bloco antigo com cintas de ferro
    i.volume(poligono((4, 9), (28, 9), (28, 28), (4, 28)), 'b7aa8d'); i.volume(poligono((4, 9), (9, 4), (30, 4), (28, 9)), 'cfc3a6'); i.cobrir([(12, 15), (13, 16), (13, 17), (14, 18), (20, 21), (21, 22), (20, 23)], '7a6e5c')
    for x in (7, 21): i.volume(poligono((x, 9), (x + 4, 9), (x + 4, 28), (x, 28)), '565d70'); i.cobrir([(x + 1, 12), (x + 1, 24)], 'd3d9e6')
    return d
