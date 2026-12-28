# Testes e segurança — Paralaxe

## Estratégia de validação

O monorepo usa pnpm workspace e TypeScript. O workflow `.github/workflows/validar.yml` define o pipeline de CI atual:

1. Checkout completo do Git.
2. Node.js 24 e pnpm configurado pelo workflow.
3. Instalação reproduzível com `pnpm install --frozen-lockfile`.
4. Verificação de idioma em pull requests e teste unitário do verificador.
5. Teste do preparo/cadência de animações.
6. Análise de lockfile, arquitetura, CSS e dependências (`pnpm analisar`).
7. Verificação de tipos (`pnpm verificar:tipos`).
8. Testes automatizados do workspace (`pnpm testar`).
9. Créditos/licenças (`pnpm verificar:creditos`).
10. Build de produção (`pnpm compilar`).

## Cobertura de áreas críticas

- Domínio: regras e invariantes devem permanecer em pacotes sem dependência de React ou navegador.
- Persistência: testes de formato, migração, integridade, backup, IndexedDB, transação, dados inválidos e recuperação.
- UI/React/Phaser: testes de contratos e ciclo de vida; cenários visuais e acessibilidade precisam de validação de navegador quando o teste unitário não for suficiente.
- Entrada/save: limites de tamanho e profundidade, estrutura inesperada, ciclos, números não finitos e rejeição sem mutar dados.
- Segurança: revisar dependências e lockfile, dados locais manipuláveis, limites cliente-servidor, segredos, URLs externas e logs. Não existe evidência neste documento de backend/autenticação remota; não presumir tais controles.

## Segurança e referências

Aplicar validação sintática e semântica, limites de tamanho/profundidade, rejeição de entradas inválidas e tratamento seguro de erros. A validação não substitui autorização nem codificação de saída.

- OWASP Input Validation Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html
- OWASP Proactive Control C3: https://top10proactive.owasp.org/the-top-10/c3-validate-input-and-handle-exceptions/
- RFC 8259 (JSON): https://www.rfc-editor.org/rfc/rfc8259

## Resultado desta evolução (2026-12-21)

- Inspeção remota do workflow e manifestos feita via conector GitHub.
- Identificada lacuna: workflow disparava somente em push/PR para `main` e `develop`, não para PRs destinados a `features/automacaoIA`.
- Alteração proposta nesta branch inclui `features/automacaoIA` nos filtros de push e pull_request para que a fila central receba o mesmo pipeline.
- **Execução local nesta sessão:** não executada (sem checkout/runner local). Build, typecheck, lint e testes não são declarados como aprovados.
- **CI remoto:** só poderá ser confirmado depois que a branch e PR forem publicados e o GitHub Actions concluir os jobs.
- **Auditoria de dependências:** npm/pnpm audit não executada. Nenhuma vulnerabilidade foi confirmada nem descartada nesta execução.
- **Tempo técnico de 40 minutos:** não há medidor confiável neste runtime; cumprimento não alegado.

## Riscos residuais e próximos passos

- Confirmar que GitHub Actions roda para PRs cujo destino é `features/automacaoIA`.
- Rever os PRs abertos individualmente após os checks, incluindo visual, acessibilidade e segurança conforme escopo.
- Executar a suite e auditoria de dependências em runner e registrar resultados reais.
- Adicionar testes de integração de persistência para falhas de transação e restauração quando lacunas forem confirmadas por execução.
# Testes e segurança — Paralaxe

## Estratégia

- Testes unitários determinísticos com Vitest nos pacotes de domínio, conteúdo, persistência e interface.
- Testes de persistência usam `fake-indexeddb` para exercitar leitura, gravação, abortos de transação, migração e reabertura sem depender de saves reais do usuário.
- Verificações estáticas da raiz incluem arquitetura/ciclos, lockfile, CSS Modules, idioma e créditos; build e TypeScript são scripts separados e incluídos em `pnpm verificar`.
- Backup: envelope versionado, máximo 25 MiB e 200 partidas; todo o lote é validado antes de gravar numa transação única. IDs locais existentes não são sobrescritos pelo importador.

## Execução 21/12/2026 — revisão de segurança de saves

- **Escopo:** validação do agregado persistido e importação JSON, sem acesso a dados reais ou serviços externos.
- **Achado (confiança alta, severidade média):** a caminhada recursiva de integridade não tinha limite de profundidade. Estruturas profundamente aninhadas poderiam gerar falha de pilha não controlada durante validação.
- **Mitigação proposta nesta branch:** limite de 256 níveis na travessia de integridade e teste negativo para 300 níveis.
- **Comandos:** não executados neste ambiente remoto via GitHub API; build, `pnpm verificar:tipos`, `pnpm analisar`, `pnpm testar`, `pnpm verificar` e audit de dependências permanecem pendentes de CI/runner.
- **Cobertura:** números de cobertura não estão configurados/consultados nesta execução; nenhum percentual afirmado.
- **Risco residual:** limite de profundidade não limita por si só a quantidade total de propriedades; arquivo de backup já limita entrada a 25 MiB e 200 partidas.
- **Ferramentas:** GitHub Connector usado para estado e conteúdo remoto; web search usado para referências públicas; skills de engenharia/testes específicas não retornaram no catálogo. Context7/Superpowers/Firecrawl não foram confirmados como conectados.
- **Próximos passos:** CI integral, auditoria de dependências sem atualização em massa e testes de limites do envelope/restauração.
