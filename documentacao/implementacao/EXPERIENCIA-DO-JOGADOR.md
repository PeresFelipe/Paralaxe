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

## Escolha do personagem

Na etapa da classe, a pessoa responde quatro perguntas ou vai direto às seis classes. `fonte/criacao/sugestaoDePersonagem.ts` guarda as perguntas e os pontos: a maior soma vence, e o empate é decidido por "Em que você mais confia?". A última pergunta sugere o presente.

É só sugestão: a tela mostra o motivo, a segunda opção e todas as classes, e o presente pode ser trocado na etapa seguinte. Um teste percorre todas as respostas e exige que cada classe apareça em pelo menos 10% delas.

## Próximo passo

`fonte/guia/proximoPasso.ts` é a única regra que decide a orientação do topo. Ela lê a partida e não grava progresso.

1. Minerar Cloch.
2. Abrir o pacote de cartas inicial.
3. Produzir Cloch Tratada.
4. Vencer o Lobo de Estrada, mesmo com um trabalho em andamento: ele fica pausado e volta sozinho.

Depois do tutorial, o cartão aponta para Brann e prepara a primeira expedição: equipar peças melhores, preparar as poções da bolsa, comprar até ter quatro curas prontas e só então entrar. Quem está sem moedas não fica preso: com uma cura pronta já pode ir.

Cumprido o contrato, vêm a primeira obra da cidade, a próxima dificuldade e o primeiro Prestígio de ofício. As metas que levam horas (`longa`) aparecem só na entrada de Aventura e de Cidade.

Perder em Dún Liath mostra uma dica, escolhida por `obterDicaAposDerrota`.

As comidas e poções são escolhidas em `fonte/suprimentos`, usado na Estrada Baixa e em "Antes da expedição". "Preparar para mim" ocupa só espaços vazios ou esgotados.

O cartão do topo mostra a cena do passo, uma frase, um botão e a trilha dos quatro passos. Na tela do passo, o botão vira "Mostrar onde" e o lugar certo pulsa: o passo informa um `alvo` e a tela marca o elemento com `data-alvo`. Sem alvo, basta esperar.

Na primeira partida, "Como jogar" abre sozinho em cinco cenas e termina levando à Mineração. A preferência `abertura`, por personagem neste navegador, evita que abra de novo.

O cartão também some em combate, expedição e Configurações, e vira instrução quando a pessoa já está na tela certa.

"Pular tutorial" e "Ocultar" gravam a preferência `guia` por personagem neste navegador, fora do save.
Configurações › Ajuda religa as dicas e reabre "Como jogar".

## Onde cada informação ficou

- Vida, Mana e Fôlego máximos: cabeçalho de Personagem e Aventura. Moeda: todas as telas.
- Bolsa ao lado do conteúdo: somente em Atividades.
- Meta de fabricação: somente em Atividades, depois do tutorial.
- Receitas bloqueadas: recolhidas em "Ainda bloqueadas".
- Confirmações de rotina somem em seis segundos. Erros esperam a pessoa fechar.
