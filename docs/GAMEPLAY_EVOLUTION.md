# Evolução contínua de Gameplay

## 2026-12-21 — Resgate transacional da Incursão Automática

### Auditoria remota
- Branch-base: `features/automacaoIA`; commits recentes consultados pelo GitHub Connector: `018e1733332126cbe702d2d580ca733479902247` (correção do seletor de rotas de playthrough, 20/12/2026) e `e38ac1332e1c11d7e8a099ee4164f6e473035747` (integração de navegação responsiva/Android).
- Código lido: `pacotes/dominio/fonte/incursaoAutomatica.ts`, `incursaoAutomatica.test.ts`, `armazenamento.ts`, `personagem.ts`, `continuidade.test.ts` e `package.json`.
- SHA dos arquivos na base consultada: incursão `481a70a0fcb3fd967fc02884e38b4fea11ab6cd2`; teste `81c0e2969cd9bb83abf78dd8cbe094ddca50386e`; armazenamento `e0449fe9aa8183b85c1e8ce951f5f05816293468`; package `4569d71813f56bc14cbb87cc1747980a0576da30`.
- O documento de evolução não existia em `docs/GAMEPLAY_EVOLUTION.md` na base (fetch retornou 404); esta execução cria o registro.

### Mudança
Teste integrado de domínio para a função `finalizarIncursaoAutomatica`: inventário de 24 espaços, seed determinística 0 e incursão cautelosa pronta para resgate. A primeira tentativa sem espaço deve falhar sem alterar inventário ou consumir o plano; após liberar um slot, resgata a viga e encerra o plano; uma segunda tentativa deve falhar por não haver incursão ativa.

### Decisão de design
O overflow é um obstáculo recuperável, não uma perda de progresso. O jogador pode decidir qual item retirar e retomar o resgate. A conclusão deve ser uma operação única: toda a recompensa entra ou nada entra, e o plano pendente é consumido somente depois de um resgate válido. Sem mudança de balanceamento, catálogo, duração, chance ou save schema.

### Pesquisa de referência (web, 21/12/2026)
- Machinations, *How to design idle games*, atualizado em 03/07/2024: economia e recompensa precisam sustentar o loop e escolhas de otimização ativa. https://machinations.io/articles/idle-games-and-how-to-design-them
- Heroic Labs, *What Is Meta Game Design?* (resultado recente consultado nesta execução): inventário, progressão e recompensa são camadas meta; concessões devem ser transacionais e ligadas a fontes confiáveis. https://heroiclabs.com/blog/metagame-design-guide/
- Codex Game Dev Library, guia idle/incremental revisado em 29/08/2026: lista claims idempotentes, overflow numérico e save/migration como contratos de alto risco. https://github.com/cloverwoodstudio/codex-game-dev-library/blob/main/guides/genres/idle-incremental.md

### Ferramentas
- GitHub Connector: branch, commits recentes, PRs abertos, fetch de arquivos, criação de branch e commits de arquivos usados.
- Web search: referências públicas acima.
- Context7/Firecrawl/Figma/analytics: dispensados; teste de domínio não exigiu documentação de framework, assets ou telemetria.

### Evidência e validação
- Branch de trabalho criada do commit `018e1733332126cbe702d2d580ca733479902247`.
- Commits nesta branch: `100c186b22c86d514f548df28dd8476a2a64b96a` (teste transacional) e `26b21e12771a04913e7ebb1d755c834fded9d232` (organização de imports).
- O arquivo foi atualizado via GitHub Contents API e relido. Testes não executados nesta sessão: Vitest, pnpm verificar, typecheck, lint, build e playtest. CI deverá confirmar o teste; não alegar aprovação.
- Duração de 40 minutos de atividade técnica não mensurável por ferramenta confiável; não alegada.

### Riscos
- Fixture de domínio depende da estrutura inicial do personagem e dos IDs de itens, verificar no runner.
- O modo automático atualmente entrega apenas um tipo de recompensa; lote multi-definição ainda é uma futura expansão, não uma falha presente confirmada.
- Não fazer merge. Integração é responsabilidade da automação arquitetural.
