"""Gera um ícone de 32x32 para cada item do jogo, sem repetir desenho.

Uso: python3 ferramentas/arte/montarIconesDosItens.py [pasta-do-crawl pasta-do-psy88620]
Sem as pastas, refaz só os desenhos do projeto; com elas (clones das fontes CC0), refaz também as peças aproveitadas.
"""
import sys
from collections import deque
from pathlib import Path

from PIL import Image

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from iconesDosItens import equipamentos, ervas, espolios, fontes, lingotes, madeiras, minerios, mosteiro, peixes, refeicoes  # noqa: E402
from iconesDosItens.pincel import CONTORNO  # noqa: E402

DESTINO = Path(__file__).resolve().parents[2] / 'aplicativos/jogo/publico/arte/icones'


def limpar(imagem):
    """Troca o contorno e a sombra pretos da fonte pelo contorno de 1 pixel usado no jogo."""
    im = imagem.convert('RGBA'); px = im.load(); l, a = im.size
    preto = lambda x, y: px[x, y][3] < 128 or max(px[x, y][:3]) < 14
    fora, fila = set(), deque((x, y) for x in range(l) for y in range(a) if (x in (0, l - 1) or y in (0, a - 1)) and preto(x, y))
    while fila:
        x, y = fila.popleft()
        if (x, y) in fora: continue
        fora.add((x, y)); fila.extend((i, j) for i, j in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)) if 0 <= i < l and 0 <= j < a and (i, j) not in fora and preto(i, j))
    corpo = {(x, y) for x in range(l) for y in range(a)} - fora
    xs, ys = [q[0] for q in corpo], [q[1] for q in corpo]; dx, dy = (32 - min(xs) - max(xs) - 1) // 2, (32 - min(ys) - max(ys) - 1) // 2
    novo = Image.new('RGBA', (32, 32)); np = novo.load()
    dentro = lambda x, y: 0 <= x < 32 and 0 <= y < 32
    for x, y in corpo:
        for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if dentro(x + dx + i, y + dy + j): np[x + dx + i, y + dy + j] = CONTORNO + (255,)
    for x, y in corpo:
        if dentro(x + dx, y + dy): np[x + dx, y + dy] = (CONTORNO if max(px[x, y][:3]) < 14 else px[x, y][:3]) + (255,)
    return novo


def principal(crawl=None, psy=None):
    (DESTINO / 'itens').mkdir(parents=True, exist_ok=True)
    for modulo in (madeiras, minerios, lingotes, peixes, ervas, refeicoes, equipamentos, espolios, mosteiro):
        for nome, icone in modulo.desenhar().items(): icone.contorno().salvar(DESTINO / 'itens', nome)
    for pasta, raiz, base, pecas, tratar in (('crawl', crawl, fontes.CRAWL_PASTA, fontes.CRAWL, limpar), ('psy88620', psy, fontes.PSY_PASTA, fontes.PSY, lambda im: im.convert('RGBA'))):
        if not raiz: continue
        (DESTINO / pasta).mkdir(parents=True, exist_ok=True)
        for nome, origem in pecas.items(): tratar(Image.open(Path(raiz) / base / f'{origem}.png')).save(DESTINO / pasta / f'{nome}.png', optimize=True)
    if crawl:
        for nome, origem in fontes.CRAWL_TECNICAS.items():
            arquivo = next((Path(crawl) / fontes.CRAWL_PASTA_DAS_TECNICAS).rglob(f'{origem}.png'))
            Image.open(arquivo).convert('RGBA').save(DESTINO / 'crawl' / f'habilidade.{nome}.png', optimize=True)
    if psy:
        pasta = DESTINO.parent / 'retorno'; pasta.mkdir(exist_ok=True)
        for nome, origem in fontes.PSY_RETORNO.items():
            quadros = [Image.open(Path(psy) / f'{origem}{n}.png').convert('RGBA') for n in ((1, 2, 3, 4) if origem.endswith('_') else ('',))]
            tira = Image.new('RGBA', (32 * len(quadros), 32))
            for i, quadro in enumerate(quadros): tira.paste(quadro, (32 * i, 0))
            tira.save(pasta / f'{nome}.png', optimize=True)


if __name__ == '__main__': principal(*sys.argv[1:3])
