# Ciclo de jogo

Proposta de 25/12/2026. **As três primeiras etapas estão no jogo:** receitas e cartas que cruzam os modos (0.18.0), Quadro de Pedidos (0.19.0) e Ânimo (0.20.0). Falta a quarta, o fim de jogo que varia. Os números dela são ponto de partida e precisam de simulação antes de entrar.

**Objetivo:** a pessoa ter vontade de jogar um pouco de cada modo e de voltar no dia seguinte. A regra que organiza tudo: **cada modo entrega algo que outro modo precisa.**

## Como estava antes da etapa 1

Medido no catálogo da versão 0.17.2.

| Ponto | Medida | Efeito |
| --- | --- | --- |
| Cidade | As 32 obras usam só os 4 materiais de nível 1. Todo o material junto dá 1,3 hora de coleta | O maior destino de recursos acaba cedo; sobram requisitos de nível e 863 moedas |
| Caminhos | Os 6 espólios exclusivos (pena, couro, goma, osso, trapo, rubi) não entram em receita nem obra | Lutar rende moedas, XP e poucas peças; nada que o ofício ou a cidade espere |
| Ofícios | 116 atividades; quase todo material acima do nível 1 serve a 1 a 4 receitas do próprio ofício ou da Forja | Cada ofício é uma linha paralela |
| Incursão | A Viga serve a uma única receita; o resto é venda | Repetir só faz sentido por moedas |
| Cartas | Pacotes vêm só do pacote inicial e de níveis de ofício | Quem luta ou explora não avança a coleção |
| Metas | 100 conquistas, pagas uma vez, e uma meta de fabricação escolhida pela pessoa | Falta um motivo novo a cada visita |

Já funciona e fica como está: trabalho com o jogo fechado, resumo da volta, três prestígios, comida e poções dos ofícios usadas na luta, prêmio permanente por obra.

## O que os estudos dizem

| Base | Achado | Como usamos |
| --- | --- | --- |
| [Ryan, Rigby e Przybylski, 2006](https://www.doi.org/10.1007/S11031-006-9051-8) | Autonomia, competência e vínculo preveem, cada um, a diversão e a vontade de voltar a jogar | Escolher o pedido, ver a melhora, reconstruir uma cidade com gente dentro |
| [Alharthi e outros, 2018](https://doi.org/10.1145/3173574.3174195) | Análise de 66 jogos idle: eles levam a pessoa de jogar para planejar | Toda visita termina com uma decisão sobre a próxima |
| [Frommel e Mandryk, 2022](https://dl.acm.org/doi/10.1145/3549489) | Com 178 jogadores, prêmio diário foi visto como motivação, mas também como medo de perder e obrigação. Recomendam reduzir o que se pode perder e tratar o prêmio como bônus opcional | Pedidos não vencem e não há sequência de dias |
| [Descanso do World of Warcraft](https://www.psychologyofgames.com/2010/03/framing-and-world-of-warcrafts-rest-system/) | O mesmo cálculo foi rejeitado como punição por jogar demais e aceito como bônus por ter descansado | Variar dá bônus; repetir nunca tira nada |
| [Cofre do Mago, Guild Wars 2](https://gamedeveloper.com/production/deep-dive-reimagining-the-battle-pass-to-maximize-enjoyment-in-guild-wars-2) | Objetivos abertos, a pessoa escolhe os modos, basta fazer parte deles | 3 de 5 pedidos já fecham o quadro |
| [Nunes e Drèze, 2006](https://ideas.repec.org/a/oup/jconrs/v32y2006i4p504-512.html) | Meta que já começa andada é concluída mais vezes e mais rápido | O pedido conta o que já está na bolsa |

Limite desta pesquisa: os textos completos não puderam ser abertos daqui. Os achados vêm de resumos e trechos encontrados em busca. Só o primeiro e o terceiro estudam jogadores diretamente; o último é de um lava-rápido.

## O ciclo proposto

```
          comida, poções, peças
  OFÍCIOS ───────────────────────► CAMINHOS
     ▲                                │
     │ obras aceleram                 │ espólios viram peças
     │ e abrem receitas               │ e preparo de expedição
     │                                ▼
  CIDADE ◄─────────────────────── MASMORRA
          material raro, sobreviventes
        CARTAS: todos dão pacotes, todas fortalecem um modo
```

| Modo | Só ele entrega | O que pede dos outros |
| --- | --- | --- |
| Ofícios | Material, comida e poções, mesmo com o jogo fechado | Espólios para as receitas melhores; obras |
| Caminhos | Espólios de criatura | Comida e peças dos ofícios |
| Masmorra | Fragmentos, vigas, peças raras | Peças feitas com espólios; provisões |
| Cidade | Bônus permanente e novas receitas | Um item de cada modo |
| Cartas | Especialização | Pacotes de todos os modos |

### Uma visita de 5 a 15 minutos

1. **Voltar:** o resumo mostra o que chegou e qual pedido andou.
2. **Usar:** entregar, fabricar ou construir.
3. **Jogar:** algumas lutas ou uma expedição, com o Ânimo juntado no trabalho.
4. **Preparar a saída:** escolher o trabalho que alimenta o próximo passo. O jogo diz quando fica pronto e que já dá para fechar.

## Mecânicas

### 1. Receitas e obras que cruzam os modos

- Cada espólio entra em pelo menos duas receitas de níveis próximos ao lugar onde cai. Exemplos: couro e osso em ferramentas melhores; goma e pena em flechas e poções; trapo e rubi em amuletos e anéis.
- Obras de nível 2 a 4 passam a pedir material da faixa atual, um espólio e, no nível 4, um item de Dún Liath. Nível 1 continua fácil, para o começo.
- Alvo a simular: material das 32 obras entre 30 e 50 horas, em vez de 1,3.
- Obra já construída não muda nem é cobrada de novo.
- Nenhum passo da história exige um modo que a pessoa não goste; os pedidos opcionais é que cruzam tudo.

**Entregue na 0.18.0:** 16 receitas em `pacotes/conteudo/fonte/oficios/receitasDeEspolios.ts`; obras refeitas; pacotes por chefe e por dificuldade. Material das 32 obras:

| Fonte | Horas |
| --- | --- |
| Ofícios (roda com o jogo fechado) | 25,4 |
| Caminhos | 6,0 |
| Dún Liath | 6,3 |
| **Total** | **37,6** |

Contas: coleta sem cartas nem bônus; lutas simuladas com as seis classes, cinco níveis acima do lugar, mais a pausa entre elas; viga pela Incursão equilibrada. O tempo da sucata é estimado, não medido. `projetosDaCidade.test.ts` falha se o total sair de 30 a 50 horas.

### 2. Quadro de Pedidos

- Cinco pedidos de moradores, de modos diferentes: entregar comida, vencer criaturas, trazer algo da masmorra, melhorar uma carta, fazer uma obra.
- Concluir **três** fecha o quadro e paga um pacote de cartas à escolha (ofício ou luta). Os outros dois são opcionais.
- **Não vence.** O próximo quadro abre ao fechar o atual, não por relógio. Trocar um pedido é grátis uma vez por quadro.
- Só entram modos já abertos, com quantidade para o nível da pessoa.
- Substitui a caça por "o que faço agora?": o guia aponta para o pedido mais perto de terminar.

**Entregue na 0.19.0:** regras em `pacotes/dominio/fonte/cidade/quadroDePedidos.ts`; moradores, alvos e quantidades em `pacotes/conteudo/fonte/cidade/quadroDePedidos.ts`; tela em `aplicativos/jogo/fonte/funcionalidades/cidade/pedidos`.

- Abre depois do Lobo de Estrada. Modo fechado ou esgotado dá lugar a uma entrega de coleta ou de metalurgia, então sempre há três pedidos possíveis sem depender de carta ou obra.
- Entregas pedem de 3 a 23 minutos de trabalho e pagam o preço do Mercado. Luta, carta e obra pagam 15 moedas, porque já rendem por si. Os alvos giram a cada quadro, sem sorteio.

| Pedido | Tempo, sem estoque |
| --- | --- |
| Comida | 8 a 21 min de trabalho, com o jogo aberto ou fechado |
| Luta | 2 a 3 min na Estrada; 5 a 6 min nos outros caminhos (simulado com as seis classes, no nível sugerido) |
| Dún Liath | uma viga ou três sucatas, cerca de 15 min; o dobro depois do Normal |

- Com todas as cartas do tipo escolhido no máximo, fechar paga 60 moedas.
- **Em aberto:** os quadros não têm limite, então a coleção de cartas enche mais rápido. Pela conta de 10 horas de ofício e dois quadros por dia, cairia de umas três semanas para cerca de metade. É estimativa; medir com jogadores antes de mexer nos pacotes por nível.

#### Amizade com os moradores (0.27.0)

Cada pedido entregue vale 1 ponto com quem pediu, e cada capítulo de história vale 2. A amizade só sobe: não cai com o tempo nem com ausência. Regras em `pacotes/dominio/fonte/cidade/amizades.ts`, falas em `pacotes/conteudo/fonte/cidade/amizades.ts`, tela em `aplicativos/jogo/fonte/funcionalidades/cidade/amizades`.

| Nível | Pontos | O que dá |
| --- | --- | --- |
| Primeiro contato | 2 | 20 moedas |
| Boa vizinhança | 5 | pedidos pagam 10% a mais |
| Confiança | 10 | um pacote de cartas |
| Amizade | 18 | pedidos pagam 20% a mais |
| Amizade antiga | 30 | um pacote de cartas |

Quem já fechava quadros recebe a parte de cada morador ao abrir o personagem. Os sete aparecem a cada dois quadros.

#### Clima (0.27.0)

Sol, chuva, neblina e vento se revezam a cada quatro horas, e cada volta de 16 horas passa pelos quatro, em ordem variada. Cada um dá 5% a mais de itens a um ofício de coleta: Lenhador, Pesca, Herbologia e Mineração. O trabalho com o jogo fechado conta igual, e nenhum clima atrapalha. A tela não mostra contagem para a mudança: ninguém precisa entrar em certa hora.

### 3. Ânimo (feita na 0.20.0)

Nasceu como "Vigor". O nome mudou porque o jogo já tem o atributo Vigor e o Fôlego das lutas.

- Cada 30 minutos de ofício, com o jogo aberto ou fechado, juntam 1 Ânimo, até 8. A ideia inicial era 1 por hora; com 30 minutos, quem volta depois de meia jornada já encontra a reserva cheia.
- Nos caminhos, 1 Ânimo dobra as moedas e os itens de uma vitória. Só é gasto quando algo cai. XP, primeira vitória e primeira derrota do guardião não dobram.
- Uma reserva cheia dura de 8 a 30 vitórias, conforme a criatura, e no máximo dobra o saque delas.
- Em Dún Liath, a expedição leva até 4. Cada um soma 5% à chance de peça rara. O treino não gasta.
- Sem Ânimo, tudo rende o normal de sempre. O texto nunca fala em perda.

### 4. Cartas em todos os modos

- Primeira vitória sobre cada chefe, primeira conclusão de cada dificuldade e cada quadro fechado dão pacote.
- Parte dos pacotes de ofício muda de lugar, para o tempo total da coleção continuar parecido.

### 5. Fim de jogo que varia

- Dún Liath ganha uma condição por expedição, visível antes de entrar e trocável: mais inimigos e mais espólio, menos cura e mais fragmento.
- Cada Prestígio traz um quadro com pedidos próprios. Hoje ele troca principalmente a lista de materiais.
- Feito: a segunda masmorra, Cill Bháite, traz o Bronze de Sino para três obras de nível 5.

## Vida Real (primeira parte feita na 0.21.0)

Traz para o jogo o que a pessoa fez fora dele, em Atividades.

- Vale tempo de trabalho: 2 minutos reais contam como 1 de ofício, a 2 XP por segundo. Serve igual do nível 1 ao 99.
- O registro é de confiança, então para em 40 minutos reais por dia (20 de ofício). Correr ou pedalar vai direto para o herói; dormir bem dá 2 de Ânimo, uma vez por dia.
- Sem sequência de dias, sem calorias, sem peso. Quem não usa não perde nada.
- A partida guarda só o dia, os minutos usados e se o Ânimo da noite foi recebido. O que a pessoa fez não é gravado.
- **Próxima parte:** no aplicativo Android, ler passos e sono da Conexão Saúde, com limite próprio e maior. O Google Fit está sendo encerrado e não serve. Antes de publicar na Play Store, confirmar se o uso por um jogo é aceito.

## O que não fazer

- Sequência de dias, prêmio que some à meia-noite ou contagem regressiva de medo.
- Energia que impede de jogar.
- Reduzir o ganho de quem repete o modo favorito.
- Aviso que cobra a volta. Só avisar de algo que a pessoa pediu.

São ferramentas que aumentam acesso no curto prazo e, segundo o estudo de 2022, também viram obrigação. O alvo é a pessoa **voltar por muitos meses**, não ficar presa por muitas horas.

## Ordem sugerida

| Etapa | Entrega | Por que nesta ordem |
| --- | --- | --- |
| 1 (feita) | Receitas, obras e cartas que cruzam os modos | Sem isso, qualquer pedido seria só uma lista de tarefas |
| 2 (feita) | Quadro de Pedidos | Mostra o ciclo e dá motivo a cada visita |
| 3 (feita) | Ânimo | Equilibra trabalhar e jogar, já com a economia nova medida |
| 4 | Condições da masmorra e quadros de Prestígio | Mantém quem já viu tudo |

## Como saber se funcionou

O jogo mede retorno, tempo por tela e tutorial em somas anônimas; veja [Contagem de uso](implementacao/CONTAGEM-DE-USO.md). Referência de 2025 para jogos de celular, segundo o [resumo da GameAnalytics](https://gamedevreports.substack.com/p/gameanalytics-mobile-gaming-benchmarks): na mediana, cerca de 22% voltam no dia seguinte, menos de 4% depois de 7 dias e menos de 1% depois de 30. Não achamos número próprio para RPG idle.

- **Por simulação, antes de publicar:** nenhum modo rende mais que o dobro de outro por hora ativa, e nenhum é inútil em alguma faixa de nível.
- **Com 5 a 10 pessoas:** quantos modos usaram em três dias, sem instrução, e o que pretendiam fazer ao voltar.
- **Com a contagem de uso:** retorno em 1, 7 e 30 dias, tempo em cada modo e em que passo do tutorial as pessoas param.
