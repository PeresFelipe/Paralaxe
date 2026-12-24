import assert from 'node:assert/strict';
import test from 'node:test';
import { analisarNotas, exigirVersaoNova, mudaOJogo } from './verificarNotas.mjs';

const nota = (versao, corpo = '### Novidades\n\n- Algo novo.\n') => `## ${versao} - 24/12/2026\n\n${corpo}\n`;

test('aceita versões em ordem e ignora o modelo do topo', () => {
  const { versoes, erros } = analisarNotas('# Notas\n\n```\n## 0.0.0 - dd/mm/aaaa\n```\n\n' + nota('0.10.0') + nota('0.9.0'));
  assert.deepEqual(erros, []);
  assert.deepEqual(versoes, ['0.10.0', '0.9.0']);
});

test('recusa o que a tela não mostraria', () => {
  for (const texto of [
    '', nota('0.9.0') + nota('0.10.0'), nota('0.1.0') + nota('0.1.0'), nota('0.1.0', ''), nota('0.1.0', '### Novidades\n'),
    nota('0.1.0', '### Outras\n\n- Algo.\n'), nota('0.1.0', '### Novidades\n\nTexto solto.\n'),
    nota('0.1.0', '### Correções\n\n- Algo **forte**.\n'), '## 0.1 - 24/12/2026\n\n### Novidades\n\n- Algo.\n',
    '## 0.1.0 - 31/02/2026\n\n### Novidades\n\n- Algo.\n',
  ]) assert.notEqual(analisarNotas(texto).erros.length, 0, texto);
});

test('exige versão nova só quando o jogo muda', () => {
  assert.equal(mudaOJogo('aplicativos/jogo/fonte/tela.tsx'), true);
  assert.equal(mudaOJogo('pacotes/dominio/fonte/regra.test.ts'), false);
  assert.equal(exigirVersaoNova(['pacotes/dominio/fonte/regra.ts'], ['0.1.0'], ['0.1.0']).length, 1);
  assert.deepEqual(exigirVersaoNova(['pacotes/dominio/fonte/regra.ts'], ['0.2.0', '0.1.0'], ['0.1.0']), []);
  assert.deepEqual(exigirVersaoNova(['documentacao/GDD.md'], ['0.1.0'], ['0.1.0']), []);
});
