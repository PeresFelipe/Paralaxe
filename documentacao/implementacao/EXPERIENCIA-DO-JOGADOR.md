# Experiência do jogador

## Princípio

Cada tela responde a uma pergunta e mostra uma ação principal. Informação repetida em outro lugar sai da tela.

| Tela | Pergunta | Ação principal |
| --- | --- | --- |
| Personagem | Como estou? | Distribuir pontos, quando houver |
| Atividades | O que produzir? | Escolher um ofício |
| Cartas | O que ganhei? | Abrir pacote |
| Aventura | Onde lutar? | Estrada Baixa; depois da primeira vitória, Dún Liath |
| Cidade | Aonde ir? | Tocar no mapa |

## Próximo passo

`fonte/guia/proximoPasso.ts` é a única regra que decide a orientação do topo. Ela lê a partida e não grava progresso.

1. Coletar um recurso.
2. Abrir o pacote de cartas inicial.
3. Produzir Cloch Tratada.
4. Vencer o Lobo de Estrada, mesmo com um trabalho em andamento: ele fica pausado e volta sozinho.

Depois do tutorial, a faixa aponta para Brann e para Dún Liath, e some quando o contrato termina.
Ela também some em combate, expedição e Configurações, e vira instrução quando a pessoa já está na tela certa.

"Pular tutorial" e "Ocultar" gravam a preferência `guia` por personagem neste navegador, fora do save.
Configurações › Ajuda religa as dicas e abre o resumo "Como jogar".

## Onde cada informação ficou

- Vida, Mana e Fôlego máximos: cabeçalho de Personagem e Aventura. Moeda: todas as telas.
- Bolsa ao lado do conteúdo: somente em Atividades.
- Meta de fabricação: somente em Atividades, depois do tutorial.
- Receitas bloqueadas: recolhidas em "Ainda bloqueadas".
- Confirmações de rotina somem em seis segundos. Erros esperam a pessoa fechar.
