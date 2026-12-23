# Sistema de cartas das profissões

Data: 20/12/2026  
Branch: `evolucao/stack-profissional-2026`

## Objetivo de design

Acrescentar uma camada colecionável e de especialização à progressão de Melvor-like do Paralaxe, mantendo os sete Ofícios como atividade principal. As cartas complementam mineração, lenhador, pesca, herbologia, metalurgia, forja e culinária; não substituem receitas, equipamentos, Prestígio, minigames ou regras do domínio.

## Primeiro conjunto funcional

- Cada profissão possui duas cartas iniciais: uma de maestria (+12% XP de profissão por ciclo, arredondado para cima) e uma de ritmo (-8% de duração do ciclo). O cálculo de duração mantém centésimos de segundo ao aplicar prioridades, para que bônus percentuais não desapareçam ao arredondar ciclos curtos.
- O jogador começa com um pacote. Cada pacote revela três cartas distintas, retiradas sem reposição dentro do próprio pacote.
- Uma carta pode ser equipada em cada profissão. Só é possível equipar carta descoberta e pertencente ao ofício selecionado. Trocar a especialização substitui a carta anterior.
- Cada marco de dez níveis (10, 20, …, 90) em cada profissão concede um pacote uma única vez. O marco é persistido para impedir duplicação após recarga ou importação.
- Na primeira migração para o esquema 19, os marcos já alcançados nas versões anteriores são concedidos retroativamente, além do pacote de entrada. Saves novos começam no nível 1 e recebem pacotes ao cruzar os marcos.
- Cartas repetidas viram um fragmento; três fragmentos podem ser convertidos em um pacote.
- Com as 21 cartas, os pacotes que sobram são trocados por 25 moedas cada. Três fragmentos contam como um pacote.
- A abertura recebe uma semente explícita e é determinística para facilitar testes, depuração e reprodução de resultados. A aplicação gera a semente no cliente; nenhuma chamada remota é necessária.

## Persistência e compatibilidade

A coleção, os pacotes disponíveis, fragmentos, cartas equipadas e marcos concedidos fazem parte da partida. O esquema passou da versão 18 para a 19. Na migração, partidas anteriores recebem o estado inicial da coleção e os pacotes correspondentes aos níveis já atingidos; os campos e o progresso existentes são preservados. A validação de integridade confere números, IDs únicos e que uma carta equipada tenha sido obtida.

## Responsabilidades

- `pacotes/conteudo`: definições das cartas, profissão, raridade e efeito.
- `pacotes/dominio`: pacote, coleção, equipar/remover, fragmentos, marcos e aplicação de efeito às definições de atividade/receita.
- `aplicativos/jogo`: comandos persistidos pela fila existente e apresentação dentro de Atividades.
- `pacotes/persistencia`: migração e validação do agregado; não consulta o catálogo.

## Balanceamento e próximos dados

Os valores +12% XP e -8% tempo são parâmetros iniciais, não balanceamento definitivo. Antes de adicionar cartas raras, fusões, decks globais ou efeitos de combate, medir a progressão das sete profissões com e sem carta equipada. Qualquer efeito futuro deve ter teste de domínio, contrato de save/migração e descrição clara no catálogo. A primeira entrega evita monetização, aleatoriedade remota ou vantagem comprável.
