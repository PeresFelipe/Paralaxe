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
# Evolução arquitetural — Paralaxe

## 21/12/2026 — Limite de profundidade na validação de saves

- **Branch central lida:** `features/automacaoIA`
- **Commit inicial:** `81c50f73215df0f0a09fc45002d9c2edfa66277b`
- **Problema:** a verificação recursiva de números finitos/ciclos atravessava toda a estrutura de saves sem limite de profundidade. Um JSON profundamente aninhado (inclusive em extensões opcionais aceitas) podia causar `RangeError` de stack overflow em vez de uma rejeição controlada.
- **Solução:** limitar a travessia a 256 níveis e emitir o erro padronizado de save inválido com o caminho da estrutura.
- **Justificativa:** defesa em profundidade para validação local de dados externos/importados; mantém o contrato atual, sem mudar formato, domínio ou comportamento de saves normais.
- **Arquivos:** `pacotes/persistencia/fonte/validarIntegridadeDaPartida.ts`, teste correspondente, `ARCHITECTURE.md`, `docs/TESTING_AND_SECURITY.md`.
- **Impacto:** saves com profundidade extraordinária passam a ser rejeitados de forma previsível antes de atingir a profundidade máxima da pilha. Dados rasos válidos permanecem aceitos.
- **Pesquisa:** JSON é formato de dados não confiável ao importar; limites explícitos e validação de entradas são recomendados pela OWASP. Referência: [OWASP Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html). A validação permanece local e não executa testes ofensivos externos.
- **Testes:** adiciona caso determinístico com estrutura de 300 níveis; execução local não disponível neste fluxo remoto. CI/runner ainda precisa confirmar build, tipos, lint e suite.
- **Limitações:** limite 256 é uma proteção genérica; não foi medida performance em navegador nem executado benchmark.
- **Próxima oportunidade:** ampliar testes de fronteira do importador de backup e executar matriz completa de CI com dados de migração legado.
