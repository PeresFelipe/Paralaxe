# ADR — Integridade dos parâmetros persistidos da Incursão Automática

- Data: 21/12/2026
- Estado: proposta em PR
- Contexto: o plano da Incursão Automática fica no estado persistido da partida. A consulta de resultado valida tipos e intervalos genéricos, mas um plano alterado pode conter chance acima do preset, duração incorreta ou saque arbitrário.

## Decisão

Na consulta do resultado, validar o plano contra o preset oficial: duração exata de 15/30/60 minutos, chance entre chance base e bônus máximo de 12 pontos percentuais (cap 94%) e recompensa em recursos permitidos, com quantidade por pilha limitada ao preset e total limitado a duas vezes o saque-base; múltiplas pilhas são aceitas para manter o teste de capacidade cumulativa do inventário. A consulta continua pura e determinística; não depende do relógio global nem de persistência.

## Consequências

- Evita chance, duração ou saque ilimitados por edição do save sem adicionar campos ou alterar o esquema; permite mais de uma pilha válida e preserva a verificação de capacidade atômica.
- Mantém os presets como escolhas de risco/tempo/recompensa e não altera plano legítimo produzido pelo planejador.
- Planos modificados fora das regras oficiais falham com mensagem explícita; dados antigos válidos continuam aceitos.
- Testes integrados devem cobrir adulteração de chance, saque e duração.

## Evidência

Branch-base `features/automacaoIA`, SHA `190678e235d13d8b0978fbe40d086d1db8345940`. Arquivos analisados: `pacotes/dominio/fonte/incursaoAutomatica.ts` e `pacotes/dominio/fonte/incursaoAutomaticaIntegrada.test.ts`. Pesquisa: Machinations (03/07/2024), PWR Build (14/12/2026), Idle and Incremental Game Playbook (29/08/2026), URLs registradas em `docs/GAMEPLAY_EVOLUTION.md`.

## Validação

Teste de regressão foi adicionado. Testes automatizados, typecheck, lint, build e playtest não foram executados no runtime remoto; CI pendente.
