# Evolução de Gameplay — Pistas e escolhas de expedição

## 22/12/2026 — Auditoria e proposta de pista contextual

Base consultada via GitHub Connector: `features/automacaoIA` commit `018e1733332126cbe702d2d580ca733479902247`. Arquivos confirmados: `pacotes/conteudo/fonte/masmorra.ts` blob `6f644978795ff61f1bb817b49df8fdd77bd012d9`, `pacotes/dominio/fonte/masmorra.ts` blob `e035bb0192cabdaff16926e420b803902a17c9dc`, `pacotes/dominio/fonte/masmorra.test.ts` blob `485fb159cfaa7f9e916c1ffdfbd146c30b06dce0`, `pacotes/dominio/fonte/cartas.ts` blob `a25bfa9529dab2427e1fa91e5a1a98c1a937c8e4`, `pacotes/dominio/fonte/ocioso.ts` blob `43cff57e2a58478f98555efb45d85ac6debb03db`, README, package.json, pnpm workspace e créditos de assets.

Auditoria: Dún Liath possui rota inicial bifurcada, salas de evento/tesouro/combate/elite/recuperação e chefe; o domínio já guarda caminho escolhido, salas visitadas/resolvidas, bolsa provisória e extração segura. Cartas modificam velocidade/XP de profissão; o motor idle resolve progresso por timestamps. Portanto, acrescentar pistas ambientais nas saídas do mapa é compatível com a decisão exploratória sem duplicar sistema de cartas, inventário ou timers. O contrato `pistasDasSaidas` já existe no tipo de sala do domínio.

## Pesquisa de design (22/12/2026)
- Machinations, *Idle Games and How to Design Them*, consultado hoje: recompensa offline deve coexistir com decisões ativas e escolha significativa. https://machinations.io/articles/idle-games-and-how-to-design-them
- GameDesign.gg, *Idle and Incremental Game Design: The Design of Waiting*, consultado hoje: retorno e progresso offline precisam ser legíveis e conectados a próxima decisão. https://gamedesign.gg/articles/idle-and-incremental-game-design/
- Game Developer, *Replayable Games — Periodic Dilemma Generators*, consultado hoje: custos e benefícios explícitos tornam decisões econômicas/exploratórias relevantes. https://www.gamedeveloper.com/design/replayable-games---game-mechanics-as-periodic-dilemma-generators-pdg-
- Kenney Retro Medieval Kit: página original informa CC0 1.0 e uso comercial. Pesquisado, não baixado/integrado: modelo 3D/PSX não agrega a pista textual e não corresponde ao pipeline SVG/React atual. https://kenney-assets.itch.io/retro-medieval-kit

## Ferramentas e validação
GitHub Connector confirmou central, commit, arquivos e criação da branch isolada. Pesquisa web executada. Context7/Firecrawl e plugins de arte/analytics dispensados: proposta de pista textual no grafo, sem API, métrica ou recurso visual externo. Branch de trabalho: `features/expedicao-pistas-estrategicas`.

Limitação importante: a API de conteúdo retornou 404 ao ler arquivos na branch recém-criada e não foi possível completar uma gravação coerente de feature/testes/docs nessa branch nesta execução. Nenhum teste, build, lint, TypeScript, playtest ou CI foi executado. Não há commit funcional nem PR criado; não declarar entrega jogável. Tempo ativo de 40 minutos não mensurável, não alegado.

## Próxima oportunidade segura
Implementar pistas recíprocas por ID de saída no mapa declarativo, teste de conteúdo garantindo pistas somente para saídas existentes e texto neutro sem revelar loot; integrar UI de escolha da rota após auditar renderizador. Requer acesso de escrita/leitura funcional à branch e runner para validação.
