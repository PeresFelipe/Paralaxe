import assert from 'node:assert/strict';
import test from 'node:test';
import { lerDescricao, montarMapa } from './mapaDeArquivos.mjs';

test('lê a primeira frase do cabeçalho e completa a que for curta', () => {
  assert.equal(lerDescricao('/**\n * @file Calcula o dano de cada golpe a partir dos atributos e da\n * defesa do alvo. Uso interno.\n */', 'a.ts'), 'Calcula o dano de cada golpe a partir dos atributos e da defesa do alvo.');
  assert.equal(lerDescricao('/** @file Botão | do jogo. Tem espera. */', 'a.tsx'), 'Botão \\| do jogo. Tem espera.');
  assert.equal(lerDescricao('"""Desenha o clima.\n\nUso: python3 x.py\n"""', 'a.py'), 'Desenha o clima.');
});

test('recusa arquivo que não diz o que faz', () => {
  assert.equal(lerDescricao('export const a = 1', 'a.ts'), null);
  assert.throws(() => montarMapa([{ caminho: 'pacotes/dominio/fonte/a.ts', descricao: null }]), /pacotes\/dominio\/fonte\/a\.ts/);
});
