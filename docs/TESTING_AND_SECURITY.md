# Testes e segurança — estado observado 21/12/2026

## Comandos configurados

`pnpm verificar` executa análise estática, verificação de tipos, testes de workspace e créditos. `pnpm compilar` executa build de produção. Workflow `.github/workflows/validar.yml` instala com `pnpm install --frozen-lockfile` e Node 24, executa testes nativos de ferramentas, `pnpm analisar`, `pnpm verificar:tipos`, `pnpm testar`, `pnpm verificar:creditos` e `pnpm compilar`.

## CI e branch central

O workflow foi ajustado nesta evolução para disparar em push e pull_request para `features/automacaoIA`, além de `main`/`develop`. Antes, a branch central ficava fora dos filtros. Checks ainda precisam executar no PR desta mudança.

## Segurança

A revisão remota identificou PR #13 propondo limite de profundidade na validação de saves (300 níveis rejeitados, limite declarado 256). É uma proposta ainda não integrada e seus testes não foram executados aqui; portanto não é registrada como correção confirmada nem como vulnerabilidade comprovada. OWASP recomenda limites de tamanho/profundidade e validação estrutural/semântica de entradas não confiáveis. Fonte: https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html

## Evidências e limitações

- Confirmados via GitHub Connector: README, package.json, workflow, verificador arquitetural e PRs abertos.
- Não executados: build, TypeScript, lint separado, testes Vitest, cobertura, Playwright, profiling, `pnpm audit` ou análise local de segredos.
- Sem findings críticos/altos confirmados nesta execução; isso não equivale a auditoria completa.
- Plugins GitHub usado; Context7/Superpowers/Firecrawl não confirmados disponíveis. Pesquisa pública via web/OWASP.
- Próximo passo: CI remoto, testes de save/inventário em cenários de entrada inválida, limites e falha de persistência; auditar dependências com lockfile atual.
