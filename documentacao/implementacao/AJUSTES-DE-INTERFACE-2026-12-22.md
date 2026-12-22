# Ajustes de interface — 22/12/2026

Revisão visual das telas em 320, 360, 390, 768, 1024 e 1440 px, nos temas claro e escuro, com uma partida nova e uma no nível máximo.

## Causas corrigidas

- **Movimento reduzido:** o atraso da animação de entrada continuava valendo e deixava o conteúdo invisível por um instante. A entrada agora não anima nesse modo.
- **Botões em grade:** `<button>` não estica sozinho. Itens do inventário, cartas e opções de meta passaram a ter largura explícita.
- **Rótulos de botão:** texto e símbolo (`+`, `→`) ganharam espaço entre si.
- **Classes sem estilo:** retorno após ausência, trabalhos em andamento, número da Técnica e notas de risco.
- **Tema claro:** subnavegação, trilha, realce da lateral, aviso de trabalhos e raridade das cartas usavam tons do tema escuro.

## Regras a manter

- No cabeçalho, os números não quebram; quem cede espaço é o nome do personagem, com reticências. Até 480 px, nome e engrenagem ficam na primeira linha e os recursos na segunda.
- No Banco, a largura da coluna (`@container`) decide se as ações cabem ao lado do nome.
- Identificadores do domínio não aparecem na tela: use `rotulosDosEspacos`, `rotulosDosEstilos` e `rotulosDosRecursos`, de `rotulosDoJogo.ts`.
