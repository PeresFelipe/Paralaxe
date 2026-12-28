# Evolução arquitetural contínua

## 2026-12-21 — CI para branch central de integração

- **Branch central:** `features/automacaoIA`
- **Commit inicial lido:** `81c50f73215df0f0a09fc45002d9c2edfa66277b`
- **Problema:** `.github/workflows/validar.yml` executava em push e pull_request somente para `main` e `develop`. PRs dirigidos à branch central de agentes não recebiam o pipeline de validação definido no repositório, deixando a fila de integração sem build/typecheck/testes automatizados pelo workflow.
- **Solução:** incluir `features/automacaoIA` nos filtros de push e pull_request do workflow existente, sem duplicar jobs ou reduzir os checks.
- **Justificativa:** reutilizar o pipeline já estabelecido é menor e mais consistente que criar um segundo workflow divergente. A branch central passa a receber as verificações já declaradas no YAML.
- **Arquivos:** `.github/workflows/validar.yml`, `documentacao/arquitetura/TESTING_AND_SECURITY.md`, `documentacao/historico/arquitetura/ARCHITECTURE_EVOLUTION.md`.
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
- **Arquivos:** `pacotes/persistencia/fonte/validarIntegridadeDaPartida.ts`, teste correspondente, `ARCHITECTURE.md`, `documentacao/arquitetura/TESTING_AND_SECURITY.md`.
- **Impacto:** saves com profundidade extraordinária passam a ser rejeitados de forma previsível antes de atingir a profundidade máxima da pilha. Dados rasos válidos permanecem aceitos.
- **Pesquisa:** JSON é formato de dados não confiável ao importar; limites explícitos e validação de entradas são recomendados pela OWASP. Referência: [OWASP Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html). A validação permanece local e não executa testes ofensivos externos.
- **Testes:** adiciona caso determinístico com estrutura de 300 níveis; execução local não disponível neste fluxo remoto. CI/runner ainda precisa confirmar build, tipos, lint e suite.
- **Limitações:** limite 256 é uma proteção genérica; não foi medida performance em navegador nem executado benchmark.
- **Próxima oportunidade:** ampliar testes de fronteira do importador de backup e executar matriz completa de CI com dados de migração legado.

## 2026-12-21 — Consolidação da fila de PRs da branch central

- **Branch de destino:** `features/automacaoIA`.
- **Lote integrado:** PRs #11 a #34 (24 PRs), todos confirmados como mesclados pelo GitHub.
- **UI, acessibilidade e mobile:** #11, #12, #14, #15, #17, #18 e #33 — legibilidade do HUD, safe area, movimento/acessibilidade, alvos de toque, stepper semântico, foco e leitura de recursos em telas estreitas.
- **Persistência e segurança:** #13 — limite de profundidade na validação de saves e teste de regressão.
- **CI e arquitetura:** #16 e #31 — workflow de validação habilitado para a branch central; #31 complementou a documentação de pacotes e fronteiras, sem duplicar os filtros já aplicados.
- **Inventário:** #19, #21 e #24 — ocupação/capacidade, anúncios acessíveis de filtros e alvos touch responsivos.
- **Cartas:** #20, #22 e #23 — cartas híbridas e regressões de pacote, sorteio, aplicação em atividade/receita, remoção e marcos de profissão.
- **Masmorra:** #25, #26 e #27 — extração segura, falha atômica por capacidade e retry de transferência de equipamento.
- **Incursão Automática:** #28, #29, #30 e #32 — capacidade cumulativa, resgate transacional/idempotente, validação de plano persistido e integridade temporal; ADR registrado em `documentacao/arquitetura/decisoes/ADR-2026-12-21-linha-temporal-incursao.md`.
- **Continuidade:** #34 — congelamento e retomada dos três espaços de trabalho preservando progresso parcial e seleção.
- **Método de integração:** squash merge com SHA esperado. Em PRs com sobreposição, a branch foi atualizada sobre o estado corrente da central e os trechos foram combinados sem forçar atualização destrutiva. Documentação funcional, de UI, arquitetura, segurança e gameplay foi consolidada nos arquivos correspondentes.
- **Validação:** no último levantamento após o lote, a busca de PRs abertos retornou zero. O workflow `Validar versão 0.1` foi disparado para o commit de integração e estava `queued`; os checks não devem ser considerados aprovados até o GitHub Actions concluir. Vitest, typecheck, lint, build e playtest não foram executados manualmente neste runtime.

## 2026-12-21 — Correção do primeiro resultado de CI após consolidação dos PRs

- O workflow `Validar versão 0.1` (run `50874434634`, commit `88f214a2468e63f115199e62f211c3a32ac9b8f0`) concluiu com falha em `pnpm analisar`.
- A falha apontou uso direto de `<progress>` fora de `components/ui` no inventário e medidas/estilos CSS literais em `GradeDoInventario.module.css` e `mundo-vivo.css`.
- Correção: o inventário passa a usar o componente público `ProgressBar`; alturas, raios, contornos, espaçamentos, peso e camadas passam a referenciar tokens existentes.
- Os demais passos (typecheck, testes do workspace, créditos e build) foram ignorados pelo workflow após a falha de análise. Não são considerados aprovados.
- Um novo push na branch central dispara nova execução; somente seus resultados poderão confirmar se a análise e as etapas restantes passaram.

## 2026-12-21 — Ajustes residuais após segunda execução do analisador

- A segunda execução reduziu as violações de 32 para 6, todas em `mundo-vivo.css`: segundo alvo de toque, contorno da etapa ativa, tamanho e espaçamento tipográfico dos recursos e contorno em cores forçadas.
- Os resíduos foram convertidos para tokens semânticos de dimensão, tipografia e camada já existentes, preservando o resultado visual pretendido.
- O componente de barra do inventário já utiliza `ProgressBar`; as medidas da barra e seus raios também foram substituídos por tokens.
- A nova execução do workflow é necessária para confirmar a análise e liberar typecheck, testes, créditos e build.

## 2026-12-21 — Correção de sintaxe nos testes da extração de masmorra

- Depois de corrigir as violações do analisador, o lint do pacote de domínio detectou um fechamento ausente no teste cumulativo de extração da masmorra.
- A chave foi restaurada entre os cenários de retry de itens da bolsa e retry de transferência de equipamento; os dois casos permanecem separados dentro do mesmo `describe`.
- O próximo workflow deve confirmar lint, tipos, suíte completa, créditos e build. O resultado ainda não está antecipado.

### Fechamento do bloco de regressões da masmorra

- A execução seguinte do lint ainda detectou o fechamento do `describe` externo ausente após os dois testes cumulativos de retry.
- O fechamento foi restaurado explicitamente ao final de `masmorra.test.ts`; ambos os testes individuais permanecem fechados separadamente.

## 2026-12-22 — Integração dos PRs #43–#56 e correção de tipagem

- PRs abertos #43–#56 (exceto o número inexistente #49) foram conferidos individualmente e mesclados na branch central `features/automacaoIA`: diagnósticos/capturas UI, viewports compactos, preferência de movimento, auditoria de teclado/foco, desvios de Dún Liath e integração de movimento reduzido com Phaser.
- Alterações sobrepostas foram consolidadas no mesmo grafo de conteúdo e no roteiro Playwright, preservando as rotas existentes e evitando duplicação da preferência já extraída para hook.
- A CI do HEAD de integração aprovou análise arquitetural e CSS Modules, mas `pnpm verificar:tipos` encontrou inferência estreita no BFS do novo teste de grafo: a fila foi inferida como array do literal `sala.entrada`, embora receba IDs de outras salas.
- Correção: declarar a fila como `string[]`, mantendo o conjunto de visitadas tipado e a verificação de alcance do chefe.
- Testes, lint, TypeScript e build ainda dependem da próxima execução do GitHub Actions; o resultado anterior não é considerado aprovação completa.

- A segunda execução de tipos identificou a mesma inferência literal nas chaves do `Map` de salas do teste de Dún Liath. O mapa agora declara chave `string` e valor como união das definições de sala, compatível com as arestas do grafo.

- Integração #43–#56: a suíte de Dún Liath foi ajustada para que o gerador procedural preserve a nova quantidade de salas do mapa-base e mantenha cobertas as escolhas de rota. Os contratos de contagem agora são relativos ao catálogo; a armadilha procedural é validada como rota alcançável, não como passagem obrigatória quando existe desvio opcional.

- O contrato temporal/topológico da geração procedural foi atualizado para 15–21 salas após a inclusão do encontro opcional do Sinaleiro; a matriz de 128 sementes continua verificando que todas as rotas alcancem o chefe dentro desse limite.

- A matriz de 128 sementes do gerador procedural confirma o novo teto de 22 salas por rota, refletindo a opção adicional do Posto do Sinaleiro; a verificação não foi removida nem substituída por limite aberto.
