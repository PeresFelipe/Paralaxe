# Evolução arquitetural contínua

## 2026-12-21 — CI para branch central de integração

- **Branch central:** `features/automacaoIA`
- **Commit inicial lido:** `81c50f73215df0f0a09fc45002d9c2edfa66277b`
- **Problema:** `.github/workflows/validar.yml` executava em push e pull_request somente para `main` e `develop`. PRs dirigidos à branch central de agentes não recebiam o pipeline de validação definido no repositório, deixando a fila de integração sem build/typecheck/testes automatizados pelo workflow.
- **Solução:** incluir `features/automacaoIA` nos filtros de push e pull_request do workflow existente, sem duplicar jobs ou reduzir os checks.
- **Justificativa:** reutilizar o pipeline já estabelecido é menor e mais consistente que criar um segundo workflow divergente. A branch central passa a receber as verificações já declaradas no YAML.
- **Arquivos:** `.github/workflows/validar.yml`, `docs/TESTING_AND_SECURITY.md`, `docs/ARCHITECTURE_EVOLUTION.md`.
- **Impacto:** validação contínua da branch central e de PRs com esse destino; não altera runtime, gameplay, save ou dependências.
- **Testes:** inspeção remota do workflow original e scripts no `package.json`; nenhuma execução local nesta sessão.
- **Resultado:** commit/PR submetido para revisão; execução de Actions ainda depende de evento remoto e não é antecipadamente declarada verde.
- **Limitações:** não foi possível executar Node/pnpm/Vitest/build no runtime remoto do conector; tempo técnico ativo não mensurável.
- **Pesquisa:** OWASP Input Validation Cheat Sheet (https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html) orienta validação com limites e tratamento de entrada; aplicada aqui como contexto de estratégia, sem alegar finding novo.
- **Ferramentas/plugins:** GitHub Connector usado para branch, HEAD, árvore, arquivos, PRs e commit remoto. Web usada para consultar OWASP. Skills de engenharia específicas e Context7/Superpowers/Firecrawl não confirmados como conectados; Notion, Vercel e analytics dispensados por não serem necessários ao escopo.
- **Próxima oportunidade:** validar e revisar todos os PRs de UI/gameplay/segurança com o CI habilitado; ampliar testes de integração de backup/IndexedDB após execução real da suíte.
