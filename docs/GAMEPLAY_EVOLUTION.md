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
# Evolução de Gameplay — Paralaxe

## 21/12/2026 — Terceira opção de build para cada profissão

### Base auditada
- Branch central: `features/automacaoIA`; a branch de trabalho foi criada diretamente dessa referência.
- Arquivos consultados: `pacotes/dominio/fonte/cartas.ts`, `cartas.test.ts`, `ocioso.ts`, `fabricacao.ts`, `jornada.ts`, `personagem.ts`, `pacotes/conteudo/fonte/cartas.ts`, `pacotes/conteudo/fonte/cartas.test.ts`, `pacotes/conteudo/package.json`, `pacotes/dominio/package.json`, `pacotes/dominio/fonte/indice.ts`, `documentacao/GDD.md`, `documentacao/implementacao/GAMIFICACAO-0.2.md`, `M6-VALIDACAO.md`, `ESTADO-ATUAL.md` e `pnpm-workspace.yaml`.
- O estado persistente já guarda IDs obtidos, uma carta equipada por profissão, fragmentos e pacotes. A aplicação dos efeitos é determinística e compartilhada entre coleta e fabricação; não exige migração do save.
- O catálogo anterior tinha duas escolhas por profissão: +12% XP ou -8% duração.

### Mudança implementada
Adicionada uma carta híbrida incomum `Ritmo e Maestria` para cada uma das sete profissões: +5% XP e -3% duração do ciclo. O catálogo passa de 14 para 21 cartas.
- IDs seguem o padrão estável `carta.<profissao>.ritmo-e-maestria`.
- Efeito usa campos existentes; nenhuma alteração no esquema de partida, motor de cartas, coleta, fabricação, combate ou masmorra.
- Teste de catálogo ampliado para verificar total/IDs únicos, três cartas por profissão, valores da carta híbrida e limites de efeito.

### Rationale de design
A terceira opção permite uma build de compromisso entre a especialização em XP e a especialização em velocidade. Como o jogador equipa uma carta por profissão, essa escolha troca eficiência extrema por valor misto, em vez de acumular bônus universais. A carta funciona tanto em atividades ociosas quanto em receitas de fabricação através dos aplicadores existentes.

### Pesquisa externa consultada
- **Between Adventures IDLE**, Early Access publicado em 08/09/2026: atividades paralelas, equipamento, árvore de habilidades e progresso offline. https://steamdb.info/patchnotes/25196744/
- **Expedition Idle**, página Steam consultada em 21/12/2026: builds com atributos/cartas, equipamento criado a partir de materiais e automação assíncrona. A página apresenta datas de lançamento divergentes conforme atualização; não usei a data como fato de design. https://store.steampowered.com/app/4470890/Expedition_Idle/
- **Cardbound Expedition**, Google Play consultado em 21/12/2026: fusão de cartas e escolhas que alteram o resultado do encontro; referência para variedade de decisão, não copiamos suas regras de batalha. https://play.google.com/store/apps/details?id=com.binarytechkr.cardgame

### Plugins e ferramentas
- GitHub Connector: usado para consultar branch, arquivos, histórico/PRs e gravar commits na branch de trabalho.
- Web search: usado para pesquisa pública acima.
- Context7, Firecrawl, Superpowers, Figma, MagicPath, Magnific/fal/Canva, OpenAI Developers, PostHog/Mixpanel e Notion: não usados; não eram necessários para a mudança determinística de catálogo/domínio e não confirmei conexão/uso nesta execução.

### Validação e limites
- Alterações remotas e SHAs de commit confirmados pelo GitHub Connector.
- Testes de Vitest, lint, TypeScript, build, integração UI, balanceamento empírico e playtest local: não executados neste runtime. Os testes adicionados precisam rodar na CI/ambiente do projeto antes de integrar.
- Não há telemetria conectada; não inferimos retenção, uso de cartas ou impacto econômico real.
- A duração de trabalho ativo de 40 minutos não foi medida por mecanismo confiável; não alego cumprimento.

### Riscos e continuidade
- A distribuição de pacotes e duplicatas pode tornar a terceira opção mais fácil/difícil de descobrir; validar com playtest.
- Confirmar que a UI de coleção apresenta descrição e efeito composto sem truncamento.
- A mudança preserva saves por usar apenas novas definições de conteúdo e os campos de efeito já existentes.
