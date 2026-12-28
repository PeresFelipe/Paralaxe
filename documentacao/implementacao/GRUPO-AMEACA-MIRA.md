# Grupo, Ameaça e Mira

**Referência:** GDD §§18, 21–23. No jogo desde a versão 0.33.0.

## Jornada

As cenas têm sala fixa em Cill Bháite e avançam uma a uma. Uma expedição perdida não apaga o que já aconteceu: na visita seguinte, a história segue de onde parou e, se já houver acordo, Mira entra junto.

| Cena | Onde | O que muda |
| --- | --- | --- |
| Rastros | Sala dos Copistas, antes da luta | Só sinais dela |
| Encontro | Enfermaria, antes da luta | Acordo até o sino e lição da luta em dupla |
| Divergência | Lavatório | Primeira conversa sobre os monstros |
| Depois do sino | Campanário, após a vitória | Ela convida para a Taverna |
| Reencontro | Taverna, sem prazo | Aceitar a recruta e a coloca na formação; recusar mantém o convite |

Ninguém a resgata, nenhuma resposta é a certa e nenhuma muda prêmios. Ela não sai do grupo por discordância.

## Luta em dupla

`simularCombate` recebe a parceira como um lutador opcional. Sem ela, o resultado é idêntico ao da luta solo.

- **Números:** 40% da Vida e 25% do dano por segundo do herói. Ela não tem nível nem equipamento.
- **Olho de Caçadora:** +5 pontos de chance de crítico para os dois. Só vale se ela começar a luta de pé.
- **Flecha Certeira:** o dobro do dano, a cada 9 segundos.
- **Ameaça:** o inimigo ataca quem mais o ameaça. As flechas ameaçam 2,5 vezes mais por ponto de dano, e quem é atingido perde metade da Ameaça. Ela recebe cerca de um em cada três golpes.
- **Guarda:** erguer a guarda provoca o inimigo por 3 segundos. Chefes resistem a repetições por 10.
- **Recuo:** com a Vida em zero, ela sai da luta e volta na sala seguinte com pelo menos metade. A derrota só acontece se o herói cair.
- **Inimigos:** em dupla, +25% de Vida e +10% de dano.

## Equilíbrio medido em 27/12/2026

Média das seis classes em 24 expedições cada, sem erguer a guarda.

| Dificuldade e nível | Sem Mira | Com Mira |
| --- | --- | --- |
| Fácil, 12 | 80% | 99% |
| Normal, 28 | 78% | 100% |
| Difícil, 40 | 42% | 96% |
| Impossível, 60 | 20% | 73% |

O Acólito no Impossível continua em 4%.

## Limites

- Dún Liath é solo por definição do GDD; as estradas e a Incursão Automática também.
- Faltam a missão pessoal, o avanço do vínculo e outros parceiros. A formação aceita até três.

## Testes

`jornadaDeMira.test.ts` (conteúdo) percorre a masmorra inteira; `ameaca.test.ts` e `grupo.test.ts` (domínio) cobrem as regras; `mira.test.tsx` (jogo) cobre as conversas e as barras.
