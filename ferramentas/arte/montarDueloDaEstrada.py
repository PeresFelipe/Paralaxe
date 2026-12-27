"""Monta o fundo e o lobo animado do duelo na Estrada Baixa.

Uso: python3 ferramentas/arte/montarDueloDaEstrada.py <pasta-com-os-pacotes> <pasta-do-lobo>
A primeira pasta é a mesma de montarCenasEmPixel.py, com os pacotes de Kenney (CC0).
A segunda traz "Pixel Wolf", de alizard (CC0): run.png, jump_up.png e jump_fall.png, ampliados oito vezes.
Requer Pillow e NumPy. A mesma entrada sempre produz as mesmas imagens.

Saídas em publico/arte/estrada: fundo.png (200 x 112) e lobo.png (quadros de 66 x 46).
Quadros do lobo: 0-4 corrida, 5 e 6 dano, 7 preparo do Bote, 8 salto.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

import montarCenasEmPixel as base

DESTINO = base.RAIZ / 'aplicativos/jogo/publico/arte/estrada'
RECORTE = (66, 38, 266, 150)
LARGURA, ALTURA, AMPLIACAO = 66, 46, 8
# Limite de brilho do original e a cor equivalente na paleta do jogo
PELO = ((40, (24, 18, 30)), (80, (48, 42, 62)), (130, (74, 72, 96)), (155, (92, 94, 120)), (256, (124, 130, 154)))
OLHO = (255, 190, 60)


def quadros(arquivo, quantos):
    i = Image.open(arquivo).convert('RGBA')
    i = i.resize((i.width // AMPLIACAO, i.height // AMPLIACAO), Image.Resampling.NEAREST)
    l = i.width // quantos
    return [i.crop((k * l, 0, (k + 1) * l, i.height)) for k in range(quantos)]


def vestir(origem):
    """Apoia as patas na base, troca o cinza claro pelas cores do jogo e contorna."""
    origem = origem.crop(origem.getbbox()); i = Image.new('RGBA', (LARGURA, ALTURA))
    i.paste(origem, ((LARGURA - origem.width) // 2, ALTURA - 2 - origem.height), origem)
    dados = np.array(i); corpo = dados[..., 3] > 120; brilho = dados[..., :3].mean(-1)
    saida = np.zeros_like(dados)
    for limite, cor in PELO: saida[corpo & (saida[..., 3] == 0) & (brilho < limite)] = (*cor, 255)
    # O olho é o único bloco escuro de 2 x 2 cercado de pelo claro na cabeça.
    x0 = int(np.argwhere(corpo)[:, 1].min()); escuro = corpo & (brilho < 80)
    for y in range(1, ALTURA - 3):
        for x in range(x0 + 2, x0 + 16):
            if escuro[y:y + 2, x:x + 2].all() and escuro[y - 1:y + 3, x - 1:x + 3].sum() == 4 and corpo[y - 1:y + 3, x - 1:x + 3].all():
                saida[y, x:x + 2] = (*OLHO, 255)
    return base.contornar(Image.fromarray(saida), (38, 24, 34))


if __name__ == '__main__':
    lobo = Path(sys.argv[2]); DESTINO.mkdir(parents=True, exist_ok=True)
    base.estrada(0, com_lobo=False).convert('RGB').crop(RECORTE).quantize(120, dither=Image.Dither.NONE).save(DESTINO / 'fundo.png', optimize=True)
    poses = [vestir(q) for q in quadros(lobo / 'run.png', 5) + quadros(lobo / 'jump_up.png', 2) + quadros(lobo / 'jump_fall.png', 2)]
    folha = Image.new('RGBA', (LARGURA * len(poses), ALTURA))
    for k, pose in enumerate(poses): folha.paste(pose, (k * LARGURA, 0))
    folha.save(DESTINO / 'lobo.png', optimize=True)
