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
