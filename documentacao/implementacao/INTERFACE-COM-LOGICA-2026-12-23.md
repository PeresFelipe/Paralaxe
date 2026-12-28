# Interface com lógica

Regras que valem a partir da versão 0.5.2. Quando um documento antigo disser o contrário, vale este.

## Cidade

- As 32 obras podem ser concluídas com as moedas que o jogo paga (ver VALIDACAO-DE-EQUILIBRIO-2026-12-23.md). As oito do Mercado e do Banco pediam uma descoberta com um código que o Códice nunca registrava.
- O teste de `projetosDaCidade.test.ts` usa o Códice que o próprio jogo monta, e não códigos escritos à mão.
- Cada obra muda a cidade no mapa e dá um prêmio permanente pequeno. A tela mostra o prêmio antes de construir.
- O Ferreiro abre o ofício Forja e o Relicário abre o Códice. Não há telas "Em breve".
- O panorama da Reconstrução usa o mesmo mapa em pixel da Cidade. Lugares sem obra aparecem com entulho na porta.

## Aventura

- Parceiros só aparecem depois que o jogador conhece Mira.
- Desafios não prometem itens.

## Visual

- Um botão dourado por tela, para a ação principal. Listas usam botões secundários e filtros marcam a escolha com a borda.
- Situação é texto, não botão apagado ("Faltam materiais.").
- O topo mostra só as moedas. Vida, Mana e Fôlego ficam na luta.
- Nada flutua sobre os textos: as partículas só respondem a ações.
- Sem rótulos em caixa alta e sem faixas coloridas na lateral de cartões.
- Cenas em pixel no lugar das pinturas da Aventura e dos ofícios. `ferramentas/arte/montarCenasEmPixel.py` refaz os arquivos.

## Arquivos antigos

As pinturas antigas da cidade e o `vale-paralaxe-viva.svg` saíram de `publico/` e estão em `documentacao/arte-cidade/pinturas-antigas/`.
