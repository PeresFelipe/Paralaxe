# Experiência do jogador

## Princípio

Cada tela responde a uma pergunta e mostra uma ação principal. Informação repetida em outro lugar sai da tela.

| Tela | Pergunta | Ação principal |
| --- | --- | --- |
| Personagem | Como estou? | Distribuir pontos, quando houver |
| Atividades | O que produzir? | Escolher um ofício |
| Cartas | O que ganhei? | Abrir pacote |
| Aventura | Onde lutar? | O caminho aberto cujo chefe ainda está de pé; Dún Liath para a expedição longa |
| Cidade | Aonde ir? | Tocar no mapa |

## Escolha do personagem

Na etapa da classe, a pessoa responde quatro perguntas ou vai direto às seis classes. `fonte/funcionalidades/criacao/sugestaoDePersonagem.ts` guarda as perguntas e os pontos: a maior soma vence, e o empate é decidido por "Em que você mais confia?". A última pergunta sugere o presente.

É só sugestão: a tela mostra o motivo, a segunda opção e todas as classes, e o presente pode ser trocado na etapa seguinte. Um teste percorre todas as respostas e exige que cada classe apareça em pelo menos 10% delas.

## Próximo passo

`fonte/funcionalidades/guia/proximoPasso.ts` é a única regra que decide a orientação do topo. Ela lê a partida e não grava progresso.

1. Minerar Cloch.
2. Abrir o pacote de cartas inicial.
3. Produzir Cloch Tratada.
4. Vencer o Lobo de Estrada, mesmo com um trabalho em andamento: ele fica pausado e volta sozinho.

Depois do tutorial, o cartão aponta para Brann e prepara a primeira expedição: equipar peças melhores, preparar as poções da bolsa, comprar até ter quatro curas prontas e só então entrar. Quem está sem moedas não fica preso: com uma cura pronta já pode ir.

Cumprido o contrato, vêm a primeira obra da cidade, a próxima dificuldade e o primeiro Prestígio de ofício. As metas que levam horas (`longa`) aparecem só na entrada de Aventura e de Cidade.

Perder em Dún Liath mostra uma dica, escolhida por `obterDicaAposDerrota`.

Os caminhos ficam em `fonte/caminhos`. `MapaDosCaminhos` lista os lugares; `TelaDoCaminho` mostra a cena viva (`motorDoLugar.ts`), a criatura escolhida, o saque e o duelo. Tudo o que se escolhe tocando na cena também tem botão. Os objetos do cenário reagem ao toque, mas não dão prêmio. `useLutaNoCaminho` grava cada luta uma vez e cuida de "Lutar sem parar"; `sessao.ts` soma os ganhos e calcula a espera de quem pula a luta.

Para criar um lugar ou uma criatura: regras e saque em `pacotes/conteudo/fonte/combate/caminhos.ts`, desenho em `criaturas.ts`, cenário em `lugares.ts` e a arte em `ferramentas/arte/montarCaminhos.py`. Os testes acusam o que faltar.

O duelo fica em `fonte/estrada`: `motorDoDuelo.ts` desenha herói e criatura em um canvas, `acontecimentos.ts` traduz cada linha do registro em gesto e texto, e `lutadores.ts` guarda as folhas de cada classe. O relógio, a guarda e as barras são os mesmos de Dún Liath (`fonte/vida/masmorra`). "Rever luta" repete o registro sem gravar nem premiar; "Lutar de novo" é uma luta nova.

Na primeira luta dos caminhos, uma orientação curta deixa a pessoa escolher tela cheia ou tela da página. A escolha vale neste navegador, fora do save. Durante a luta e no resultado, um controle compacto junto às informações alterna a apresentação sem interromper o combate. Ao fim de uma luta, "Lutar sem parar" liga a sequência automática e inicia a próxima luta; "Lutar de novo" mantém a opção de repetir só uma vez. Durante cada combate, "Parar depois desta" encerra a sequência com segurança.

As comidas e poções são escolhidas em `fonte/suprimentos`, usado nos caminhos e em "Antes da expedição". "Preparar para mim" ocupa só espaços vazios ou esgotados.

O cartão do topo mostra a cena do passo, uma frase, um botão e a trilha dos quatro passos. Na tela do passo, o botão vira "Mostrar onde" e o lugar certo pulsa: o passo informa um `alvo` e a tela marca o elemento com `data-alvo`. Sem alvo, basta esperar.

Na primeira partida, "Como jogar" abre sozinho em cinco cenas e termina levando à Mineração. A preferência `abertura`, por personagem neste navegador, evita que abra de novo.

O cartão também some em combate, expedição e Configurações, e vira instrução quando a pessoa já está na tela certa.

"Pular tutorial" e "Ocultar" gravam a preferência `guia` por personagem neste navegador, fora do save.
Configurações › Ajuda religa as dicas e reabre "Como jogar".

## Forma de jogar a masmorra

Na primeira expedição, `fonte/masmorra` pergunta como a pessoa quer jogar e mostra só os controles escolhidos:

- **Toque na cena:** portas, objetos e inimigos. A pista da porta aparece abaixo da cena; em bifurcações, o segundo toque confirma.
- **Botões:** a lista de ações e rotas. A cena só ilustra.

Eventos, armadilhas, o Protetor, o Portão do Bastião e os comandos da luta usam botões nas duas formas. Se a cena não carregar, os botões voltam sozinhos.

Depois da escolha vem o treino daquela forma: vasculhar, passar pela porta, lutar com guarda e escolher entre dois caminhos. Ele usa a própria bancada e as regras reais sobre uma cópia da partida que vive só na tela: nada é gravado, gasto ou ganho.

"Trocar" e "Rever treino" ficam abaixo da cena. As preferências `masmorra.forma` e `masmorra.treino` são por personagem neste navegador, fora do save.

## Onde cada informação ficou

- Vida, Mana e Fôlego máximos: cabeçalho de Personagem e Aventura. Moeda: todas as telas.
- Bolsa ao lado do conteúdo: somente em Atividades.
- Meta de fabricação: somente em Atividades, depois do tutorial.
- Receitas bloqueadas: recolhidas em "Ainda bloqueadas".
- Confirmações de rotina somem em seis segundos. Erros esperam a pessoa fechar.
