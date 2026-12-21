# Evolução de Gameplay — Incursão Automática

## Execução: validação cumulativa de recompensas

- **Base auditada:** `features/automacaoIA`, commit recente `018e1733332126cbe702d2d580ca733479902247` (GitHub Connector; branch central consultada).
- **Branch de trabalho:** `features/incursao-automatica-capacidade-atomica`.
- **Sistema:** `pacotes/dominio/fonte/incursaoAutomatica.ts` e teste de domínio homônimo.
- **Problema:** finalizar a incursão validava cada recompensa contra o inventário original. Se o save/plano contivesse duas pilhas de definições diferentes e só restasse um espaço, ambas poderiam passar isoladamente; a aplicação posterior poderia exceder o limite.
- **Decisão:** validar contra uma partida projetada cumulativamente. Cada recompensa aprovada é adicionada à projeção antes da próxima checagem. O estado persistido só é construído depois que todo o lote passa.
- **Compatibilidade:** não muda esquema de save, presets, chance, duração ou catálogo. Plano inválido/overflow continua ativo e resgatável após liberar espaço; sem concessão parcial.
- **Teste adicionado:** partida com 23/24 slots e duas recompensas novas; confirma erro, inventário sem alteração e plano ainda ativo. Semente 0 com chance 94% produz sucesso determinístico (valor calculado pelo algoritmo: 0,00776513).
- **Pesquisa pública (21/12/2026):** Triara inventory design, 21/05/2026, https://erandel.com/en/blog/triara-inventory-design — capacidade deve gerar decisões pequenas sem transformar o inventário em manutenção constante. Between Adventures IDLE patch notes, https://steamdb.info/patchnotes/25289953/ — loot pendente preservado e auto-loot pausado em mochila cheia. DEV Community, 19/12/2026, https://dev.to/rileyfastdigital/building-a-bug-free-inventory-weighted-loot-table-atomic-crafting-system-in-godot-4-pure-3d07 — operações de inventário/crafting atômicas diante de overflow.
- **Ferramentas:** GitHub Connector usado para branch, commits e leitura/gravação de arquivos. Pesquisa web usada. Context7/Firecrawl dispensados: alteração TypeScript local de domínio, sem API externa.
- **Validação:** arquivos gravados via API de conteúdo GitHub; teste escrito, não executado localmente neste runtime. Vitest, typecheck, lint, build e CI pendentes; sem alegação de aprovação.
- **Risco restante:** outros fluxos de loot com listas de múltiplas definições devem usar a mesma projeção cumulativa. Não fazer merge; integração pertence à automação arquitetural.
- **Tempo ativo de 40 min:** não mensurável por ferramenta disponível; não alegado.
