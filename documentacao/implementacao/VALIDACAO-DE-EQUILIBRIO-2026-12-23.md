# Validação de equilíbrio — 23/12/2026

Números medidos com as funções reais do jogo, sem guarda ativa do jogador. Vitórias em 200 tentativas por caso. `pacotes/conteudo/fonte/equilibrio.test.ts` protege os principais.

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

## Em aberto, depende de decisão do projeto

- **Nível geral 99** pede 1.737.405 XP. Uma volta completa nos sete ofícios dá 3.430 e a melhor expedição medida, 408: seriam mais de 4 mil expedições.
- **Cartas:** a coleção de 21 fecha com cerca de 8 pacotes e o jogo dá 64. Os outros não servem para nada.
- **Armas de prestígio** são todas de Força e Destreza. Mago e Acólito não têm uma própria.
- **Difícil e Impossível** têm 100% de vitória para todas as classes no nível 20 com equipamento +2.
- **Reforço do Vigia +2** dá o mesmo que o Reforço de Dún Liath +2 e exige mais nível de Forja.
- **Desafios** não dão recompensa.

Referência de tempo: um ofício chega ao nível 99 em 52 a 56 horas de trabalho.
