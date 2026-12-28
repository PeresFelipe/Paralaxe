"""Prepara os sons do jogo a partir dos pacotes CC0 baixados.

Uso: python3 -I ferramentas/arte/prepararSons.py <pasta com os pacotes> [som ...]
Com nomes de sons no fim, prepara só esses.
Corta o silêncio, iguala o volume e grava em MP3, que todos os navegadores tocam. Requer ffmpeg e numpy.
Origem e licença de cada arquivo: aplicativos/jogo/publico/creditos/sons.txt
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

ORIGEM = Path(sys.argv[1])
PEDIDOS = set(sys.argv[2:])
SAIDA = Path(__file__).resolve().parents[2] / 'aplicativos/jogo/publico/sons'
TAXA = 44100
# efeito: (arquivo, duração máxima em segundos, volume médio do trecho mais forte em dB)
EFEITOS = {
    'toque': ('kenney-interface-sounds/addons/kenney_interface_sounds/select_001.wav', .1, -32),
    'confirmar': ('rpg/OGG/bookPlace1.ogg', .3, -25),
    'golpe': ('rpg/OGG/knifeSlice.ogg', .45, -21),
    'critico': ('esp2/sword_clash.5.ogg', .66, -17),
    'errou': ('rpg/OGG/cloth3.ogg', .35, -27),
    'sofrido': ('rpg/OGG/chop.ogg', .24, -20),
    'guarda': ('rpg/OGG/metalPot3.ogg', .55, -20),
    'aviso': ('rpg/OGG/drawKnife2.ogg', .44, -21),
    'cura': ('jin/OGG/jingles_NES/jingles_NES01.ogg', .41, -25),
    'vitoria': ('jin/OGG/jingles_NES/jingles_NES12.ogg', .85, -21),
    'derrota': ('jin/OGG/jingles_NES/jingles_NES11.ogg', .83, -22),
    'moeda': ('rpg/OGG/handleCoins2.ogg', .33, -21),
    'nivel': ('jin/OGG/jingles_NES/jingles_NES03.ogg', .6, -20),
    'obra': ('jin/OGG/jingles_NES/jingles_NES08.ogg', .62, -21),
    'conquista': ('jin/OGG/jingles_NES/jingles_NES09.ogg', .44, -21),
    'erro': ('jin/OGG/jingles_NES/jingles_NES02.ogg', .39, -25),
    'carta': ('rpg/OGG/bookFlip2.ogg', .43, -21),
    'carta-rara': ('jin/OGG/jingles_NES/jingles_NES16.ogg', .51, -21),
    # Sons de ofício se repetem a cada item pronto: ficam bem abaixo dos golpes.
    'oficio-mineracao': ('oficios/rock_break.ogg', .44, -28),
    'oficio-lenhador': ('oficios/chop-tree-fall.ogg', .6, -28),
    'oficio-pesca': ('agua/splash_10.ogg', .32, -29),
    'oficio-herbologia': ('folhas/rustle02.flac', .85, -30),
    'oficio-metalurgia': ('metal/metal_slam_01.ogg', .57, -30),
    'oficio-forja': ('oficios/forger.ogg', .9, -30),
    'oficio-culinaria': ('oficios/cooking_with_cover_01.ogg', 1.2, -31),
}
# música: (arquivo, taxa, volume médio em dB); a caverna é ambiente e fica mais baixa
MUSICAS = {
    'vila': ('mus/Exploration.wav', '80k', -20),
    'luta': ('mus/battle_1.wav', '112k', -20),
    'chefe': ('mus/determined_pursuit_loop.wav', '96k', -20),
    'taverna': ('mus/Loop_The_Old_Tower_Inn.wav', '96k', -21),
    'caverna': ('mus/dungeon_ambient_1_0.ogg', '64k', -26),
}


def ler(arquivo, canais):
    bruto = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(arquivo), '-ac', str(canais), '-ar', str(TAXA), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(bruto, np.float32).reshape(-1, canais).copy()


def gravar(onda, destino, opcoes):
    destino.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(TAXA), '-ac', str(onda.shape[1]), '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', *opcoes, str(destino)],
                   input=onda.astype(np.float32).tobytes(), check=True)


def volume(onda, janela):
    energia = np.convolve((onda ** 2).mean(axis=1), np.ones(janela) / janela, 'valid') if len(onda) > janela else np.array([(onda ** 2).mean()])
    return 10 * np.log10(energia.max())


for nome, (arquivo, limite, alvo) in EFEITOS.items():
    if PEDIDOS and nome not in PEDIDOS:
        continue
    onda = ler(ORIGEM / arquivo, 1)
    onda = onda[max(0, int(np.argmax(np.abs(onda) > np.abs(onda).max() * .02)) - 40):][:int(limite * TAXA)]
    saida = min(len(onda), int(.04 * TAXA))
    onda[-saida:] *= np.linspace(1, 0, saida)[:, None]
    onda *= 10 ** ((alvo - volume(onda, TAXA // 20)) / 20)
    onda = np.tanh(onda * 1.05) / 1.05  # segura picos sem estalo
    gravar(onda, SAIDA / f'efeitos/{nome}.mp3', ['-b:a', '80k'])
for nome, (arquivo, taxa, alvo) in MUSICAS.items():
    if PEDIDOS and nome not in PEDIDOS:
        continue
    onda = ler(ORIGEM / arquivo, 2)
    onda *= 10 ** ((alvo - 10 * np.log10((onda ** 2).mean())) / 20)
    # Sem a cauda quase muda, a repetição emenda em vez de fazer uma pausa.
    passo = TAXA // 10
    forte = [i for i in range(0, len(onda), passo) if (onda[i:i + passo] ** 2).mean() > 1e-5]
    onda = onda[:forte[-1] + passo]
    borda = int(.02 * TAXA)
    onda[:borda] *= np.linspace(0, 1, borda)[:, None]
    onda[-borda:] *= np.linspace(1, 0, borda)[:, None]
    gravar(np.tanh(onda), SAIDA / f'musicas/{nome}.mp3', ['-b:a', taxa])
