# Evolução contínua de Gameplay

## 21/12/2026 — Resgate transacional da Incursão Automática

### Auditoria remota da base
- Branch central consultada: `features/automacaoIA`; HEAD confirmado pelo fetch do commit `81c50f73215df0f0a09fc45002d9c2edfa66277b` (`docs: iniciar registro evolutivo UI UX`, 21/12/2026 01:12 UTC). Commits recentes consultados incluem `018e173` (correção do seletor de rota no playthrough) e `e38ac13` (integração de navegação responsiva/Android, 20/12).
- Código: `pacotes/dominio/fonte/incursaoAutomatica.ts`, `incursaoAutomatica.test.ts`, `armazenamento.ts`, `personagem.ts`, `continuidade.test.ts`, `package.json`.
- SHAs na base: incursão `481a70a0fcb3fd967fc02884e38b4fea11ab6cd2`; teste `81c0e2969cd9bb83abf78dd8cbe094ddca50386e`; armazenamento `e0449fe9aa8183b85c1e8ce951f5f05816293468`; package `4569d71813f56bc14cbb87cc1747980a0576da30`.
- `docs/GAMEPLAY_EVOLUTION.md` não existia na base consultada (fetch remoto retornou 404), por isso este arquivo é criado.

### Mudança
Teste integrado de domínio para `finalizarIncursaoAutomatica`: mochila com 24 espaços ocupados, seed determinística 0 e incursão cautelosa pronta. A tentativa sem espaço deve falhar sem alterar o inventário nem consumir o plano; depois de liberar um espaço, o resgate deve entregar a viga e consumir o plano; um segundo resgate deve falhar por não haver incursão ativa.

### Rationale
Overflow de mochila deve ser recuperável, sem perda parcial de progresso. O jogador pode escolher o que retirar e voltar ao resgate. A operação completa concede recompensa e consome o plano uma única vez. Não muda chances, presets, duração, economia, catálogo ou save schema.

### Pesquisa pública (web, 21/12/2026)
- Machinations, *How to design idle games*, atualizado em 03/07/2024: loops de economia/recompensa e escolhas significativas. https://machinations.io/articles/idle-games-and-how-to-design-them
- Heroic Labs, *What Is Meta Game Design? A Practical Guide to Retention, Loops, and Economy* (resultado recente consultado): inventário, progressão e recompensas são camada meta; concessões devem ser transacionais. https://heroiclabs.com/blog/metagame-design-guide/
- Codex Game Dev Library, guia idle/incremental revisado em 29/08/2026: idempotência de claims, overflow e save/migration são contratos de risco. https://github.com/cloverwoodstudio/codex-game-dev-library/blob/main/guides/genres/idle-incremental.md

### Ferramentas
- GitHub Connector: branches, commits, PRs, fetch remoto, branch isolada e commits de arquivos.
- Web search: referências públicas listadas.
- Context7, Firecrawl, Figma, analytics e asset tools dispensados: não necessários para esta regressão de domínio.

### Evidências e validação
- Branch criada diretamente do HEAD central `81c50f73215df0f0a09fc45002d9c2edfa66277b`.
- Commit de teste: `e45f1d05f86b9a05104188d66b1a7393ff2cc131`.
- Teste e documentação foram escritos via GitHub Connector e serão conferidos no compare e fetch remoto. Testes Vitest, `pnpm verificar`, typecheck, lint, build e playtest não foram executados nesta sessão remota; CI pendente. Não alegar aprovação.
- 40 minutos de trabalho técnico ativo não são mensuráveis por ferramenta confiável; não alego cumprimento.

### Riscos e escopo futuro
- Confirmar fixture no runner: depende da estrutura inicial de personagem e IDs do catálogo.
- O preset atual produz uma única definição de recompensa; lote multi-definição é evolução futura, não bug atual demonstrado.
- Não fazer merge; integração é responsabilidade da automação arquitetural.
