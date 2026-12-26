# Validação de equilíbrio — 23/12/2026

Números medidos com as funções reais do jogo, sem guarda ativa do jogador. Vitórias em 200 tentativas por caso. `pacotes/conteudo/fonte/combate/equilibrio.test.ts` protege os principais.

## Corrigido

| Problema | Antes | Agora |
| --- | --- | --- |
| Nível geral parado: ofícios e masmorra somavam XP, mas só a luta da estrada recalculava o nível | Dún Liath vencida com 492 XP e nível 1 | Nível 4 e 3 pontos; saves antigos se acertam ao abrir |
| Moedas insuficientes para as 32 obras (863) | No máximo 250 por partida | O Mercado compra materiais, espólios e peças |
| Obras sem prêmio | Só mudavam o mapa | Prêmio permanente em cada obra |
| Incursão pagava Vigas sem uso, e o risco maior rendia menos | 1 / 2 / 3 Vigas | 1 / 3 / 8 Vigas, vendidas a 30 moedas |
| Mago quase não vencia Dún Liath Fácil no nível 2 | 2,5% | 54% |
| Errante atrás das outras classes | 39,5% | 62% |

As outras classes ficam entre 80% e 98% no mesmo cenário (nível 2, luvas, botas e 6 preparados).

## Regras novas

- **Venda:** 40 segundos de trabalho valem 1 moeda, cerca de 90 por hora em qualquer nível. O total é arredondado para baixo. Peças em uso, itens de história, o fragmento do chefe e o Escudo do Último Vigia não são vendidos.
- **Prêmio por obra, até 4 por lugar:** Praça, ofícios 1% mais rápidos; Taverna, +30 min com o jogo fechado; Ferreiro, Metalurgia e Forja 2% mais rápidas; Mercado, +5% nas vendas; Banco, +5 espaços; Relicário, +5 de vida; Códice, +2 de precisão; Muralhas, +2 de defesa.
- Os prêmios são calculados dos níveis já salvos. O formato do save não mudou.
- **Mago:** Pulso Arcano 24→34, Faísca Arcana 17→24, Vestes Simples 6→10. **Errante:** Lança de Viagem 13→14.

## Segunda rodada (versão 0.5.4)

| Ponto | Antes | Agora |
| --- | --- | --- |
| Nível geral 99 | Mais de 4 mil expedições | Cada 4 XP de ofício dão 1 XP geral: nível 71 depois de uma volta nos sete ofícios (375 h) e 99 com cerca de 670 h de trabalho |
| Pacotes de cartas depois da coleção completa | Sem uso | 25 moedas cada (desde a 0.17.0, só com todas as cartas no nível máximo) |
| Desafios | Sem prêmio | De 10 a 200 moedas, 380 no total. Quem já tinha concluído recebe ao abrir o jogo |
| Armas de prestígio | Só Força e Destreza | Mais 2 cajados (Inteligência) e 2 maças (Fé) por Prestígio, na Forja 30 e 90 |
| Mago sem arma entre o cajado inicial e a Forja 90 | Cajado de Campanha e Arco de Patrulha não caíam em lugar nenhum | Caem no Salão Partido; o cajado passou de 11 para 16 de ataque |
| Maça do Bastião | Não usava Fé | Também cresce com Fé (grau C) |

**Dificuldade.** Os inimigos da Difícil passaram de ×1,55 para ×1,7 e os da Impossível de ×1,9 para ×3. Vitórias na Impossível em 30 tentativas, sem guarda ativa:

| Personagem | Guerreiro | Mago | Caçador | Acólito | Ladino | Errante |
| --- | --- | --- | --- | --- | --- | --- |
| Nível 25, peças da Guarnição +1 | 0% | 0% | 0% | 0% | 0% | 0% |
| Nível 35, peças avançadas +2 | 83% | 0% | 100% | 13% | 100% | 43% |
| Nível 45, peças avançadas +2 | 97% | 50% | 100% | 73% | 100% | 100% |
| Nível 60, arma de Prestígio III | 100% | 100% | 100% | 100% | 100% | 100% |

Caçador e Ladino já vencem a Impossível no nível 25 com peças avançadas +2. A Difícil continua em 100% para todos com essas peças.

### Trazido do GDD

- **§6 e §30:** a Chave Enferrujada abre os Aposentos do Oficial, saindo da Ala Administrativa. O Lacre do Comandante também abre.
- **§29:** a Viga do Vigia é feita na Forja 45 com 3 Vigas, 2 Cruach e 1 Fragmento de Fairtheoir. O Escudo da Passagem cai do Cosantóir.
- **§35 e §37:** moedas compram espaço permanente no Banco: bolsa +4 por vez (120, 240… até 5 compras) e banco +10 por vez (80, 160… até 5 compras), 3.000 moedas ao todo.

O save ganhou dois campos opcionais, `personagem.ampliacoes` e `desafios.idsPremiados`. Saves antigos abrem sem migração e o esquema continua 19.

## Terceira rodada (versão 0.5.5)

**Selo de Dún Liath (GDD §31).** Só na Impossível: recuperar o Fragmento do Tratado na Ala Administrativa e, na mesma expedição, abrir o Arquivo Selado (pede o Lacre do Comandante). Chance de 25% por visita nessas condições. Vai para a Bolsa em risco, existe um por personagem e não pode ser vendido. Os 500 mapas testados têm um trajeto que passa pelos dois lugares.

O efeito, Trégua Instável, fortalece a segunda técnica quando o herói alterna entre agressiva e defensiva em até 12 segundos: +25% de dano ou 3% da Vida de volta. A primeira versão (+40% e 8%) levava o Guerreiro de nível 25 de 3% para 100% e foi reduzida.

Vitórias na Impossível em 30 tentativas, sem guarda ativa, com peças avançadas +2:

| Nível | Selo | Guerreiro | Mago | Caçador | Acólito | Ladino | Errante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 25 | Sem | 3% | 0% | 100% | 0% | 100% | 0% |
| 25 | Com | 93% | 3% | 100% | 37% | 100% | 40% |
| 35 | Sem | 83% | 0% | 100% | 13% | 100% | 43% |
| 35 | Com | 100% | 50% | 100% | 90% | 100% | 80% |
| 45 | Sem | 97% | 50% | 100% | 73% | 100% | 100% |
| 45 | Com | 100% | 97% | 100% | 100% | 100% | 100% |

**Raridades (GDD §34).** Chance por peça de masmorra:

| Dificuldade | Raro | Épico | Lendário |
| --- | --- | --- | --- |
| Fácil | 0% | 0% | 0% |
| Normal | 8% | 2% | 0% |
| Difícil | 15% | 6% | 1% |
| Impossível | 25% | 15% | 4% |

Épico tem 4 bônus e Lendário tem 5, com valores maiores. Os bônus já contavam na luta, mas nenhuma tela os mostrava; agora aparecem na Bolsa e na ficha.

**Eventos (GDD §32).** Seis eventos com duas escolhas. Cada mapa gerado troca a busca de uma ou duas salas por eventos; a primeira visita não tem nenhum. Nenhuma escolha tira Vida.

**Trava (GDD §35).** Item travado não pode ser vendido até ser destravado. O save ganhou o campo opcional `personagem.idsTravados`; o esquema continua 19.

## Em aberto

- **Reforço do Vigia +2** dá o mesmo que o Reforço de Dún Liath +2 e exige mais nível de Forja.
- **Pedra Sem Nome** ganhou uso na versão 0.24.0: memórias em Dún Liath (GDD, Pedra Sem Nome).

Referência de tempo: um ofício chega ao nível 99 em 52 a 56 horas de trabalho.

## Ajustes de 24/12/2026

- **Trabalho com o jogo fechado:** o limite inicial passou de 4 h para 8 h. Continua somando 2 h a cada dez níveis e 30 min por obra da Taverna.
- **Lobo de Estrada repetido:** dá 5 XP em vez de 35. A primeira vitória não mudou.
- **Contrato de Dún Liath:** os 2 Preparados de Campo já chegam prontos para uso. Soltos na bolsa, eles não entravam na luta.
- **Níveis sugeridos pelo guia:** Normal 10, Difícil 25 e Impossível 45. São referências de simulação, não exigências.

## Estilo de luta (versão 0.13)

A tela oferece "Defende primeiro" (valor `misto`, o padrão) e "Ataca primeiro" (`agressivo`). O valor `defensivo` escolhe sempre a mesma técnica que `misto`, por isso não aparece.

Vitórias em Dún Liath Fácil em 60 tentativas, nível 2, luvas, botas e 6 Preparados de Neantóg, sem guarda ativa e com limite de Vida em 60%:

| Estilo | Guerreiro | Mago | Caçador | Acólito | Ladino | Errante |
| --- | --- | --- | --- | --- | --- | --- |
| Defende primeiro | 82% | 28% | 65% | 82% | 95% | 38% |
| Ataca primeiro | 100% | 68% | 98% | 32% | 98% | 87% |

O padrão não mudou. As dificuldades maiores não foram comparadas.

## Caminhos da Aventura (versão 0.16)

Medido com 80 lutas simuladas por classe e criatura: técnicas iniciais, equipamento comum da fase, sem poções, sem guarda ativa e sem Prestígio.

| Lugar | Nível sugerido | Criaturas comuns, no nível sugerido | Chefe, no nível dele |
| --- | --- | --- | --- |
| Estrada Baixa | 1 | 100% em todas as classes | 100% em todas |
| Bosque Antigo | 5 | 100% em todas | Nível 9: 100% em todas |
| Castelo Vazio | 15 | 99% a 100% | Nível 20: Mago 91%, demais 100% |
| Gruta Funda | 30 | 81% a 100% | Nível 40: Mago 54%, Acólito 59%, Errante 80%, demais 100% |

- **Mago, Acólito e Errante** têm menos folga contra o Dragão. Poções, guarda e mais níveis contam mais para eles.
- **Ganho por hora**, assistindo em velocidade 1 e vendendo todo o saque: de 40 a 450 moedas e de 1.100 a 6.900 XP geral, conforme a criatura. O trabalho comum rende cerca de 90 moedas e 2.200 XP por hora, mas continua com o jogo fechado.
- **Limites protegidos por `caminhos.test.ts`:** comuns acima de 60% no nível sugerido e chefe acima de 40% no nível dele, em cada classe.
- **Ritmo:** cada luta ocupa ao menos metade da sua duração, mesmo pulada. Sem isso, pular renderia muito mais que jogar.
- **Trabalho parado:** durante a luta o ofício espera. É uma troca, não uma soma.

## Obras e espólios (0.18.0)

As obras deixaram de usar só os quatro materiais de nível 1: o conjunto passou de 1,3 para cerca de 37,6 horas de material. Peças feitas com espólios são vendidas pelo valor dos materiais mais o trabalho, então fabricar para vender segue nas 90 moedas por hora. Contas e fontes em [CICLO-DE-JOGO.md](../CICLO-DE-JOGO.md).

## Técnicas, elementos e árvore (0.32.0)

Tempo médio para vencer, em segundos, com nível 30 e a arma comum da fase. Números menores são melhores.

| Comparação | Ogro | Dragão (resiste a Fogo) |
| --- | --- | --- |
| Guerreiro com Golpe de Força / Corte Profundo | 21,6 / 21,1 | 36,5 / 33,9 |
| Ladino com Golpe Oportuno / Golpe Envenenado | 18,0 / 17,8 | 29,2 / 28,0 |
| Mago com Pulso Arcano / Lança de Fogo / Sopro de Geada | 23,7 / 24,1 / 26,4 | 37,6 / 50,3 / 38,9 |
| Espada de Grianchloch / Lâmina de Geada (Poder 20) / Espada do Dragão | 20,7 / 22,9 / 18,7 | 34,2 / 29,6 / 53,9 |

- As técnicas novas equivalem às das classes; o ganho vem de casar o elemento com a fraqueza.
- **Árvore, contra o Golem:** Ritmo de Combate e Sobrecarga ficaram a até 2% do tempo antigo. Mestre do Ritmo ficou até 10% mais rápido no Guerreiro e no Ladino. No Acólito, a recarga menor o fazia gastar turnos com defesas (42,6 s sem o nó, 50,7 s com ele); agora são 37,3 s.
- As técnicas dadas pelas classes não mudaram, e os limites de `equilibrio.test.ts` e `caminhos.test.ts` continuam valendo.
