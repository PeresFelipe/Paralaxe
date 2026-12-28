# Evolução de Gameplay — Incursão Automática

## Execução: validação cumulativa de recompensas

- **Base auditada:** `features/automacaoIA`, commit recente `018e1733332126cbe702d2d580ca733479902247` (GitHub Connector; branch central consultada).
- **Branch de trabalho:** `features/incursao-automatica-capacidade-atomica`.
- **Sistema:** `pacotes/dominio/fonte/masmorra/incursaoAutomatica.ts` e teste de domínio homônimo.
- **Problema:** finalizar a incursão validava cada recompensa contra o inventário original. Se o save/plano contivesse duas pilhas de definições diferentes e só restasse um espaço, ambas poderiam passar isoladamente; a aplicação posterior poderia exceder o limite.
- **Decisão:** validar contra uma partida projetada cumulativamente. Cada recompensa aprovada é adicionada à projeção antes da próxima checagem. O estado persistido só é construído depois que todo o lote passa.
- **Compatibilidade:** não muda esquema de save, presets, chance, duração ou catálogo. Plano inválido/overflow continua ativo e resgatável após liberar espaço; sem concessão parcial.
- **Teste adicionado:** partida com 23/24 slots e duas recompensas novas; confirma erro, inventário sem alteração e plano ainda ativo. Semente 0 com chance 94% produz sucesso determinístico (valor calculado pelo algoritmo: 0,00776513).
- **Pesquisa pública (21/12/2026):** Triara inventory design, 21/05/2026, https://erandel.com/en/blog/triara-inventory-design — capacidade deve gerar decisões pequenas sem transformar o inventário em manutenção constante. Between Adventures IDLE patch notes, https://steamdb.info/patchnotes/25289953/ — loot pendente preservado e auto-loot pausado em mochila cheia. DEV Community, 19/12/2026, https://dev.to/rileyfastdigital/building-a-bug-free-inventory-weighted-loot-table-atomic-crafting-system-in-godot-4-pure-3d07 — operações de inventário/crafting atômicas diante de overflow.
- **Ferramentas:** GitHub Connector usado para branch, commits e leitura/gravação de arquivos. Pesquisa web usada. Context7/Firecrawl dispensados: alteração TypeScript local de domínio, sem API externa.
- **Validação:** arquivos gravados via API de conteúdo GitHub; teste escrito, não executado localmente neste runtime. Vitest, typecheck, lint, build e CI pendentes; sem alegação de aprovação.
- **Risco restante:** outros fluxos de loot com listas de múltiplas definições devem usar a mesma projeção cumulativa. Não fazer merge; integração pertence à automação arquitetural.
- **Tempo ativo de 40 min:** não mensurável por ferramenta disponível; não alegado.
## Evolução de gameplay — 21/12/2026

### Extração transacional da masmorra

Base auditada: `features/automacaoIA` @ `81c50f73215df0f0a09fc45002d9c2edfa66277b`. Leitura remota via GitHub Connector de `pacotes/dominio/fonte/masmorra/masmorra.ts`, `masmorra.test.ts`, `armazenamento.ts`, `documentacao/GDD.md`, `documentacao/implementacao/ESTADO-ATUAL.md` e `package.json`.

O fluxo de extração já valida capacidade antes de produzir a nova partida imutável. Acrescentamos regressão para bolsa com novo item e inventário cheio: a chamada deve falhar com mensagem de capacidade, manter bolsa/expedição ativa e deixar o inventário original intacto. O teste também libera um espaço e verifica que o jogador consegue repetir a extração e encerrar a viagem, recolhendo o saque. Não muda produção, economia, loot, save nem regras de recompensa.

Rationale: expedição idle com loot provisório deve manter risco legível, mas a falta de espaço não deve causar transferência parcial ou perda silenciosa; falha completa e retry mantêm a decisão do jogador. Pesquisa consultada: Machinations, *Idle Games and How to Design Them* (2021), https://machinations.io/articles/idle-games-and-how-to-design-them; D&D Beyond, *Everything’s a Dungeon* (aprox. 2024), https://www.dndbeyond.com/posts/1645-everythings-a-dungeon-a-different-approach-to?page=3; Idle Adventure Expeditions devlog 1.1.0, 27/10/2026, https://jmt3.itch.io/idle-adventure-expeditions/devlog/1733064/version-110-a-new-start-animated-heroes-and-smarter-expeditions.

GitHub Connector e web search usados. Context7, Firecrawl, Figma, analytics e assets não usados por não serem necessários a esta mudança de contrato de domínio. Teste adicionado, não executado neste runtime; análise, tipos, Vitest, build, playtest e CI ainda precisam confirmação. Tempo ativo de 40 minutos não mensurável e não alegado. Risco pendente: executar fixture e suíte completa no runner real.
# Evolução de Gameplay — Paralaxe

## 2026-12-21 — Contrato de extração segura versus conclusão

- Base auditada: `features/automacaoIA` @ `81c50f73215df0f0a09fc45002d9c2edfa66277b`.
- Branch de trabalho: `features/masmorra-recompensas-extracao`.
- Sistemas consultados: `pacotes/dominio/fonte/masmorra/masmorra.ts`, `masmorra.test.ts`, `cartas.ts`, `documentacao/implementacao/ESTADO-ATUAL.md`, `README.md`, `package.json`.
- Achado: extração segura em ponto de recuperação permite resgatar a bolsa sem necessariamente concluir a dificuldade; bônus de primeira conclusão e recompensa do contrato dependem de `execucao.concluido`. Isso sustenta o loop risco/recompensa.
- Alteração: teste de regressão para extração segura não-final, preservando saque sem conceder ouro/XP/habilidade de primeira conclusão nem marcar contrato como concluído.
- Compatibilidade: somente teste e documentação; nenhuma mudança de regras, catálogo, save ou balanceamento.
- Pesquisa consultada em 21/12/2026:
  - Card Corner, comunicado de 16/02/2026: progresso passivo com ajustes ativos de build e recompensas de longo prazo — https://www.gamespress.com/it/Its-Not-A-Gamble-If-You-Win---Welcome-To-Card-Corner
  - SquigglyFrog Studios, 18/10/2026: bônus delimitados por estágio de dungeon — https://squigglyfrog.com/blog/dungeons-cards-and-the-ever-dreaded-monetization-question
  - AESCENDRA: Card Chronicle, devlog consultado em 21/12/2026: coleção, idle, batalhas e campanha — https://kage-studio.itch.io/aescendra-card-chronicle/devlog/1817245/aescendra-card-chronicle
- Plugins: GitHub Connector para auditoria/escrita e pesquisa web. Context7, Firecrawl, analytics, Figma e geradores de assets dispensados: mudança de teste de domínio sem dependência técnica, protótipo ou asset.
- Validação: alteração remota e diff serão confirmados. Vitest, TypeScript, lint e build locais não executados; não registrar como aprovados.
- Risco: CI deve executar a suíte antes de integrar.
# Evolução de Gameplay — Paralaxe

## 2026-12-21 — Regressão de cartas, fabricação e marcos de profissão

### Base auditada
Branch central `features/automacaoIA`; código de cartas consultado em `pacotes/dominio/fonte/cartas/cartas.ts` (blob `6144975f691c83a35d7d06abde658c936c95d386`), testes em `pacotes/dominio/fonte/cartas/cartas.test.ts` (blob `93a98ac5d31c708414aaefbffeda7699f25a3e45`), fabricação em `pacotes/dominio/fonte/oficios/fabricacao.ts`, catálogo em `pacotes/conteudo/fonte/cartas/cartas.ts`, GDD e `package.json`. A branch central possui um commit recente de correção do seletor de rotas do playthrough de masmorra: `018e1733332126cbe702d2d580ca733479902247` (20/12/2026).

### Escopo
Ampliação da suíte `cartas.test.ts` com cenários para:
- determinismo do pacote mesmo com catálogo em ordem diferente;
- imutabilidade da partida original e do catálogo durante abertura;
- efeito de XP da carta sobre receitas de fabricação sem mutar a definição;
- remoção de carta equipada sem perda de descobertas, pacotes ou fragmentos;
- concessão de todos os marcos de profissão atravessados em salto de nível e idempotência dos marcos já concedidos.

Nenhum motor de produção, balanceamento, save, catálogo ou economia foi alterado. A mudança aumenta cobertura dos contratos existentes, não adiciona mecânica visível ao jogador.

### Rationale
O GDD estabelece que progressão automática entrega o resultado escolhido pelo jogador, preparação deve influenciar resultado e módulos de domínio preservam regras/persistência explícitas. Cartas aplicam modificadores tanto a atividades ociosas quanto receitas. Os testes protegem determinismo, integridade de estado e recompensas por marcos contra regressões.

### Pesquisa pública
- Autocard — packs temáticos, builds e sinergias, página Steam consultada em 21/12/2026: https://store.steampowered.com/app/4187110/Autocard__Your_RPG_Adventure/ (pesquisa, sem código/arte incorporados).
- Infinite Cards — sinergias e progressão de recompensas: https://store.steampowered.com/app/3833300/Infinite_Cards/ (pesquisa, sem incorporação).
- Incremental Card Games and Idle Deckbuilders (guia consultado em 21/12/2026): https://incrementalgames.org/guides/incremental-deckbuilders (pesquisa, sem incorporação).

### Ferramentas e validação
GitHub Connector foi usado para ler arquivos, branch e PRs, criar branch e gravar arquivo. Pesquisa pública via web. Context7, Firecrawl, Figma, analytics e Notion não foram usados: não eram necessários para esta regressão de domínio e nenhum acesso foi confirmado nesta execução.

Testes foram adicionados, mas Vitest, lint, TypeScript, build e playtest local não foram executados neste runtime. Checks/CI devem ser consultados após PR. Não há medição confiável de 40 minutos de atividade técnica ativa; duração não alegada.

### Branch e status
Branch de trabalho: `features/cartas-regressao-progressao`
Base: `features/automacaoIA`
PR direcionado exclusivamente à branch central. Não fazer merge nesta execução; integração pertence à automação de arquitetura.
# Evolução de Gameplay

## 21/12/2026 — Integridade e limites do sistema de pacotes

### Base auditada
Branch central `features/automacaoIA`. Arquivos consultados via GitHub Connector:
- `pacotes/dominio/fonte/cartas/cartas.ts` (blob `6144975f691c83a35d7d06abde658c936c95d386`)
- `pacotes/dominio/fonte/cartas/cartas.test.ts` (blob `93a98ac5d31c708414aaefbffeda7699f25a3e45`)
- `pacotes/conteudo/fonte/cartas/cartas.ts` (blob `7d8992964df51129885536d06542ab4c95e97e37`)
- `pacotes/dominio/fonte/oficios/ocioso.ts` (blob `43cff57e2a58478f98555efb45d85ac6debb03db`)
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
- Arquivos consultados: `pacotes/dominio/fonte/cartas/cartas.ts`, `cartas.test.ts`, `ocioso.ts`, `fabricacao.ts`, `jornada.ts`, `personagem.ts`, `pacotes/conteudo/fonte/cartas/cartas.ts`, `pacotes/conteudo/fonte/cartas/cartas.test.ts`, `pacotes/conteudo/package.json`, `pacotes/dominio/package.json`, `pacotes/dominio/fonte/indice.ts`, `documentacao/GDD.md`, `documentacao/historico/jogo/GAMIFICACAO-0.2.md`, `M6-VALIDACAO.md`, `ESTADO-ATUAL.md` e `pnpm-workspace.yaml`.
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

## Evolução — extração de equipamento com mochila cheia

#### Execução: 2026-12-21

#### Auditoria e base
- Repositório: `PeresFelipe/Paralaxe`.
- Branch central consultada: `features/automacaoIA`.
- HEAD-base: `81c50f73215df0f0a09fc45002d9c2edfa66277b` (confirmado no metadado do PR #26 e usada como SHA de criação da branch).
- Commit recente listado pelo conector GitHub: `018e1733332126cbe702d2d580ca733479902247` — teste de seletor de rotas do playthrough.
- Código lido: `pacotes/dominio/fonte/masmorra/masmorra.ts`, `masmorra.test.ts`, `armazenamento.ts`, `personagem.ts`; scripts em `package.json`.
- `armazenamento.ts` define 24 slots de mochila, equipamentos como instâncias e validação integral antes de transferência. `extrairExpedicaoDaMasmorra` materializa equipamento somente após validar capacidade, em cópia do estado; teste específico para retry no limite não estava no arquivo de testes consultado.

#### Mudança
- Novo caso de regressão em `pacotes/dominio/fonte/masmorra/masmorra.test.ts`: mochila cheia, saque de equipamento pendente e falha por capacidade.
- Verifica estado original, bolsa/equipamento pendentes e sequência de IDs sem alteração após falha.
- Libera um espaço e repete a extração; verifica expedição encerrada, equipamento transferido e sequência avançada uma única vez.
- Não muda código de produção, regras de loot, raridade, balanceamento, persistência ou formato de save.

#### Rationale de design
Falha de capacidade deve ser uma decisão recuperável de gerenciamento, não uma perda silenciosa ou entrega parcial. A operação all-or-nothing e retry mantêm agência do jogador, clareza do risco e integridade de inventário. O teste foca no caso de equipamento (instâncias individuais ocupam slots), complementar aos casos de pilhas.

#### Pesquisa pública consultada em 2026-12-21
- Dungeoneers Idle Steam, atualização 1.5.0 de 17/12/2026: escolhas de rota risco/prêmio para expedições automáticas e decisões pontuais do jogador. https://store.steampowered.com/app/5135740/Dungeoneers_Idle/
- Adventurers, Idle Dungeon update 1.2.0, 22/10/2026: overflow de materiais em armazenamento pendente quando mochila cheia. https://steamdb.info/patchnotes/26124605/
- Extraction RPG (itch.io, página consultada em 21/12/2026): extração assegura loot carregado e decisões de avançar ou sair em dungeons de nós. https://wewineitor.itch.io/extraction-rpg
Esses exemplos sustentam clareza de estado, saída recuperável e risco explícito; não foram copiados sistemas, assets ou código.

#### Ferramentas
- GitHub Connector: branch, commits recentes, PRs abertos, arquivos e gravação em branch usados explicitamente.
- Web search: fontes acima consultadas.
- Context7/Firecrawl/Figma/analytics: dispensados; esta alteração é um teste de domínio, sem necessidade de API, protótipo ou telemetria.

#### Validação / evidências
- Branch criada pelo conector a partir do SHA acima: `features/masmorra-capacidade-equipamento`.
- Commit de teste confirmado pelo GitHub Contents API: `2b46210204ae5ec8dfcc2ff7cf5473700af2c8ea`.
- Teste escrito, mas ainda não executado: runtime desta execução não disponibiliza checkout local do repositório nem execução de pnpm/Vitest via conector.
- Pendente: Vitest do pacote domínio, `pnpm verificar`, build, lint/typecheck, CI e playtest.
- Duração ativa de 40 minutos não pode ser medida por ferramenta confiável; não alegada.
- Não houve merge nem alteração da branch central. PR deve ter base exclusiva em `features/automacaoIA`.

## Evolução — resgate transacional da Incursão Automática

#### 21/12/2026 — Resgate transacional da Incursão Automática

#### Auditoria remota da base
- Branch central consultada: `features/automacaoIA`; HEAD confirmado pelo fetch do commit `81c50f73215df0f0a09fc45002d9c2edfa66277b` (`docs: iniciar registro evolutivo UI UX`, 21/12/2026 01:12 UTC). Commits recentes consultados incluem `018e173` (correção do seletor de rota no playthrough) e `e38ac13` (integração de navegação responsiva/Android, 20/12).
- Código: `pacotes/dominio/fonte/masmorra/incursaoAutomatica.ts`, `incursaoAutomatica.test.ts`, `armazenamento.ts`, `personagem.ts`, `continuidade.test.ts`, `package.json`.
- SHAs na base: incursão `481a70a0fcb3fd967fc02884e38b4fea11ab6cd2`; teste `81c0e2969cd9bb83abf78dd8cbe094ddca50386e`; armazenamento `e0449fe9aa8183b85c1e8ce951f5f05816293468`; package `4569d71813f56bc14cbb87cc1747980a0576da30`.
- `documentacao/historico/jogo/GAMEPLAY_EVOLUTION.md` não existia na base consultada (fetch remoto retornou 404), por isso este arquivo é criado.

#### Mudança
Teste integrado de domínio para `finalizarIncursaoAutomatica`: mochila com 24 espaços ocupados, seed determinística 0 e incursão cautelosa pronta. A tentativa sem espaço deve falhar sem alterar o inventário nem consumir o plano; depois de liberar um espaço, o resgate deve entregar a viga e consumir o plano; um segundo resgate deve falhar por não haver incursão ativa.

#### Rationale
Overflow de mochila deve ser recuperável, sem perda parcial de progresso. O jogador pode escolher o que retirar e voltar ao resgate. A operação completa concede recompensa e consome o plano uma única vez. Não muda chances, presets, duração, economia, catálogo ou save schema.

#### Pesquisa pública (web, 21/12/2026)
- Machinations, *How to design idle games*, atualizado em 03/07/2024: loops de economia/recompensa e escolhas significativas. https://machinations.io/articles/idle-games-and-how-to-design-them
- Heroic Labs, *What Is Meta Game Design? A Practical Guide to Retention, Loops, and Economy* (resultado recente consultado): inventário, progressão e recompensas são camada meta; concessões devem ser transacionais. https://heroiclabs.com/blog/metagame-design-guide/
- Codex Game Dev Library, guia idle/incremental revisado em 29/08/2026: idempotência de claims, overflow e save/migration são contratos de risco. https://github.com/cloverwoodstudio/codex-game-dev-library/blob/main/guides/genres/idle-incremental.md

#### Ferramentas
- GitHub Connector: branches, commits, PRs, fetch remoto, branch isolada e commits de arquivos.
- Web search: referências públicas listadas.
- Context7, Firecrawl, Figma, analytics e asset tools dispensados: não necessários para esta regressão de domínio.

#### Evidências e validação
- Branch criada diretamente do HEAD central `81c50f73215df0f0a09fc45002d9c2edfa66277b`.
- Commit de teste: `e45f1d05f86b9a05104188d66b1a7393ff2cc131`.
- Teste e documentação foram escritos via GitHub Connector e serão conferidos no compare e fetch remoto. Testes Vitest, `pnpm verificar`, typecheck, lint, build e playtest não foram executados nesta sessão remota; CI pendente. Não alegar aprovação.
- 40 minutos de trabalho técnico ativo não são mensuráveis por ferramenta confiável; não alego cumprimento.

#### Riscos e escopo futuro
- Confirmar fixture no runner: depende da estrutura inicial de personagem e IDs do catálogo.
- O preset atual produz uma única definição de recompensa; lote multi-definição é evolução futura, não bug atual demonstrado.
- Não fazer merge; integração é responsabilidade da automação arquitetural.

### Evolução — validação defensiva do plano de incursão

### Incursão Automática: validação defensiva do plano antes do sorteio

- Branch central auditada: `features/automacaoIA`; commit recente confirmado: `018e1733332126cbe702d2d580ca733479902247` (correção do seletor de rotas do playthrough, 20/12/2026).
- Arquivos lidos remotamente: `pacotes/dominio/fonte/masmorra/incursaoAutomatica.ts` (blob `481a70a0fcb3fd967fc02884e38b4fea11ab6cd2`), `incursaoAutomatica.test.ts` (blob `81c0e2969cd9bb83abf78dd8cbe094ddca50386e`) e `package.json` (blob `4569d71813f56bc14cbb87cc1747980a0576da30`).
- Achado: consulta de resultado recebia plano serializável e sorteava sem validar chance, semente ou conteúdo de recompensa. Plano inválido poderia produzir resultado inconsistente ou item com quantidade zero/negativa.
- Mudança: valida preset, semente uint32 segura, chance finita [0,1], ID de definição não vazio e quantidade inteira positiva antes do sorteio. Não altera os valores gerados pelo planejador nem o esquema persistido.
- Testes escritos para chance >1, semente negativa, ID vazio e quantidade zero.
- Pesquisa: PlayFab, *Consumption best practices*, https://learn.microsoft.com/uk-ua/gaming/playfab/pricing/consumption-best-practices; Lunar Pug Studio, *Prevent duplicate rewards from dialogue commands*, publicado 06/12/2026, https://lunarpug.studio/gamedev/game-programming/dialogue-commands-idempotent-rewards/; Codex Game Dev Library idle/incremental playbook, revisão 29/08/2026, https://github.com/cloverwoodstudio/codex-game-dev-library/blob/main/guides/genres/idle-incremental.md.
- GitHub Connector usado para leitura/escrita; web usada para pesquisa. Context7 e Firecrawl dispensados, sem API ou framework novo.
- Vitest, tipos, lint, build e playtest não executados; sem runner local. Duração ativa de 40 minutos não mensurável, não alegada.

## Evolução — integridade temporal da Incursão Automática

#### Execução 21/12/2026 — Integridade temporal da Incursão Automática

#### Auditoria e base
- Repositório: `PeresFelipe/Paralaxe`.
- Branch central lida: `features/automacaoIA`.
- Arquivo de domínio consultado: `pacotes/dominio/fonte/masmorra/incursaoAutomatica.ts`, blob `481a70a0fcb3fd967fc02884e38b4fea11ab6cd2`.
- Teste consultado: `pacotes/dominio/fonte/masmorra/incursaoAutomatica.test.ts`, blob `81c0e2969cd9bb83abf78dd8cbe094ddca50386e`.
- `package.json` confirma `pnpm verificar` como agregador de análise, tipos, testes e créditos.
- Documentação de estado consultada: `documentacao/implementacao/ESTADO-ATUAL.md`, que descreve esquema de partida 19 e regressão de save como preocupação de compatibilidade.
- PRs abertos relacionados foram listados via GitHub Connector. PR #30 já aborda validação geral de plano serializado; esta mudança é complementar e isolada: ordem cronológica entre início, término e instante de consulta. Nenhum PR existente foi editado.
- A branch foi criada a partir de `features/automacaoIA`; nenhuma gravação foi feita na branch central.

#### Problema
A consulta do resultado comparava somente `agora` com `terminaEm`. Um plano corrompido cujo término fosse anterior ao início podia ser considerado concluído, apesar de violar a linha temporal. Também não havia uma guarda explícita contra consulta antes de `iniciadaEm` quando o término persistido estava adulterado.

#### Implementação
- `consultarResultadoDaIncursaoAutomatica` parseia início, término e instante atual uma única vez.
- Rejeita plano com término anterior ao início usando erro de linha temporal inválida.
- Retorna estado ainda em andamento se a consulta ocorrer antes do início ou antes do término.
- Sorteio determinístico e conteúdo de recompensas permanecem inalterados.

#### Testes adicionados
- Consulta antes do início de um plano futuro: não concluída, sem sucesso e sem recompensa.
- Plano com término anterior ao início: rejeitado.
- Consulta exatamente no início: ainda não concluída.
- Consulta exatamente no término planejado: concluída.

Os testes foram escritos e relidos via GitHub Connector; não foram executados por Vitest neste runtime.

#### Design e compatibilidade
O tempo é parte do estado autoritativo de uma atividade idle. Validar a ordem dos instantes evita que dados inconsistentes acelerem ou antecipem uma recompensa. A mudança é defensiva: não altera preset, duração, chance, recompensa, catálogo, economia, progressão ou esquema de save. Não adiciona relógio global nem telemetria.

#### Pesquisa pública
- Machinations, *How to design idle games*, atualizado em 03/07/2024: progressão offline e recompensa temporal devem continuar coerentes com o loop ativo: https://machinations.io/articles/idle-games-and-how-to-design-them
- PlayFab / Microsoft Learn, *Consumption best practices*, consultado em 21/12/2026: economia/inventário exigem transações confiáveis quando recursos de valor são concedidos: https://learn.microsoft.com/uk-ua/gaming/playfab/pricing/consumption-best-practices
- Codex Game Dev Library, *Idle and incremental game playbook*, revisão 29/08/2026: tempo autoritativo, recompensas idempotentes, save versioning e limites offline são contratos de alto risco: https://github.com/cloverwoodstudio/codex-game-dev-library/blob/main/guides/genres/idle-incremental.md

#### Ferramentas
- GitHub Connector: branch, PRs, commits, arquivos e gravação usados explicitamente.
- Web search: fontes públicas acima consultadas nesta execução.
- Context7/Firecrawl: dispensados; não há mudança dependente de framework ou API.
- Analytics, Figma e ferramentas de assets: dispensados; não há tracking ou recurso visual novo.

#### Evidências e validação
- Commit de domínio: `db03485fc143c1e03298ce2db05c94a178eeab35`.
- Commit de teste: `c79ef046aabd6f2480da82adc803b99888f58402`.
- Compare e leitura final dos blobs serão registrados no relatório da execução.
- Vitest, `pnpm verificar`, typecheck, lint, build e playtest não executados neste runtime remoto.
- CI/checks devem ser consultados após abertura do PR; não se considera validação pendente como aprovada.
- Duração ativa de 40 minutos não pode ser medida de forma confiável neste runtime e não é alegada.

#### Riscos e continuidade
A validação geral de plano persistido e campos numéricos continua coberta pelo PR #30 em separado; esta branch não altera esse PR. Após integração, executar suíte de domínio e testar migração/carregamento de save com incursão ativa. Não fazer merge nesta execução; a integração cabe à automação arquitetural.

## Evolução — continuidade dos três espaços de trabalho durante risco

#### Execução: continuidade de múltiplos trabalhos durante risco

#### Base auditada
- Repositório: `PeresFelipe/Paralaxe`
- Branch central: `features/automacaoIA`
- SHA-base: `81c50f73215df0f0a09fc45002d9c2edfa66277b` (confirmado pelo PR #33 como base da central)
- Arquivos lidos pelo GitHub Connector: `incursaoAutomatica.ts`, `incursaoAutomatica.test.ts`, `continuidade.ts`, `continuidade.test.ts`, `masmorra.ts`, `armazenamento.ts`, `package.json` e `documentacao/implementacao/ESTADO-ATUAL.md`.
- A central não contém `documentacao/historico/jogo/GAMEPLAY_EVOLUTION.md` nesta base (consulta de conteúdo retornou 404); este documento é criado na branch de trabalho.
- Últimos commits observados na pesquisa do repositório incluem correção do seletor de rotas do playthrough e ajustes de navegação mobile. A listagem de commits é do repositório e não prova por si só que todos pertencem à central.

#### Problema / hipótese testada
O módulo `continuidade.ts` atualiza o marco `processadoPorUltimoEm` de atividade principal, secundária e terciária ao pausar/retomar risco, preservando suas definições e `segundosRestantes`. A suíte anterior cobria principalmente a atividade principal. A regressão nova torna explícita a garantia para os três slots, evitando que alterações futuras descartem progresso parcial ou deixem um slot com relógio divergente.

#### Alteração
- Adicionados testes de domínio para congelar e retomar os três slots de coleta.
- Confirma preservação de IDs selecionados, relógio alinhado e progresso fracionário parcial.
- Confirma que a pausa não muta o objeto de partida original (imutabilidade do estado).
- Nenhum código de produção, balanceamento, economia, persistência ou esquema de save foi alterado.

#### Rationale de design
Idle/RPG com múltiplas linhas de produção precisa manter um contrato consistente de tempo: atividades pausadas em combate/masmorra não devem acumular offline/risco, mas também não devem perder a fração de ciclo que o jogador já investiu. O teste foca nesse contrato e protege a progressão multi-slot sem acelerar recompensas.

#### Pesquisa pública — 21/12/2026
- PWR Build, “How to Make an Idle Game”, publicado 14/12/2026: aconselha modelar progresso offline e playtestar curvas/cadência, em vez de confiar apenas em timers de tela. https://pwr.build/guides/how-to-make-an-idle-game
- Codex Game Dev Library, Idle/Incremental Playbook, revisão 29/08/2026: trata tempo autoritativo, bounded offline, persistência e simulação de balanceamento como contratos de alto risco. https://github.com/cloverwoodstudio/codex-game-dev-library/blob/main/guides/genres/idle-incremental.md
- GameDesign.gg, “Idle and Incremental Game Design”: enfatiza progresso offline legível e retorno conectado a uma próxima decisão significativa. https://gamedesign.gg/articles/idle-and-incremental-game-design/
- PlayKovo, “Idle Game Math”, consultado nesta execução: cap offline, clock policy e simulação da cadência de compras. https://developer.playkovo.com/developers/blog/idle-game-math-cost-curves-offline-progress-prestige
- Fontes consultadas para rationale; nenhum código, asset ou balanceamento externo foi copiado.

#### Integrações e ferramentas
- GitHub Connector: usado para pesquisar branch, commits, PRs, ler código/documentação, criar branch e atualizar teste.
- Pesquisa web: usada para referências atuais.
- Context7/Firecrawl/Figma/analytics/assets: dispensados; a mudança é regressão de domínio e não depende de API, protótipo, tracking ou conteúdo visual.

#### Validação
- Alteração de teste gravada remotamente; commit retornado: `caef50f353336e4ef9cb4751c5760bd9fee15133`.
- Teste foi escrito, não executado neste runtime. Vitest, `pnpm verificar`, TypeScript, lint, build e playtest não executados.
- CI deve ser consultada no PR; nenhum check verde é alegado.
- Duração técnica ativa de 40 minutos não é mensurável por ferramenta disponível; não alegada.

#### Próximo risco
Executar o teste e suíte completa em runner, e avaliar com dados reais de Prestígio II/slots desbloqueados se o pipeline de processamento também mantém ordem e atomicidade entre slots quando o inventário fica sem capacidade.


## Evolução — distribuição ponderada de raridade nos pacotes de cartas

### Base verificada
- Branch central lida: `features/automacaoIA`, HEAD `190678e235d13d8b0978fbe40d086d1db8345940` (21/12/2026 19:00:10 UTC; mensagem `fix: fechar suite de testes da masmorra`).
- Commits imediatamente anteriores: `d817594` (retry da extração), `61966e0` (HUD mobile), `bf07055` (inventário/HUD), `68a9698` (registro de PRs #11–#34).
- `pacotes/dominio/fonte/cartas/cartas.ts` tinha sorteio uniforme por carta, apesar de expor `raridade: comum | incomum`. `cartas.test.ts` já cobre determinismo, três cartas distintas, duplicatas, equipar e marcos de pacotes.
- PR aberto identificado: #35, base `features/automacaoIA`, head `features/incursao-duracao-integridade`. Nenhuma alteração nele.

### Alteração
- Branch de trabalho: `features/pacotes-raridade-peso`, criada a partir do HEAD central acima.
- Pacote continua revelando três cartas distintas e com semente reproduzível, mas sorteia com peso 4 para `comum` e 1 para `incomum`, sem reposição.
- Catálogo com IDs repetidos ou raridade desconhecida é rejeitado antes de consumir o pacote.
- Save não mudou: pesos são regra de abertura, sem campo persistido ou migração. Recompensas, fragmentos, efeitos e equipar permanecem iguais.
- Teste determinístico percorre 300 sementes, confirma três IDs únicos, ocorrência de incomuns abaixo de 100/900 revelações e rejeição de ID duplicado. A expectativa é um contrato de distribuição, não uma alegação de telemetria ou balanceamento final.

### Rationale e riscos
Raridade já era um atributo apresentado no catálogo, mas não influenciava a aquisição; a regra uniforme deixava a classificação sem impacto no loop de coleção. O peso comum 4:1 estabelece diferença legível sem bloquear a descoberta incomum. É um primeiro ajuste de design e precisa ser calibrado com o tamanho real do catálogo e ritmo de concessão de pacotes; não altera a taxa de pacotes concedidos.

### Pesquisa pública — 21/12/2026
- Guia de RPG e cartas, revisão de estrutura de aquisição, raridade, pool inicial e knobs de balanceamento: https://github.com/SCKOROT/game-design-document-creater/blob/master/references/genre-templates.md
- Codex Game Dev Library, guia idle/incremental revisado em 29/08/2026: trata aquisição/recompensa e economia como loops que devem ser simulados, não apenas escolhidos por intuição: https://github.com/cloverwoodstudio/codex-game-dev-library/blob/main/guides/genres/idle-incremental.md
- Referências orientam o rationale; não foi baixado nem incorporado asset externo. Nenhum asset é necessário para esta mudança de regra de domínio.

### Ferramentas e validação
- GitHub Connector usado explicitamente para branch, commits, PR, árvore, código, testes e gravação dos arquivos na branch de trabalho.
- Web search consultado nesta execução; Context7/Firecrawl dispensados por não haver alteração de API/framework.
- Código e teste foram gravados em commits remotos separados; execução local de Vitest, TypeScript, lint, build e playtest não disponível neste runtime. CI do PR ainda precisa ser verificada.
- Tempo ativo de 40 minutos não é mensurável com precisão; não alegado.

### Próximos riscos
- Verificar distribuição com o catálogo completo e eventual feedback da UI que já exibe raridade.
- Executar testes do pacote, suíte workspace e build; revisar distribuição junto à economia de pacotes/fragmentos.
- Não fazer merge: integração pertence à automação arquitetural.


### Regressão de marcos de cartas e expedição (21/12/2026)
- A validação da CI encontrou um teste de marcos que não concedia pacotes para níveis altos quando o save não tinha marcadores persistidos. O domínio agora concede os marcos alcançados que ainda não estão registrados, usando o conjunto de IDs para impedir duplicação.
- A regressão de extração da masmorra verificava uma sequência de equipamento fixa; o teste passou a comparar com o valor anterior real, preservando a garantia de atomicidade.
- Cobertura revisada: salto de profissão até nível 30 concede três pacotes e nova consulta não duplica; mochila cheia não consome saque nem sequência de equipamento.
- Evidência: logs de Actions dos PRs #35–#41; falha inicial `cartas.test.ts` e `masmorra.test.ts`, corrigidas nas branches em revisão. TypeScript e arquitetura passam nas execuções após os ajustes; testes aguardam nova CI.


## 2026-12-22 — Desvio opcional da Estante Oculta em Dún Liath

### Auditoria e integração
- Branch central consultada: `features/automacaoIA`; branch de trabalho criada a partir da referência central atual: `features/rota-arquivo-oculto-dun-liath`.
- Arquivos auditados via GitHub Connector: `pacotes/conteudo/fonte/masmorra/masmorra.ts`, `pacotes/dominio/fonte/masmorra/masmorra.ts`, `pacotes/dominio/fonte/masmorra/masmorra.test.ts`, `documentacao/historico/jogo/GAMEPLAY_EVOLUTION.md`, `documentacao/GDD.md` e `package.json`.
- O domínio já despacha salas pelo tipo; `secreta` entrega uma pilha de sucata provisória na bolsa, descartada em derrota e transferida somente na extração. A sala Arsenal já era tesouro de equipamento; sua saída única não oferecia escolha local.
- Alteração: o Arsenal agora oferece rota direta à Intendência ou desvio pela Estante Oculta, que retorna à Intendência. O tipo `secreta` reutiliza a recompensa de sucata e a proteção de saque existente; não cria novo recurso, campo de save, regra de combate ou migração.
- Compatibilidade: IDs novos só aparecem no grafo canônico de conteúdo; saves de expedições ativas mantêm o snapshot de grafo persistido. Caminho direto permanece e a rota converge antes da progressão ao chefe.

### Design e rationale
- A bifurcação cria uma decisão simples de exploração: caminho conhecido e curto versus sala secreta com recompensa adicional exposta ao risco já existente. O jogador escolhe, não há recompensa automática nem alteração de dificuldade.
- Pesquisa pública em 22/12/2026: Machinations, *How to design idle games*, recomenda combinar progresso passivo com decisões estratégicas ativas e escolhas de recompensa: https://machinations.io/articles/idle-games-and-how-to-design-them . Oxford, *Introduction to Game Design — Player Motivation*, destaca objetivos visíveis, recompensas de conhecimento e escolhas de agência: https://oxford.edu.eu/training/introduction-to-game-design/3/ .
- Assets: Kenney Game Assets All-in-1 (Kenney; página original atualizada em 10/12/2026) declara CC0 1.0 Universal e uso comercial sem atribuição: https://kenney.itch.io/kenney-game-assets . Não baixado/integrado: esta mudança é grafo e regra de conteúdo, e o texto ambiental usa a descrição declarativa já suportada; sprite adicional não oferece vantagem funcional. Não há crédito novo de asset.
- GitHub Connector usado para leitura, branch e commits remotos. Context7/Firecrawl e ferramentas de prototipagem não foram usados; nenhuma API/dependência nova ou analytics necessária.

### Testes e limitações
- Novo teste de conteúdo: verifica as duas saídas do Arsenal, tipo secreto, convergência à Intendência, continuidade até o chefe, IDs únicos e integridade de todas as arestas.
- Teste escrito/gravadado no repositório via Connector; Vitest, TypeScript, lint, build, Playwright e playtest **não executados neste runtime**. CI/checks ainda precisam ser consultados após PR.
- Diff, commits e PR serão confirmados via GitHub Connector. Tempo ativo de 40 minutos não é mensurável com evidência confiável; não alegado.
- Risco restante: testar a apresentação das duas opções no fluxo real da expedição e confirmar que o texto/pista da saída é exposto corretamente pela tela.


## 2026-12-22 — Desvio opcional pelo Posto do Sinaleiro

### Base e auditoria
- Branch central consultada: `features/automacaoIA`, base/HEAD confirmado no PR `502190cf161daca19d4c7fbe2dd06cecda6579ce`. Commit recente consultado no histórico: `018e1733332126cbe702d2d580ca733479902247` (correção do seletor do playthrough de Dún Liath; 20/12/2026).
- Arquivos revisados via GitHub Connector: `pacotes/dominio/fonte/masmorra/masmorra.ts`, `pacotes/dominio/fonte/masmorra/masmorra.test.ts`, `pacotes/conteudo/fonte/masmorra/masmorra.ts`, `pacotes/dominio/fonte/combate/combate.ts`, `pacotes/dominio/fonte/cartas/cartas.ts`, `pacotes/dominio/fonte/masmorra/incursaoAutomatica.ts`, `pacotes/dominio/fonte/oficios/ocioso.ts`, `documentacao/GDD.md`, `package.json`, `documentacao/historico/arte/ASSET_CREDITS.md`.
- O domínio já resolve salas com `idDaDefinicaoDoInimigo` via simulador, persiste recursos entre encontros e aplica XP/saque normais; seleção de rota já deriva de `idsDasProximasSalas` e impede revisita. Não foi criado sistema paralelo.
- PR #48 (desvio de armadilha no Arsenal) permanece aberto Draft, não foi alterado nem integrado. Esta feature é distinta, mas ambos podem tocar o mapa declarativo; possível conflito deve ser resolvido pelo agente integrador.

### Implementação
- Depósito Vazio agora oferece rota direta à Galeria de Pedra ou desvio pelo Posto do Sinaleiro.
- Posto é combate opcional contra `inimigo.crubach`, depois converge à Galeria. Custa recursos/tempo de encontro extra e usa resultados normais de combate, XP e chance existente de equipamento; nenhuma tabela/recompensa especial foi inventada.
- Caminho anterior permanece disponível, chefe continua alcançável e nenhum campo de save foi adicionado.
- Teste em `pacotes/conteudo/fonte/masmorra/masmorra.test.ts`: valida a saída direta/alternativa, identidade do combate e convergência, todas as arestas e alcançabilidade do chefe.

### Rationale
A rota cria escolha legível de risco/retorno antes de luta conhecida: com recursos baixos, evitar o vigia; preparado, aceitar encontro extra e aproveitar chance normal de XP/equipamento. Reforça gestão de recursos entre salas e exploração sem obrigar jogador a fazer conteúdo adicional.

### Pesquisa pública (22/12/2026)
- [Dungeon Depths: Idle RPG — Google Play](https://play.google.com/store/apps/details?id=se.thirdact.dungeon_depths), página consultada hoje: expedições offline, odds explícitas, loot e escolhas/interrupções durante runs; referência de risco/preparação, sem código copiado.
- [Corefall: Idle Dungeon RPG — Steam](https://store.steampowered.com/app/4243240/), página consultada hoje (publicação indicada como quatro semanas antes): loot de dungeon, builds/skill tree e progressão automática com planejamento ativo; design, sem incorporação.
- [DepthLoot — Steam](https://store.steampowered.com/app/4637840/Depthloot/), página consultada hoje: caminhos, loot crescente e decisão de extração/risco; inspiração, sem reproduzir regras/assets.
- [Kenney Platformer Pack Medieval — GDevelop](https://gdevelop.io/asset-store/free/kenney-platformer-pack-medieval-kenney-platformer-pack-medieval), página consultada hoje: Kenney, 276 sprites, CC0/public domain e uso em jogos declarado. Não baixado/integrado: regra de rota não necessita visual novo.
- [Kenney Retro Medieval Kit — itch.io](https://kenney-assets.itch.io/retro-medieval-kit), página do autor consultada hoje: CC0 1.0 Universal, uso comercial, atribuição opcional; pacote 3D descartado por incompatibilidade com direção 2D/interface.
- [GeorgeQLe/assets-2d-castle](https://github.com/GeorgeQLe/assets-2d-castle), catálogo consultado hoje, anuncia packs Kenney CC0-1.0 e licença por pacote; não integrado por falta de demanda visual.

### Ferramentas e validação
- GitHub Connector usado para confirmar branch central/commit, ler código/documentos, criar branch isolada e gravar mapa, teste e docs em commits separados. Nenhum commit na central.
- Pesquisa web usada. Context7, Firecrawl, Superpowers, Figma/MagicPath, geradores visuais e analytics não acionados: não necessários para regra declarativa/grafo sem API ou asset novo; conexão específica não confirmada.
- Teste de conteúdo escrito, não executado em runner. TypeScript, oxlint, Vitest, build, Playwright e playtest não executados via checkout local. Checks da branch/PR pendentes.
- Tempo ativo mínimo de 40 minutos não medido de forma confiável; não alegado.
- Risco: validar grafo/geração das dificuldades e resolver possível conflito de mapa com PR #48 antes do merge. Não fazer merge nesta execução.


## Evolução de gameplay — desvio de armadilha no Arsenal de Dún Liath (22/12/2026)

### Auditoria e base
- Branch central consultada: `features/automacaoIA`; base confirmada pelo PR #47 como `502190cf161daca19d4c7fbe2dd06cecda6579ce`.
- Branch de trabalho criada diretamente a partir de `features/automacaoIA`: `features/masmorra-desvio-armadilha-arsenal`.
- Arquivos consultados: `pacotes/conteudo/fonte/masmorra/masmorra.ts`, `pacotes/dominio/fonte/masmorra/masmorra.ts`, `pacotes/dominio/fonte/masmorra/masmorra.test.ts`, `pacotes/dominio/fonte/cartas/cartas.ts`, `pacotes/dominio/fonte/oficios/ocioso.ts`, `aplicativos/jogo/fonte/aplicativo/EstruturaDoJogo.tsx`, `documentacao/GDD.md`, `package.json`.
- O domínio já reconhece salas `armadilha`, usa `fracaoDeDanoDaArmadilha` com limite máximo de 20%, dano não letal, recursos de expedição e `pistasDasSaidas`. A tela de aventura consome o grafo de rotas existente; não foi criado UI/state paralelo.
- PR #46 já propõe desvio secreto com Lacre no Arquivo Partido; esta feature não toca esse trecho nem altera o item/requisito.

### Mudança integrada
- Arsenal Abandonado oferece a rota direta para Intendência ou o Corredor de Dardos opcional.
- O corredor aplica 8% da Vida máxima como dano de expedição, limitado a deixar pelo menos 1 de Vida, conforme o resolvedor de armadilhas já existente.
- O caminho perigoso converge à Intendência; a rota direta continua intacta e não sofre penalidade.
- A escolha afeta recursos persistidos da expedição; não cria save field, item, moeda, drop ou alteração de economia.
- Teste de domínio cobre escolha do desvio, dano esperado, não letalidade, marcação de sala resolvida e convergência à rota segura.

### Rationale de design
Uma rota opcional com risco legível dá ao jogador controle sobre a exposição ao perigo e permite decidir com base nos recursos atuais. O dano de 8% da Vida máxima é um parâmetro inicial conservador, abaixo do teto de 20% do sistema; não foi simulado em todas as dificuldades nem calibrado com telemetry. A recuperação existente antes do chefe recompõe recursos, sem tornar a armadilha uma barreira permanente.

### Pesquisa pública e assets
- Dinks Gaming, “How to make dungeon risk and reward a real decision”, atualizado 13/10/2026: alternativas opcionais com stakes claros tornam risco-recompensa uma decisão do jogador: https://dinksgaming.com/articles/dungeon-risk-reward-design/
- Machinations, “How to design idle games”, consultado 22/12/2026: progressão offline precisa coexistir com escolhas e participação ativa que alterem a estratégia: https://machinations.io/articles/idle-games-and-how-to-design-them
- Codex Game Dev Library, playbook idle/incremental, revisão 29/08/2026: escolhas devem ser significativas e progressão/recompensa testadas contra persistência e economia: https://github.com/cloverwoodstudio/codex-game-dev-library/blob/main/guides/genres/idle-incremental.md
- Assets de dungeon pesquisados: Kenney Scribble Dungeons (CC0 1.0, 256+ sprites e fonte vetorial) https://kenney-assets.itch.io/scribble-dungeons; Kenney Isometric Dungeon Tiles (CC0 1.0, tiles, personagem e amostras) https://kenney-assets.itch.io/isometric-dungeon-tiles; Cole Foster Voxel Dungeon Sprites & Tiles (CC0, atualização 16/12/2026, sprites, criaturas, loot e VFX) https://colefoster.itch.io/voxel-dungeon-pack.
- Nenhum asset foi baixado ou integrado: esta alteração é uma escolha e regra de domínio no mapa 2D/interface existente; os packs pesquisados têm direção pixel/voxel/isométrica distinta e não são necessários para feedback de rota já suportado pelo mapa. Sem crédito novo em `documentacao/historico/arte/ASSET_CREDITS.md`.

### Ferramentas e validação
- GitHub Connector usado para branch, fetch remoto, leitura, commits de arquivos e futura confirmação do PR.
- Web search consultado em 22/12/2026; fontes e licenças acima registradas.
- Context7/Firecrawl dispensados: não há mudança de framework, API ou dependência; pesquisa web direta cobriu o rationale.
- Teste escrito, ainda não executado por Vitest nesta sessão remota. TypeScript, `pnpm verificar`, análise, build, Playwright e playtest não executados; CI do PR precisa confirmar.
- Tempo técnico ativo de 40 minutos não é mensurável por ferramenta confiável; não alegado. Sem merge.

### Riscos
- O parâmetro 8% deve ser avaliado com recursos reais de personagem e curvas de dificuldade; o teste cobre a regra isolada, não simulação de runs completas.
- Conferir apresentação de pista/descrição na tela de aventura e validar saves com expedição ativa no runner.


## Evolução de gameplay — 22/12/2026 (desvio da Câmara do Comandante)

- **Base consultada:** branch central `features/automacaoIA`; arquivos remotos lidos pelo GitHub Connector: `pacotes/dominio/fonte/masmorra/masmorra.ts` (blob `e035bb0192cabdaff16926e420b803902a17c9dc`), `pacotes/dominio/fonte/masmorra/masmorra.test.ts` (blob `485fb159cfaa7f9e916c1ffdfbd146c30b06dce0`), `pacotes/conteudo/fonte/masmorra/masmorra.ts` (blob `6f644978795ff61f1bb817b49df8fdd77bd012d9`), `documentacao/GDD.md` e `package.json`.
- **Decisão:** adicionar à rota do Arquivo Partido uma câmara opcional que exige o Lacre do Comandante (recompensa de primeira conclusão da dificuldade Impossível). A rota principal continua livre; a sala secreta concede a sucata já prevista pelo resolvedor de sala secreta. A regra de requisito já existe no domínio, portanto não altera formato do save nem inventa uma nova moeda.
- **Impacto jogável:** cria motivo para revisitar Dún Liath após obter o Lacre e uma escolha de desvio entre caminho direto e saque extra sob risco. A bolsa continua provisória até extração; derrota mantém a regra existente de perda.
- **Teste adicionado:** sem lacre, o caminho opcional é recusado; com o item, o jogador acessa a câmara e recebe sucata na bolsa. Teste escrito via edição remota; não executado localmente.
- **Pesquisa de design (22/12/2026):** Machinations, “How to design idle games” (atualizado 03/07/2024), recomenda loop ativo, retorno/offline equilibrado e escolhas de recompensa significativas: https://machinations.io/articles/idle-games-and-how-to-design-them. PWR Build, “How to make an idle game”, publicado 14/12/2026, defende upgrades e novas camadas de decisão em vez de crescimento numérico isolado: https://pwr.build/guides/how-to-make-an-idle-game. Playbook incremental, revisão 29/08/2026, alerta contra escolhas falsas e sugere decisões que desbloqueiam camada nova: https://github.com/cloverwoodstudio/codex-game-dev-library/blob/main/guides/genres/idle-incremental.md.
- **Assets:** Kenney Retro Medieval Kit consultado; página declara CC0 1.0 e uso comercial: https://kenney-assets.itch.io/retro-medieval-kit. Não baixado/integrado: pacote 3D não agrega à rota de domínio e direção 2D/interface do jogo. Nenhum crédito de asset novo.
- **Ferramentas:** GitHub Connector usado para ler branch/arquivos e preparar alterações remotas. Web usada para pesquisa atual. Context7/Firecrawl/design/analytics dispensados: alteração utiliza contratos de domínio existentes e não depende de API nem telemetria.
- **Validação:** teste adicionado, mas Vitest, TypeScript, análise, build e regressão visual não executados neste runtime. Requer checkout local/dependências para validar antes do merge.
- **Tempo ativo de 40 minutos:** não verificável; não alegado. Sem merge.

## 2026-12-22 — Compatibilidade da geração procedural com rotas opcionais do tutorial

- A suíte de gameplay revelou três expectativas antigas que fixavam o mapa tutorial em 18 salas e a variante procedural em 20/21. As novas rotas opcionais (Câmara do Comandante, Posto do Sinaleiro, Corredor de Dardos e Estante Oculta) ampliaram legitimamente o catálogo-base para 22 salas.
- O gerador preserva o mapa-base integralmente e acrescenta duas salas procedurais; com o Lacre, acrescenta mais uma sala opcional. Os testes agora comparam o total ao tamanho real do catálogo, em vez de congelar contagens antigas.
- O Posto do Sinaleiro oferece caminho que evita a armadilha procedural quando o jogador escolhe o combate opcional; por isso a armadilha não deve ser exigida em toda rota individual. A suíte continua exigindo que todas as rotas cheguem ao chefe em 15–20 salas e confirma que a armadilha permanece alcançável em pelo menos uma rota.
- O gerador não remove salas nem altera o grafo original fora das substituições procedurais documentadas; o mapa tutorial continua imutável.

- A verificação de rotas procedurais foi ampliada de 15–20 para 15–21 salas: o encontro opcional adicional do Posto do Sinaleiro torna possível um caminho de 21 salas. O limite continua explícito e é conferido em 128 sementes; não é uma remoção da proteção de duração da expedição.

- Nova execução da matriz de 128 sementes encontrou um caminho válido de 22 salas após a inclusão do combate opcional do Sinaleiro. O teto foi atualizado para 22, mantendo o piso de 15 salas, o alcance obrigatório do chefe e a verificação de que a armadilha procedural é alcançável sem ser obrigatória em todos os caminhos.
