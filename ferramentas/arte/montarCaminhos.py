"""Monta criaturas, objetos e fundos dos caminhos da Aventura.

Uso: python3 ferramentas/arte/montarCaminhos.py <pasta-packs>
A pasta é "packs" de github.com/psy88620/game-assets (CC0). Requer Pillow.
A mesma entrada sempre produz as mesmas imagens.

Saídas em publico/arte/caminhos:
- criaturas/<nome>.png: 16 quadros em linha (parado, ataque, dano e queda, quatro de cada), olhando para a direita;
- objetos.png: um objeto por linha, na ordem de OBJETOS, com quatro quadros de 32 x 32;
- fundos/<lugar>.png: 400 x 224, com o chão a partir da linha 168.
"""
import sys
from pathlib import Path

from PIL import Image

DESTINO = Path(__file__).resolve().parents[2] / 'aplicativos/jogo/publico/arte/caminhos'
CRIATURAS = {
    'rato': 'rat', 'cogumelo': 'mushroom_monster', 'gosma': 'slime', 'aranha': 'spider', 'tronco': 'treant', 'rei-gosma': 'slime_king',
    'morcego': 'bat', 'esqueleto': 'skeleton', 'fantasma': 'ghost', 'bau': 'mimic', 'cavaleiro': 'dark_knight', 'rei-esquecido': 'lich',
    'duende': 'goblin', 'ogro': 'orc', 'chama': 'fire_spirit', 'golem': 'golem', 'dragao-jovem': 'baby_dragon', 'dragao': 'dragon',
}
# Só existem andando: os outros gestos saem dos mesmos quadros.
ANDARILHOS = {'galinha': 'chicken', 'porco': 'pig'}
# A ordem é a mesma de OBJETOS em fonte/funcionalidades/aventura/caminhos/lugares.ts. Um nome só vale para os quatro quadros.
OBJETOS = [
    'break_barrel/break_barrel_', 'break_crate/break_crate_', 'break_pot/break_pot_', 'break_crystal/break_crystal_',
    'chest_wood/chest_wood_', 'chest_gold/chest_gold_', 'lever/lever_', 'torch_flame/torch_flame_', 'campfire/campfire_', 'banner/banner_',
    'oak_tree', 'pine_tree', 'bush', 'flower_bush', 'stump', 'rocks', 'boulder', 'haystack', 'signpost',
]
LARGURA, ALTURA, CHAO = 400, 224, 168


def abrir(arquivo):
    return Image.open(arquivo).convert('RGBA')


def tira(quadros):
    l, a = quadros[0].size
    folha = Image.new('RGBA', (l * len(quadros), a))
    for k, quadro in enumerate(quadros): folha.paste(quadro, (k * l, 0))
    return folha


def salvar(imagem, destino, cores=None):
    destino.parent.mkdir(parents=True, exist_ok=True)
    if cores: imagem = imagem.convert('RGB').quantize(cores, dither=Image.Dither.NONE)
    imagem.save(destino, optimize=True)


def deslocar(quadro, x, y):
    novo = Image.new('RGBA', quadro.size); novo.paste(quadro, (x, y)); return novo


def tombar(quadro):
    """Vira de barriga para cima e apoia na linha dos pés."""
    virado = quadro.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
    return deslocar(virado, 0, quadro.getbbox()[3] - virado.getbbox()[3])


def andarilho(pasta, nome):
    q = [abrir(pasta / f'{nome}_right_{i}.png') for i in range(1, 5)]
    parado = [q[0], q[0], q[2], q[0]]
    ataque = [deslocar(q[1], -1, 0), deslocar(q[1], 1, -3), deslocar(q[3], 2, -1), q[0]]
    dano = [deslocar(q[0], -2, -1), deslocar(q[0], -1, 0), q[0], q[0]]
    queda = [deslocar(q[0], -1, -3), tombar(q[1]), tombar(q[0]), tombar(q[0])]
    return tira(parado + ataque + dano + queda)


def mato(imagem, linha, claro, escuro, passo):
    """Tufos em posições fixas quebram a faixa lisa do chão."""
    p = imagem.load()
    for k in range(150):
        x, y = (k * 67 + 11) % LARGURA, linha + 6 + (k * passo) % (ALTURA - linha - 10)
        for dx, dy, cor in ((0, 0, claro), (1, -1, claro), (2, 0, escuro)):
            p[(x + dx) % LARGURA, y + dy] = cor


def fundo_do_bosque(b):
    f = Image.new('RGBA', (440, 225))
    for camada, sobe in (('far', 0), ('mid', 18), ('near', 26)):
        c = abrir(b / f'forest/forest_{camada}.png'); f.alpha_composite(c.crop((0, sobe, 440, 225)))
    f = f.crop((20, 0, 420, ALTURA)); chao = (47, 105, 52, 255)
    f.paste(chao, (0, CHAO, LARGURA, ALTURA)); f.paste((31, 76, 45, 255), (0, CHAO, LARGURA, CHAO + 2))
    mato(f, CHAO, (84, 148, 66, 255), (31, 76, 45, 255), 13)
    return f


def fundo_do_castelo(b):
    c = abrir(b / 'castle/castle_night.png').crop((20, 0, 420, 225)); f = Image.new('RGBA', (LARGURA, ALTURA))
    f.paste(c.crop((0, 13, LARGURA, 225)), (0, 0)); piso = c.crop((0, 181, LARGURA, 213))
    for y in (CHAO, CHAO + 32): f.paste(piso, (0, y))
    return f


def fundo_da_gruta(b):
    f = Image.new('RGBA', (440, 225))
    for camada, sobe in (('far', 0), ('mid', 32)):
        c = abrir(b / f'cave/cave_{camada}.png'); f.alpha_composite(c.crop((0, sobe, 440, 225)))
    teto = abrir(b / 'cave/cave_mid.png').crop((0, 0, 440, 90)); f.alpha_composite(teto)
    f = f.crop((20, 0, 420, ALTURA)); f.paste((58, 43, 66, 255), (0, CHAO, LARGURA, ALTURA)); f.paste((84, 62, 88, 255), (0, CHAO, LARGURA, CHAO + 2))
    mato(f, CHAO, (92, 68, 94, 255), (38, 27, 46, 255), 11)
    return f


if __name__ == '__main__':
    packs = Path(sys.argv[1])
    for nome, origem in CRIATURAS.items():
        pasta = next(packs.glob(f'*/{origem}_combat'))
        salvar(tira([abrir(pasta / f'{origem}_{gesto}_{i}.png') for gesto in ('idle', 'attack', 'hurt', 'death') for i in range(1, 5)]), DESTINO / f'criaturas/{nome}.png')
    for nome, origem in ANDARILHOS.items(): salvar(andarilho(packs / f'characters/{origem}_walk4', origem), DESTINO / f'criaturas/{nome}.png')
    folha = Image.new('RGBA', (128, 32 * len(OBJETOS)))
    for linha, nome in enumerate(OBJETOS):
        for k in range(4):
            arquivo = packs / 'objects' / f'{nome}{k + 1}.png' if nome.endswith('_') else next((packs / 'objects').glob(f'*/{nome}.png'))
            folha.paste(abrir(arquivo), (k * 32, linha * 32))
    salvar(folha, DESTINO / 'objetos.png')
    for nome, montar in (('bosque', fundo_do_bosque), ('castelo', fundo_do_castelo), ('gruta', fundo_da_gruta)):
        salvar(montar(packs / 'backgrounds'), DESTINO / f'fundos/{nome}.png', 96)
