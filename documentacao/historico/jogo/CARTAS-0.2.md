# Cartas de Profissão — expansão 0.2

> Registro histórico. As regras em vigor estão em [Sistema de cartas](../../implementacao/SISTEMA-DE-CARTAS-PROFISSOES.md).

## Objetivo
Oferecer uma terceira configuração de carta para cada uma das sete profissões, sem introduzir novo campo persistente, recurso ou regra de aplicação.

## Opções
Cada profissão mantém as cartas especializadas existentes (+12% XP ou -8% tempo) e recebe `Ritmo e Maestria`, incomum, com +5% XP e -3% duração. Total: 21 cartas.

## Regras
- Uma carta por profissão continua sendo o limite de equipamento.
- O bônus híbrido é aplicado pelo motor existente em atividade ociosa e receita de fabricação.
- IDs persistem como definições de conteúdo; não há IDs novos no save nem migração.
- Os efeitos são deliberadamente menores que as opções puras; a soma dos dois percentuais fica em até 15 pontos.

## Testes
O teste de catálogo verifica 21 IDs únicos, três definições por profissão, valores híbridos e limites numéricos.
