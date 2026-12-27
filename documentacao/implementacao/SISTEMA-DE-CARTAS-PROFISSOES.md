# Sistema de cartas das profissões

Data: 20/12/2026  
Branch: `evolucao/stack-profissional-2026`

## Objetivo de design

Acrescentar uma camada colecionável e de especialização à progressão de Melvor-like do Paralaxe, mantendo os sete Ofícios como atividade principal. As cartas complementam mineração, lenhador, pesca, herbologia, metalurgia, forja e culinária; não substituem receitas, equipamentos, Prestígio, minigames ou regras do domínio.

## Regras atuais (0.18.0)

- São 27 cartas: três por ofício e seis de luta. Cada espaço (sete ofícios e `combate`) usa uma carta por vez. Dentro de um espaço, cada carta tem um efeito diferente; o jogador escolhe entre XP, tempo e itens (coleta) ou material (fabricação).
- Os valores ficam só em `pacotes/conteudo/fonte/cartas/cartas.ts`, um por nível. A tela lê o catálogo; nenhum número é repetido em texto.
- Níveis: 1, 2, 4 e 7 cópias somadas. Cada pacote sorteia três cartas entre as que ainda não chegaram ao nível 4, sem repetir enquanto houver outra. Comum pesa 4 e incomum 1.
- São 189 cópias no total. Os 65 pacotes do jogo trazem 195: um inicial, um a cada 10 níveis até o 80 em sete ofícios (56), um por chefe dos caminhos (4) e um por dificuldade de Dún Liath (4). Os marcos ficam em `pacotes/dominio/fonte/cartas/marcosDePacote.ts` e pagam uma vez, também em partidas antigas. O marco do nível 90 saiu na 0.18.0; quem já o recebeu fica com ele. Só depois do nível máximo em tudo os pacotes valem 25 moedas.
- Cada Quadro de Pedidos fechado soma um pacote de ofício ou de luta, à escolha. `pacotesEscolhidos` diz quantos dos `pacotesDisponiveis` são desses; eles são abertos primeiro e só trazem cartas do tipo, enquanto houver.
- O primeiro pacote sempre traz uma carta do ofício em curso, para que a primeira escolha sirva na hora.
- XP, itens e material usam sobras guardadas em centésimos (`sobrasDasCartas.ts`): +12% entrega 112 a cada 100, em uma visita longa ou em muitas curtas. Peça de chefe usada como reforço nunca é economizada.
- Golpe Firme, Pele de Carvalho, Pé Firme e Olho do Falcão valem em toda luta, inclusive na masmorra. Lição da Estrada e Faro de Caçador valem nos caminhos da Aventura.

## Persistência e compatibilidade

`cartas` guarda pacotes, IDs descobertos, `copiasPorCarta`, `sobrasPorEspaco`, cartas em uso e marcos concedidos. O esquema continua 19: os dois campos novos são opcionais. `atualizarColecaoDeCartas` completa uma coleção anterior ao ser lida: uma cópia por carta descoberta, fragmentos viram pacotes (arredondados para cima) e os pacotes que tinham virado moedas voltam. A operação é idempotente e nunca tira pacote. `fragmentos` permanece no formato, sempre 0.

Os IDs `carta.<oficio>.ritmo-e-maestria` foram mantidos com outro nome e outro efeito, para não tirar carta de ninguém.

## Responsabilidades

- `pacotes/conteudo`: definições das cartas, espaço, raridade e efeito.
- `pacotes/dominio`: pacote, coleção, equipar/remover, níveis, sobras, marcos e aplicação de efeito às definições de atividade/receita.
- `aplicativos/jogo`: comandos persistidos pela fila existente e apresentação em `fonte/cartas/`.
- `pacotes/persistencia`: migração e validação do agregado; não consulta o catálogo.

## Como verificar o equilíbrio

`pacotes/conteudo/fonte/cartas/cartas.test.ts` abre 64 dos 65 pacotes com 20 sementes e exige que tudo chegue ao nível máximo; também limita cada efeito a 25%. Efeito novo precisa de teste de domínio, de save e de texto em `descreverCarta.ts`.
