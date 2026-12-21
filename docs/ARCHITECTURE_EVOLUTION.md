# Evolução arquitetural

## 2026-12-21 — CI para branch central

- **Commit inicial observado:** `81c50f73215df0f0a09fc45002d9c2edfa66277b` (`features/automacaoIA`, informado e comparado em PRs abertos; branch search confirmou existência).
- **Problema:** `.github/workflows/validar.yml` filtrava push e pull_request apenas para `main` e `develop`; PRs destinados à branch central não disparavam esse workflow.
- **Solução:** incluir `features/automacaoIA` nos filtros de push e pull_request, preservando job, permissões read-only, Node 24, pnpm frozen-lockfile, análise, tipos, testes, créditos e build.
- **Justificativa:** exigir o mesmo pipeline de qualidade em branch de integração sem criar workflow paralelo ou relaxar checks.
- **Arquivo alterado:** `.github/workflows/validar.yml`.
- **Impacto:** futuros PRs para a branch central podem disparar validação completa; execução ainda depende de Actions após abrir PR.
- **Pesquisa:** OWASP Input Validation Cheat Sheet recomenda validar sintaxe e semântica, estruturas aninhadas e limites; GitHub documenta filtros de eventos e proteção de branches. Fontes: https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html e https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/triggering-a-workflow
- **Plugins:** GitHub Connector usado para branch, README, package.json, workflow, verificador arquitetural e inventário de PRs. Context7/Superpowers/Firecrawl/Notion não foram confirmados disponíveis; não alego uso. Web consultou OWASP. Analytics e Vercel dispensados por não serem necessários à alteração.
- **Testes/resultados:** não executados localmente (sem checkout/runtime pnpm neste fluxo). Workflow remoto será o validador; CI ainda pendente. Duração ativa de 40 min não mensurável e não alegada.
- **Limitações:** não foi possível confirmar regras de proteção/reviews por API nesta execução; PRs abertos relatam checks não disparados ou não executados.
- **Próxima oportunidade:** validação profunda e transacional dos planos/saves da incursão, com testes negativos e limite de estrutura.
