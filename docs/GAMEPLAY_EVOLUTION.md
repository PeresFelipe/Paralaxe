# Evolução de Gameplay

## 21/12/2026 — Integridade e limites do sistema de pacotes

### Base auditada
Branch central `features/automacaoIA`. Arquivos consultados via GitHub Connector:
- `pacotes/dominio/fonte/cartas.ts` (blob `6144975f691c83a35d7d06abde658c936c95d386`)
- `pacotes/dominio/fonte/cartas.test.ts` (blob `93a98ac5d31c708414aaefbffeda7699f25a3e45`)
- `pacotes/conteudo/fonte/cartas.ts` (blob `7d8992964df51129885536d06542ab4c95e97e37`)
- `pacotes/dominio/fonte/ocioso.ts` (blob `43cff57e2a58478f98555efb45d85ac6debb03db`)
- `package.json` e `documentacao/implementacao/ESTADO-ATUAL.md`

### Escopo
Amplia testes de domínio negativos para abertura de pacote, semente, horário, catálogo, fragmentos e equipar carta. Mantém motor e valores de balanceamento inalterados. A função de abertura já valida seed uint32, horário parseável, disponibilidade do pacote e catálogo mínimo; os testes agora protegem esses limites contra regressões e verificam que falhas não alteram a partida de entrada (imutabilidade).

### Rationale
O loop de cartas usa sorteio determinístico, descoberta persistente e duplicatas convertidas em fragmentos. Falhas de entrada precisam ser previsíveis e não podem consumir recursos. Cobrir limites e caminhos inválidos protege a economia de pacotes sem adicionar RNG, tracking ou dependências.

### Pesquisa de design consultada
- Card Corner (09/03/2026), deckbuilding incremental com estratégia ajustável e progresso passivo: https://www.gamespress.com/Card-Corner---Out-Today-on-PC
- DPS IDLE 2 (12/03/2026), cartas e arquétipos de deck: https://store.steampowered.com/app/2402710/DPS_IDLE_2/
- Idle Forge Cycle Cards (09/12/2026), escolhas opcionais com bônus e drawbacks, preservando moedas/recursos centrais: https://playidleforge.itch.io/playidleforge/devlog/1846411/new-cycle-cards-an-optional-way-to-shape-each-ascension-cycle
- Guia de incremental deckbuilders (consultado em 21/12/2026): https://incrementalgames.org/guides/incremental-deckbuilders

### Plugins e ferramentas
GitHub Connector usado para consultar branch, arquivos e PRs e gravar teste/documentação em branch isolada. Pesquisa pública feita com web search. Context7, Firecrawl, Figma, analytics e geradores de assets não usados: não necessários para uma mudança de testes de domínio sem APIs, UI ou conteúdo visual novo.

### Validação
Testes adicionados, mas não executados neste runtime. Build, lint, TypeScript, Vitest, playtest e CI ainda precisam de runner. Não alegar aprovação até obter resultados reais.

### Branch e commit
Branch: `features/cartas-integridade-pacotes`
Commit inicial da alteração de testes: `fc49d63f7321cd0b7ec73dae742a9fec14b306a0`
