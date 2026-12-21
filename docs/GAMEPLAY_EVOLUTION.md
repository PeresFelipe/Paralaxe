# Evolução contínua de Gameplay — 21/12/2026

## Incursão Automática: validação defensiva do plano antes do sorteio

- Branch central auditada: `features/automacaoIA`; commit recente confirmado: `018e1733332126cbe702d2d580ca733479902247` (correção do seletor de rotas do playthrough, 20/12/2026).
- Arquivos lidos remotamente: `pacotes/dominio/fonte/incursaoAutomatica.ts` (blob `481a70a0fcb3fd967fc02884e38b4fea11ab6cd2`), `incursaoAutomatica.test.ts` (blob `81c0e2969cd9bb83abf78dd8cbe094ddca50386e`) e `package.json` (blob `4569d71813f56bc14cbb87cc1747980a0576da30`).
- Achado: consulta de resultado recebia plano serializável e sorteava sem validar chance, semente ou conteúdo de recompensa. Plano inválido poderia produzir resultado inconsistente ou item com quantidade zero/negativa.
- Mudança: valida preset, semente uint32 segura, chance finita [0,1], ID de definição não vazio e quantidade inteira positiva antes do sorteio. Não altera os valores gerados pelo planejador nem o esquema persistido.
- Testes escritos para chance >1, semente negativa, ID vazio e quantidade zero.
- Pesquisa: PlayFab, *Consumption best practices*, https://learn.microsoft.com/uk-ua/gaming/playfab/pricing/consumption-best-practices; Lunar Pug Studio, *Prevent duplicate rewards from dialogue commands*, publicado 06/12/2026, https://lunarpug.studio/gamedev/game-programming/dialogue-commands-idempotent-rewards/; Codex Game Dev Library idle/incremental playbook, revisão 29/08/2026, https://github.com/cloverwoodstudio/codex-game-dev-library/blob/main/guides/genres/idle-incremental.md.
- GitHub Connector usado para leitura/escrita; web usada para pesquisa. Context7 e Firecrawl dispensados, sem API ou framework novo.
- Vitest, tipos, lint, build e playtest não executados; sem runner local. Duração ativa de 40 minutos não mensurável, não alegada.
