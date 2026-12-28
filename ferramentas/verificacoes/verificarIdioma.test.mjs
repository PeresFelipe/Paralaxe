import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analisarDiffDeFonte,
  encontrarIdentificadoresLegados,
  encontrarPastasLegadas,
  validarAssuntoDeCommit,
} from './verificarIdioma.mjs';

test('aceita mensagens de commit com prefixos em português', () => {
  assert.equal(validarAssuntoDeCommit('correcao: corrigir cálculo de experiência'), true);
  assert.equal(validarAssuntoDeCommit('documentacao: atualizar arquitetura'), true);
  assert.equal(validarAssuntoDeCommit('docs: registrar auditoria e direcao visual'), true);
});

test('aceita títulos automáticos de merge produzidos pelo GitHub', () => {
  assert.equal(validarAssuntoDeCommit('Merge pull request #72 from PeresFelipe/features/bibliotecas-novas'), true);
  assert.equal(validarAssuntoDeCommit('Merge pull request #71 from PeresFelipe/features/telas-sem-rolagem-longa'), true);
  assert.equal(validarAssuntoDeCommit('Merge branch feature into develop'), false);
});

test('rejeita prefixos de commit em inglês ou sem convenção', () => {
  assert.equal(validarAssuntoDeCommit('fix: corrigir cálculo'), false);
  assert.equal(validarAssuntoDeCommit('Add new feature'), false);
});

test('permite imports da API pública do kit e detecta identificadores em outros contextos', () => {
  assert.deepEqual(encontrarIdentificadoresLegados("import { Button, Card, TextField } from '@/compartilhado/componentes/interface'"), []);
  assert.deepEqual(encontrarIdentificadoresLegados('import { Button, TextField } from "@/compartilhado/componentes/interface"'), []);
  assert.deepEqual(encontrarIdentificadoresLegados("import { Button } from './compartilhado/componentes/interface'"), []);
  assert.deepEqual(encontrarIdentificadoresLegados('import { Button } from "@/components/legado"'), ['Button']);
  assert.deepEqual(encontrarIdentificadoresLegados('const botao = document.createElement("button");'), []);
});

test('permite nomes públicos do kit apenas como tags JSX', () => {
  assert.deepEqual(encontrarIdentificadoresLegados('<Button variant="primary">Salvar</Button>'), []);
  assert.deepEqual(encontrarIdentificadoresLegados('<TextField'), []);
  assert.deepEqual(encontrarIdentificadoresLegados('</Card>'), []);
  assert.deepEqual(encontrarIdentificadoresLegados('const Button = criarBotao();'), ['Button']);
  assert.deepEqual(encontrarIdentificadoresLegados('type CardProps = PropriedadesDoCartao;'), ['CardProps']);
});

test('identifica pastas legadas em novos caminhos de fonte', () => {
  assert.deepEqual(encontrarPastasLegadas('aplicativos/jogo/fonte/components/ui/Botao.tsx'), ['components']);
  assert.deepEqual(encontrarPastasLegadas('aplicativos/jogo/fonte/componentes/interface/Botao.tsx'), []);
});

test('analisa somente linhas adicionadas e novos caminhos', () => {
  const diff = [
    'diff --git a/aplicativos/jogo/fonte/novo.ts b/aplicativos/jogo/fonte/novo.ts',
    '+++ b/aplicativos/jogo/fonte/novo.ts',
    '+const botao = criarBotao();',
    '+export const Button = () => null;',
    ' const antigo = Button;',
  ].join('\n');
  const erros = analisarDiffDeFonte(['aplicativos/jogo/fonte/components/Botao.tsx'], diff);
  assert.equal(erros.length, 2);
  assert.match(erros[0], /components/);
  assert.match(erros[1], /Button/);
});
