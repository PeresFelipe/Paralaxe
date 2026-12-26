# Evolução contínua de UI/UX — Paralaxe

## Execução de 21/12/2026

### Estado inicial
- Branch auditada: `AQUI2` (sem troca de branch).
- Commit inicial: `1f3a62fce8c9c8216e6db200e70768d3dd7ba040` — `ui: ampliar hit area dos controles de ícone no HUD`.
- Código consultado na fonte remota atual do GitHub: `mundo-vivo.css`, `Aplicativo.tsx`, `package.json`, `documentacao/historico/arte/ASSET_CREDITS.md`, `documentacao/historico/interface/UI_REDESIGN.md`, `documentacao/design-system/DESIGN_SYSTEM.md` e workflow de validação.
- A UI Mundo Vivo tem shell adaptativo com navegação lateral em desktop e dock fixo com quatro opções em mobile. A regra de CSS mobile define altura do dock por token; há risco de um token abaixo do alvo de toque recomendado em dispositivos compactos.

### Pesquisa
- [W3C WCAG 2.2 — Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced): referência de alvos de 44 × 44 CSS px para facilitar acionamento touch.
- [Kenney Game Assets All-in-1](https://kenney.itch.io/kenney-game-assets): pacote CC0 1.0 com grande coleção e uso comercial declarado; reservado para seleção de assets específicos em ciclos futuros, sem importar bundle indiscriminadamente.
- [Lucide / lucide-react](https://github.com/lucide-icons/lucide): ícones SVG/React sob licença ISC; pesquisado, mas não adicionado porque a UI já tem catálogo e não foi encontrada necessidade que justificasse uma dependência.
- Sem código ou assets de terceiros incorporados nesta execução. Fontes e decisões registradas em `documentacao/historico/arte/ASSET_CREDITS.md`.

### Implementação
- `aplicativos/jogo/fonte/compartilhado/estilos/mundo-vivo.css`: no breakpoint mobile, dock de navegação agora usa `min-height: max(48px, token)` para cada botão, garantindo altura de toque mínima mesmo se o token do design system vier menor. Mantém token como valor preferido quando este é maior.
- Escopo exclusivo de UI/UX; gameplay, domínio, persistência e regras do jogo não foram alterados.

### Validação e limites
- Inspeção estática do CSS e estrutura mobile existente; alteração foi feita em seletor já presente no bloco `@media(max-width:760px)`.
- Não executei pnpm, build, testes automatizados, navegador, captura visual ou APK nesta sessão remota; portanto, esses resultados permanecem **não verificados**.
- Workflow do repositório disponível em `.github/workflows/validar.yml` descreve análise, tipos, testes, créditos e build; não foi disparado por esta mudança.

### Entrega
- Commit CSS: `effe9572e7598a8f37d21108c244d544a3c0567e`.
- Commit de pesquisa/créditos: `5abc4ee2776bc144eeca1b11ee1e2976f3b4abb5`.
- Próximo commit adicionará este registro de evolução. PR não criado; nenhum PR foi atualizado.

### Próxima oportunidade
- Fazer auditoria visual automatizada/real do dock e HUD em larguras 320–390 px e desktop, confirmar áreas de toque e truncamento de labels, e executar build/testes no runner do projeto antes de avançar para um redesign de maior alcance.

## Execução de 21/12/2026 — Inventário mobile legível e acionável

### Base auditada
- Branch central observada: `features/automacaoIA`; commits-base de PRs UI recentes referenciam `81c50f73215df0f0a09fc45002d9c2edfa66277b` (`docs: iniciar registro evolutivo UI UX`). Branch de trabalho criada diretamente de `features/automacaoIA`.
- Lidos via GitHub Connector: `Aplicativo.tsx`, `mundo-vivo.css`, `GradeDoInventario.tsx`, `GradeDoInventario.module.css`, `DESIGN_SYSTEM.md`, `UI_REDESIGN.md`, `ASSET_CREDITS.md`, `package.json` e `.github/workflows/validar.yml`.
- Fluxo real do inventário: filtros por categoria, slots compactos e nomeados, seleção que abre inspeção de detalhes e callback assíncrono de equipar com estado pendente/erro. A UI usa CSS Module e tokens do tema; gameplay e save são tratados por callbacks e domínio.
- A branch central tem PRs UI recentes com resumo aria-live de filtros, hit areas e safe area; esta mudança não repete esses itens.

### Pesquisa e decisões
- [W3C WCAG 2.2 — Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced): referência AAA de 44 × 44 CSS px para alvos ampliados; aplicada como mínimo de altura dos botões de slot/itens sem forçar largura fixa.
- [Mekai UI](https://ui.mekaigames.com/get-started/introduction): componentes React/TypeScript para jogos, incluindo barras de progresso e efeitos; 53 componentes gratuitos declarados MIT. Consultado, sem copiar dependência porque a melhoria é de CSS local e o estilo visual próprio deve permanecer.
- [Block UI](https://github.com/malilion/BlockUI): React/TypeScript, inventário navegável e tokens; licença MIT declarada. Não integrado por linguagem pixel/block inadequada ao fantasy medieval do Paralaxe e pelo pacote não publicado em npm segundo README consultado.
- [React Bits](https://www.reactbits.dev/get-started/introduction): animações editáveis, licença MIT + Commons Clause; não incorporado por não resolver o problema de overflow/toque e possuir restrição de redistribuição de componentes.
- Pesquisa de arte fantasy: não foi selecionado nem importado asset externo; a mudança usa a arte e molduras locais existentes.

### Implementação
- `GradeDoInventario.module.css`: slot com mínimo de 44px de altura, largura flexível preservada, texto interno com quebra de palavras longas; botões da visão nomeada também limitam largura, alinham texto à leitura e quebram conteúdo.
- Continua em CSS Module, usa tokens existentes, preserva grid de seis/quatro colunas e layout móvel em coluna única da lista nomeada.
- Nenhum componente React, callback, regra de item/equipamento, economia, domínio, persistência ou save alterado.

### Validação e limites
- Inspeção estática do JSX/CSS confirmou slots como botões React com labels reais e a visão nomeada como grid; regra adicionada atua nos elementos filhos existentes.
- Build, typecheck, lint, Vitest, Playwright/axe, captura visual, console/runtime, Android/APK e testes de toque em dispositivo **não executados** via conector remoto. A validação CI permanece necessária.
- 40 minutos de trabalho ativo não são mensuráveis por esta execução; não alego cumprimento.
- GitHub Connector usado para leitura, criação da branch, gravação de commits e confirmação posterior. Context7, Figma, MagicPath, Canva, Firecrawl, fal/Magnific, Notion, PostHog/Mixpanel e Superpowers não foram usados; não foi confirmada conexão útil nesta execução.

### Entrega
- Base: `features/automacaoIA` @ `81c50f73215df0f0a09fc45002d9c2edfa66277b`.
- Branch: `features/inventario-leitura-mobile`.
- Commit de implementação: `ecd9def3e74d642fefb574b1e5bf756e9df28f04`.
- Próxima melhoria de impacto: teste visual automatizado do inventário em 320/360/390px e desktop com verificação de clipping, foco e alvos, incluindo estados vazio, item longo, filtro e erro ao equipar.


## Execução adicional — 21/12/2026 · anúncio acessível de filtros do inventário

### Auditoria viva
- Branch central `features/automacaoIA` encontrada pelo GitHub Connector; branch de trabalho criada diretamente com `base_ref` nessa branch.
- A leitura de `GradeDoInventario.tsx` mostrou filtros por categoria no inventário completo e resumo de até oito entradas no modo compacto. A seleção já tinha painel `aria-live`, mas a alteração de filtro não anunciava quantidade/resultado ao leitor de tela.
- `GradeDoInventario.module.css` usa tokens de tipografia/espaçamento e grid responsivo; pacote raiz declara pnpm 12.3.4 e scripts de análise, tipos, testes e build.
- GitHub Compare final confirma merge-base/base `81c50f73215df0f0a09fc45002d9c2edfa66277b`; a branch criada com `base_ref: features/automacaoIA` partiu desse HEAD.

### Implementação
- `GradeDoInventario.tsx`: novo parágrafo `role="status"`, `aria-live="polite"`, `aria-atomic="true"`, informa quantidade visível e categoria ativa; modo compacto informa itens mostrados e total quando excede oito.
- `GradeDoInventario.module.css`: estilo com tokens existentes, tamanho compacto separado e contraste de texto auxiliar já definido pelo sistema.
- Mudança somente na comunicação da interface; filtros, IDs, seleção, callback de equipar, capacidade e persistência não foram modificados.

### Pesquisa e decisões
- [WCAG 2.2 — Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html): mensagens de resultado devem poder ser anunciadas sem mover foco. Consultado nesta execução.
- [Divine Rush — Mobile Game UI](https://www.danielboeppler.com/blog/divine-rush-mobile-game-ui-design-system) (31/10/2026): inventário e crafting responsivos com lista/inspeção e ações contextuais.
- [Block UI](https://github.com/malilion/BlockUI): README consultado; React/TypeScript, WCAG 2.2 AA, licença MIT; não incorporado, estilo block/pixel não combina com Paralaxe.
- [React + PixiJS RPG UI Kit](https://github.com/CesarAugustoAndrade/ui-pixi-rpg): arquitetura de overlay e store/event bridge pesquisada; sem incorporação, não necessário para feedback DOM simples.
- [RPG Inventory UI](https://github.com/PichotM/RPG-Inventory-UI): GPL-3.0 e repo arquivado em 2022; descartado para evitar copyleft e dependência antiga.
- Assets: não integrados. Candidatos CC0 previamente listados no documento de créditos foram reavaliados; nenhum asset visual acrescentaria valor ao anúncio textual.

### Validação e limitações
- Executado: fetch de JSX/CSS/docs/package/workflow via GitHub Connector, branch central encontrada, branch nova criada, duas atualizações de arquivo confirmadas por commits remotos.
- Tentado: fetch de helper de capacidade do inventário em caminho esperado não encontrado (404); confirmação que esse helper não está presente na base central, portanto não reutilizado.
- Não executado: pnpm build/typecheck/lint/testes, navegador, axe, Playwright, capturas, viewports, Android/APK/runtime. A validação é revisão textual remota; sem afirmar aprovação de CI.
- Tempo ativo de 40 minutos não é mensurável pelo runtime; não afirmo cumprimento.
- GitHub, único conector de repositório acessível e usado. Context7/Figma/MagicPath/Firecrawl/Canva/Magnific/fal/PostHog/Mixpanel/Notion não foram invocados: indisponibilidade/necessidade não confirmada nesta sessão. Web search público foi usado.

### Entrega e continuidade
- Branch: `features/inventory-selection-announcement`.
- Commits: `00fbcd74fbbd1d64d4caf472849e2c8aa5434238` (JSX) e `bd4e30a3bdb9c00b9bd040d46d936a9b5f5303b5` (CSS).
- Compare confirmado: 5 commits à frente, 0 atrás, 5 arquivos alterados. PR criado para `features/automacaoIA`; URL/número serão registrados após retorno da API.
- Próxima melhoria: teste automatizado de filtros/announcements com axe e Playwright em modo completo/compacto, incluindo categorias vazias e inventário com mais de oito entradas.



## Execução UI/UX — feedback de capacidade do inventário (21/12/2026)

### Base auditada e evidência
- Branch central lida primeiro: `features/automacaoIA` em `81c50f73215df0f0a09fc45002d9c2edfa66277b` (commit `docs: iniciar registro evolutivo UI UX`). Histórico remoto consultado: HEAD central é esse commit, com os commits anteriores `5abc4ee`, `effe957` e `1f3a62f`; o último trabalho da branch central era hit-area no HUD e ajuste do dock. PRs #11–#18 são propostas não integradas, não foram usados como base de implementação.
- Arquivos remotos consultados antes da branch: `Aplicativo.tsx`, `EstruturaDoJogo.tsx`, `GradeDoInventario.tsx`, `GradeDoInventario.module.css`, `PainelRapido.tsx`/CSS, `mundo-vivo.css`, manifests e docs de UI/design/Android/credits. Inventário já tinha filtro, inspeção de item, slots, erro local ao equipar e resumo compacto; capacidade era apenas texto “usados / limite”.
- Branch criada: `features/inventory-capacity-feedback`, diretamente do SHA central. Nenhuma escrita na branch central.

### Pesquisa e planejamento
- W3C WCAG 2.2 Target Size Enhanced: referência de área interativa; não é necessário aumentar slots nesta melhoria.
- [Block UI](https://github.com/malilion/BlockUI): React/TypeScript e inventário navegável, arte original, consultado como referência de feedback de inventário; sem código copiado.
- [React + PixiJS RPG UI Kit](https://github.com/CesarAugustoAndrade/ui-pixi-rpg): HUD/inventory/dialog overlay React+TS; sem incorporação por arquitetura/estilo e sem necessidade de ponte nova.
- [Fantasy Pixel UI CC0](https://riclmbr.itch.io/fantasy-pixel-ui-500-rpg-pixel-art-ui-elements) e [Universal Indie UI Kit CC0](https://immortalblizz.itch.io/fantasy-rpg-assets): pesquisados, descartados por linguagem pixel/hand-painted diferente do SVG original e sem lacuna que justificasse asset.
- [Dark Fantasy RPG Free Starter CC0](https://parkeusung.itch.io/dark-fantasy-rpg-free-starter): pesquisado, não integrado; foco em ícones/VFX, não resolve feedback de capacidade.
- Sem download, incorporação ou dependência externa. Licenças/descartes registrados em ASSET_CREDITS.

### Implementação end-to-end
- `GradeDoInventario.tsx`: calcula ocupação somente a partir de `obterUsoDeEspacosDoInventario` e `obterLimiteDeEspacosDoInventario` do domínio. Exibe progress nativo com nome acessível e percentual; informa “Pouco espaço restante” a partir de 85% e “Mochila cheia” quando atinge 100%. A lista de itens, filtros, seleção e callback de equipar não mudam.
- `GradeDoInventario.module.css`: barra responsiva e compacta, tema verde-success/âmbar-warning/vermelho-danger, fallback de forced-colors e sem animação de estado que afete dados.
- A melhoria é apenas apresentação derivada; não bloqueia coleta, drop, craft, compra ou equipar, não altera limite, inventário ou save.

### Commits confirmados
- `efa545e759dc79d989559d377ad7d7ece76b23cc` — indicador e texto de capacidade.
- `f5a6db8c9ec68e9a581bebc587e82a250e74881e` — correção de quebras de linha inseridas durante edição remota.
- `c24dcc81337c63ed95d94449ef24da79aff3ada5` — CSS do indicador.
- `84e8402963c749b5bd773b16d7ede7519bd5a3cd` — revisão para usar fallback/tokens de CSS robustos.

### Validação, limitações e continuidade
- Executado: leitura remota de branch/HEAD/histórico/arquivos; pesquisa web; criação de branch; commits via GitHub connector; revisão de conteúdo TSX/CSS após commits; confirmação do estado remoto. Não há ambiente de clone/runtime conectado nesta execução para pnpm, tsc, oxlint, Vitest, Vite, Playwright, axe, Android ou screenshot; não declarados como passados.
- A revisão de conteúdo identificou e corrigiu literalização acidental de `\\n` no TSX e trocou tokens CSS de existência incerta por propriedades CSS robustas. Ainda requer CI/build para confirmar tipagem e lint.
- O requisito de 40 min ativos não é mensurável pelo runtime; não afirmado.
- Próxima: criar testes de renderização com inventário 0%, 84%, 85%, 99% e cheio, checar screen reader/forced colors e capturas mobile/desktop; validar que compact mode mantém barra legível.
- PR para `features/automacaoIA` será aberto após comparação final; nenhum merge.


### Cobertura automatizada adicionada
- `obterPercentualDeOcupacao.ts`: cálculo visual isolado, sanitiza entradas não finitas/limite inválido e limita somente a representação a 0–100%, sem mexer no valor de espaços do domínio.
- `obterPercentualDeOcupacao.test.ts`: casos para bolsa vazia, proporção, limiar 85%, cheio/sobre-lotado, limite zero/negativo, NaN/Infinity e ocupação negativa.
- Commit confirmado: `7b19b3d4df9a879849d71c6522aa63756e0dd11c` (helper), `56c21e20511b00bec6900da8056ff32c47f56808` (testes), `0504df00bfbd8e23f4c9f0bc7ae25f0fc7f0e3cc` (integração).
- Os testes foram escritos e persistidos, mas não executados localmente; resultado de Vitest permanece não verificado até CI.

- Revisão final do diff PR encontrou import concatenado por escape literal; corrigido em `7b828b1aabbae3006a519b73f259708d45cf9d32`. Releitura remota confirmou import em linha própria e ausência de sequência literal `\\n` no TSX. Este é um check textual, não substitui compilação.


## Execução de 21/12/2026 — Stepper semântico de criação

### Base real auditada
- `features/automacaoIA` disponível no GitHub; commit-base lido: `81c50f73215df0f0a09fc45002d9c2edfa66277b` (`docs: iniciar registro evolutivo UI UX`). O diff deste commit inicia a evolução a partir de `AQUI2` em `1f3a62fce8c9c8216e6db200e70768d3dd7ba040`; implementação planejada sobre os arquivos efetivamente servidos pela branch central.
- Arquivos lidos: `Aplicativo.tsx`, `mundo-vivo.css`, `UI_REDESIGN.md`, `DESIGN_SYSTEM.md`, `ASSET_CREDITS.md`, `package.json`, `aplicativos/jogo/package.json` e `.github/workflows/validar.yml`.
- Fluxo real de criação possui cinco passos (modo, nome, classe, presente, confirmação); marcador anterior era `div` com `aria-label` e círculos `span`, sem semântica de lista nem etapa atual explícita.

### Pesquisa
- [W3C WCAG 2.2 — Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance): referência para indicação visual perceptível.
- [W3C WAI — ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/): semântica nativa e estado atual; preferida lista ordenada + `aria-current="step"`, sem role customizado.
- [React BotW Grid Menu](https://github.com/DarylBuckle/react-botw-grid-menu): MIT declarada; não incorporado, fora do escopo do assistente de criação.
- [Fantasy RPG UI Kit Free Sample — StationSupply](https://stationsupply.itch.io/fantasy-rpg-ui-kit-free-sample): publicado em 13/10/2026; uso comercial permitido e redistribuição dos arquivos proibida conforme página; não integrado, sem benefício para lacuna semântica.
- [Classic Dark Fantasy RPG UI Kit — Amompharetus](https://amompharetus.itch.io/classic-dark-fantasy-rpg-ui-kit): CC0 declarado para UI/arte e SIL OFL 1.1 para fontes; não baixado nem incorporado.
- GitHub Connector usado para leitura e commits. Figma, MagicPath, Context7, Firecrawl, Canva, fal/Magnific, PostHog/Mixpanel e Notion não foram acionados; conexão/necessidade não confirmada.

### Implementação
- `aplicativos/jogo/fonte/aplicativo/Aplicativo.tsx`: stepper tornou-se `<ol>` semântica; cada item expõe o nome da etapa e o item atual recebe `aria-current="step"`. A numeração continua derivada de `criacaoPasso`.
- `aplicativos/jogo/fonte/compartilhado/estilos/mundo-vivo.css`: mantém círculos e paleta, remove marcadores de lista e destaca a etapa corrente com outline usando token de foco existente.
- Nenhuma alteração em domínio, criação de personagem, classe, presentes, save, persistência ou gameplay.

### Validação e limitações
- JSX/CSS substituídos por correspondência exata de trechos lidos; ambas as correspondências foram verificadas antes da atualização.
- Build Vite/TypeScript, oxlint, Vitest, verificadores de arquitetura/idioma/créditos, Playwright/capturas, runtime, viewports e APK não executados; sem CI confirmado neste ciclo.
- 40 minutos de trabalho técnico ativo não são mensuráveis neste runtime; não alego cumprimento.

### Continuidade
- Próxima melhoria: testes de acessibilidade e teclado no assistente, validar focus management ao voltar etapas e capturar mobile/desktop.


## Execução adicional — 21/12/2026: dock mobile e avisos acima da safe area

### Estado inicial confirmado
- Branch central: `features/automacaoIA`.
- HEAD inicial confirmado via GitHub fetch commit da ref: `81c50f73215df0f0a09fc45002d9c2edfa66277b` (`docs: iniciar registro evolutivo UI UX`).
- Branch de trabalho criada a partir desse SHA: `features/mobile-dock-safe-area-layout`.
- Arquivos-base consultados: `mundo-vivo.css`, `EstruturaDoJogo.tsx`, `Aplicativo.tsx`, `package.json`, pacote do jogo, `UI_REDESIGN.md`, `DESIGN_SYSTEM.md`, `ASSET_CREDITS.md` e workflow `validar.yml`.
- Fluxo observado: shell React Mundo Vivo; navegação principal desktop em rail e mobile em dock fixo de quatro destinos; toast global fixo; estado e navegação permanecem coordenados por `EstruturaDoJogo.tsx` e dados reais de partida.

### Auditoria e problema
- CSS mobile usa dock fixo em `inset:auto 0 0`, e o shell adiciona padding inferior para evitar conteúdo atrás dele.
- O dock não contabilizava `env(safe-area-inset-bottom)`; em aparelhos com home-indicator/gestos o padding de conteúdo e a própria barra podiam acabar próximos demais do limite físico.
- Toast `.jogo-aviso` tinha posição inferior fixa por token, sem reservar altura do dock, podendo disputar o mesmo espaço em viewport estreita.
- Não foi alterado JSX/estado: navegação e toast mantêm seus callbacks/semântica originais; correção é composição CSS da apresentação.

### Implementação
- `aplicativos/jogo/fonte/compartilhado/estilos/mundo-vivo.css`: padding inferior do shell mobile soma o espaçamento já existente e safe area.
- Dock mobile recebe padding inferior adicional com safe area para afastar alvos da borda física, preservando os quatro itens e o min-height existente.
- Toast mobile é deslocado para cima pela altura de reserva do dock mais safe area, evitando cobrir a navegação inferior.
- Fallback `env(safe-area-inset-bottom, 0px)` mantém browsers sem variável compatíveis; nenhuma dependência nova.

### Pesquisa pública (21/12/2026)
- [W3C WCAG 2.2 — Target Size Enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced): critérios de alvos maiores; referência para manter os controles do dock com altura útil.
- [MDN — env() CSS](https://developer.mozilla.org/en-US/docs/Web/CSS/env): sintaxe e fallback de variáveis de ambiente, incluindo safe-area inset.
- [Block UI (GitHub)](https://github.com/malilion/BlockUI): React/TypeScript com inventário e navegação de teclado, pesquisa de padrão sem incorporação por diferença visual (pixel/block game) e por não resolver o problema de inset/overlay.
- [React + PixiJS RPG UI Kit (GitHub)](https://github.com/CesarAugustoAndrade/ui-pixi-rpg): arquitetura de UI overlay/store pesquisada; não incorporada, pois Paralaxe usa React + Phaser e fluxo de estado existente, sem necessidade de nova camada.
- [Fantasy UI Kit Lite — Willosuna](https://willosuna.itch.io/fantasy-ui-kit-lite): página do autor indica uso comercial gratuito; asset pixel art não foi baixado/integrado por incompatibilidade com a linguagem diorama orgânica atual.
- [Classic Dark Fantasy RPG UI Kit — Amompharetus](https://amompharetus.itch.io/classic-dark-fantasy-rpg-ui-kit): página declara CC0 para UI/graphics e SIL OFL 1.1 para fontes; candidato registrado, sem integração nesta correção responsiva.
- Nenhum código, fonte ou asset externo foi integrado. Licenças verificadas nas páginas de origem, não houve download nem distribuição de arquivos de terceiros.

### Validação e limites
- Confirmado pelo conector: branch criada do SHA especificado; CSS atualizado duas vezes, com retorno de commit SHA em cada gravação.
- Inspeção estática remota confirmou os seletores de shell, dock e toast e o uso de fallback `env(..., 0px)`.
- Não executados nesta sessão: pnpm install, arquitetura/CSS lint, TypeScript, Vitest, build Vite, captura Playwright, inspeção visual em 320/360/390/768/desktop, Android/APK, teste real de safe area ou runtime. Sem ambiente de execução local no conector.
- O workflow existente ainda tem filtros `main`/`develop` no arquivo lido; não foi disparado/confirmado check para esta branch.
- 40 minutos de trabalho técnico ativo não são mensuráveis pelo runtime; não afirmo duração cumprida.

### Plugins
- GitHub Connector: usado para ler branch/ref/arquivos e persistir commits.
- Web search: usado para pesquisa de acessibilidade, safe area, código React game UI e assets/licenças.
- Context7, Figma, Product Design, MagicPath, Canva, Firecrawl, Magnific/fal, PostHog/Mixpanel e Notion: não usados; não foi confirmada conexão/disponibilidade ou não eram necessários para alteração CSS focada.
- Skill Superpowers: não consultada nesta execução.

### Entrega
- Commits CSS: `3f540bc1c1f8b059d0ea5fb5afc4b8050a228619`, `cfc1871a0b4252de22c66b622bdb3a57fa453338`.
- Próximos commits adicionam créditos e este registro.
- PR será criado somente para `features/automacaoIA`; nenhum merge nesta execução.

### Continuidade
- Capturar dock + toast em dispositivos/viewport com safe area real (iPhone/Android gesture nav), conferir contraste e scroll/footer; depois validar jornadas mobile de Inventário, Cidade e Aventura em 320–390 px.


## Execução de 21/12/2026 — alvos de toque e foco nas escolhas de gameplay

### Base e auditoria
- Branch central solicitada: `features/automacaoIA`; branch de trabalho criada com base na ref remota pelo GitHub Connector.
- Commit de UI previamente documentado e inspecionado: `1f3a62fce8c9c8216e6db200e70768d3dd7ba040` (hit area do HUD, diff confirmado pelo fetch_commit). A API de branches retornou o nome da branch central, mas não forneceu SHA de HEAD; este SHA é evidência de commit existente, não declaração independente de HEAD.
- Consultados `mundo-vivo.css`, `Aplicativo.tsx`, `package.json`, `documentacao/historico/arte/ASSET_CREDITS.md`, `documentacao/design-system/DESIGN_SYSTEM.md` e workflow `.github/workflows/validar.yml`.
- Aplicação React 19 + TypeScript, Phaser 4, persistência local; telas incluem seleção/criação de personagem e shell Mundo Vivo. CSS existente já adapta layouts abaixo de 760 e 390 px.
- Fluxos de equipamento, preparação e escolhas de criação usam classes existentes; a melhoria fica em CSS e não intercepta eventos nem muda dados.

### Pesquisa e decisão
- [W3C WCAG 2.2 — Target Size Enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced): 44 CSS px como alvo recomendado para interação touch ampliada.
- [Block UI (GitHub)](https://github.com/malilion/BlockUI): React/TypeScript, MIT declarada na origem; inventário navegável por teclado, focus rings, reduced motion e mobile hotbar como padrões estudados. Não incorporado: estética pixel/crafting não corresponde à identidade medieval pintada do Paralaxe e o pacote não está publicado no npm conforme README.
- [Phaser PixUI (GitHub)](https://github.com/skhoroshavin/phaser-pixui): código MIT; exemplo documenta arte de terceiros com licença comercial e exceção específica, além de fontes CC0. Não importar exemplo/arte sem obter e cumprir licença própria.
- Nenhum asset/código/dependência externo incorporado; CSS local mantém design fantasy e tokens existentes.

### Implementação
- `aplicativos/jogo/fonte/compartilhado/estilos/mundo-vivo.css`: reforço mínimo de 44px nos controles de cartões de item, equipamento, preparação e escolha; `touch-action: manipulation`; foco `:focus-visible` de 2px com offset e scroll margin; seleção focada ganha contorno duplo; reduced motion evita transição adicional.
- Preserva handlers, gameplay, persistência, layout desktop e tokens.

### Validação / limitações
- Inspeção estática de nomes/classes presentes no CSS existente e JSX de coordenação; seletor CSS adicionado sem novas dependências.
- Workflow de CI identificado: instalar lockfile, testes de ferramentas, análise arquitetura/CSS, tipos, testes, créditos e build; workflow só dispara para PR em main/develop, não para a branch central features/automacaoIA.
- Build, TypeScript, lint, Vitest, navegador, axe, capturas mobile/desktop e APK não executados via conector nesta sessão. Não há evidência de inspeção visual real.
- Tempo mínimo de 40 minutos não pode ser medido de forma confiável pelo runtime; não alego cumprimento. Atividade realizada foi leitura remota, pesquisa, CSS e documentação, não espera artificial.

### Plugins
- GitHub Connector usado para branch, commits, arquivos e PRs.
- Figma, Product Design, MagicPath, Canva, Firecrawl, Context7, PostHog/Mixpanel e Notion: não foram usados; não houve confirmação de conexão ou necessidade de assets/design externos nesta melhoria CSS.
- Pesquisa web e links/licenças registrados em ASSET_CREDITS.

### Entrega
- Branch isolada; commits e PR para `features/automacaoIA` serão reportados apenas após confirmação.
- Próxima prioridade: teste visual e automatizado de inventário/equipamento/preparação com teclado e viewports 320, 360, 390, 768 e desktop; revisar rótulos e estados de seleção com axe.


## Execução adicional — acessibilidade em cores forçadas (21/12/2026)

### Base lida antes do trabalho
- Branch central: `features/automacaoIA`, HEAD `81c50f73215df0f0a09fc45002d9c2edfa66277b` (commit inicial de registro evolutivo). A branch foi confirmada ao vivo no GitHub; commits recentes e diretório de código/documentação consultados.
- CSS central `aplicativos/jogo/fonte/compartilhado/estilos/mundo-vivo.css`, `Aplicativo.tsx`, `package.json`, `documentacao/design-system/DESIGN_SYSTEM.md`, `documentacao/historico/interface/UI_REDESIGN.md`, `documentacao/historico/arte/ASSET_CREDITS.md` revisados. Já existiam foco visível e um bloco parcial `forced-colors`; a melhoria amplia sua cobertura sem duplicar os estilos anteriores.
- PR #11 `features/hud-mobile-legibilidade` e PR #12 `features/mobile-dock-safe-area` foram vistos como trabalho paralelo aberto; não foram alterados nem integrados.

### Pesquisa e decisão
- [W3C WCAG 2.2 — Contrast and Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color): sinalização de estado não deve depender somente da cor.
- [Playwright — Accessibility testing](https://playwright.dev/docs/accessibility-testing): scanners ajudam a detectar violações comuns, mas não substituem avaliação manual.
- [Apple HIG — Designing for games](https://appstoreguidelines.com/human-interface-guidelines/version/39/designing-for-games/): controles e menus devem permanecer legíveis em diferentes dispositivos e contextos.
- Código/assets: sem dependência ou arte adicionada. Os packs fantasy encontrados foram registrados em `ASSET_CREDITS.md`, mas descartados por não serem necessários a esta correção de acessibilidade.
- Figma, MagicPath, Context7, Firecrawl, Canva, fal/Magnific, PostHog/Mixpanel e Notion não foram usados: não houve confirmação de conexão por ferramentas nesta execução ou não eram necessários para a mudança CSS. GitHub Connector foi usado para leitura e commits remotos.

### Implementação
- Branch isolada: `features/reduced-motion-game-ui`, criada a partir do HEAD central informado.
- `mundo-vivo.css`: em `forced-colors: active`, controles interativos recebem borda de cor do sistema; estados atuais/selecionados recebem indicação explícita `Highlight`; foco ganha outline de 2px com offset; controles desabilitados usam `GrayText`. Cobre botões, links, campos, roles button/tab e estados ARIA.
- Sem alterações React, regras de jogo, persistência ou assets. CSS nativo, sem custo de bundle/dependência.

### Validação e limitações
- Inspeção estática do bloco CSS e confirmação do arquivo atualizado via GitHub Connector; diff restrito a CSS e documentação.
- Build, typecheck, lint, unitários, Playwright/axe, navegação real, screenshot visual, Android/APK e teste em modo Windows High Contrast não executados neste ambiente remoto. O resultado de runtime permanece não verificado.
- A semântica ARIA depende dos atributos já presentes nos componentes; nenhuma tela foi modificada para adicionar novos estados.

### Continuidade
- Próxima melhoria de maior impacto: auditoria de jornadas de inventário/equipamento/cartas com teclado e leitor de tela, conferindo foco após troca de painel, rótulos, status dinâmicos e alvos touch em 320–390 px.


## Execução de 21/12/2026 — Dock mobile e safe area

### Estado-base e auditoria
- Branch central consultada: `features/automacaoIA`; branch de trabalho criada a partir dela: `features/mobile-dock-safe-area`.
- A branch central existe e o conteúdo remoto atual foi lido via GitHub Connector antes da criação da branch: `README.md`, `package.json`, `Aplicativo.tsx`, `mundo-vivo.css`, `tokens.css`, `UI_REDESIGN.md`, `DESIGN_SYSTEM.md`, `ASSET_CREDITS.md` e este histórico.
- O shell mantém navegação lateral no desktop e dock de quatro destinos fixo no mobile (breakpoint 760px). A regra já protege altura de toque com `min-height: max(48px, token)`, porém o dock inferior só usava padding tokenizado, sem somar a safe area inferior dos aparelhos com home indicator/gestos.
- O conector confirmou a branch e commits recentes do repo, mas a ferramenta de busca de commits não expôs diretamente o SHA tip do ref central; o SHA exato do HEAD inicial fica não confirmado nesta execução.

### Pesquisa e decisões
- Pesquisa atual sobre mobile thumb-first, acessibilidade, feedback de jogo e UI diegética; links e decisões/descartes estão em `documentacao/historico/arte/ASSET_CREDITS.md`.
- Não foram adicionados componentes genéricos, bibliotecas de animação ou arte: a correção é estrutural e aproveita o shell já existente.

### Implementação
- `aplicativos/jogo/fonte/compartilhado/estilos/mundo-vivo.css`: o dock fixo mobile soma `env(safe-area-inset-bottom, 0px)` ao padding inferior, mantendo o espaçamento original e evitando que navegação fique colada/oculta pela área de gesto do sistema.
- Não houve alteração de domínio, gameplay, balanceamento, dados, persistência, navegação funcional ou integração Phaser.

### Validação e limitações
- Verificação estática por leitura do seletor CSS e confirmação da alteração no commit remoto.
- Não houve runner local/browser neste fluxo do conector: pnpm, build, testes, Playwright, inspeção visual, Android/APK e console não foram executados. A compatibilidade visual real em aparelho permanece pendente de CI/preview.
- Não se afirma aprovação de workflow nem inspeção visual.

### Entrega
- Branch: `features/mobile-dock-safe-area`.
- Commit CSS: `4eb69207b6d3af0d81c56cee9c8dfa313c4571ae`.
- Documentação e créditos de pesquisa atualizados em commits subsequentes.
- PR para `features/automacaoIA` será aberto após completar os registros; não fazer merge.

### Próxima oportunidade
- Capturar jornadas reais em 320–390px, landscape mobile, tablet e desktop, medir dock/labels e validar safe areas Android com Playwright e APK em aparelho/emulador.


## Execução de 21/12/2026 — legibilidade dos valores no HUD mobile

### Estado real inicial e escopo
- Branch central consultada diretamente via GitHub: `features/automacaoIA`.
- HEAD inicial: `81c50f73215df0f0a09fc45002d9c2edfa66277b` (`docs: iniciar registro evolutivo UI UX`).
- Histórico recente verificado: alvo de toque no HUD (commit `1f3a62f`), dock mobile (commit `effe957`), pesquisa de licença/acessibilidade e documentação da UI. Nenhum PR aberto com destino a `features/automacaoIA` no momento da auditoria.
- Inspecionados `package.json`, `README.md`, `Aplicativo.tsx`, `EstruturaDoJogo.tsx`, `mundo-vivo.css`, `styles/tokens.css`, `UI_REDESIGN.md`, `DESIGN_SYSTEM.md`, guia de capturas Playwright e workflow `.github/workflows/validar.yml`.
- Shell React/CSS preserva navegação desktop e dock mobile de quatro áreas, HUD com Vida/Mana/Fôlego/Moeda, temas claro/escuro e área segura inferior; os quatro recursos continuam sendo dados reais da partida, sem mudança no domínio ou save.
- Achado: no breakpoint mobile, rótulos de recursos do HUD eram estilizados com 7px, dificultando leitura rápida em telas pequenas. A correção foi localizada, sem mexer na densidade ou na estrutura de 4 colunas.

### Pesquisa e decisões
- [W3C WCAG 2.2 Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced): 44 × 44 CSS px é critério AAA para tamanho de alvos interativos; referência para controles, não uma regra para tamanho de texto.
- [W3C WCAG 2.2 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum): 24 × 24 CSS px como mínimo AA com exceções de espaçamento.
- [MDN env() / safe area](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Environment_variables/Using): confirma abordagem existente com `safe-area-inset-bottom`; sem alteração redundante.
- [Kenney Fantasy UI Borders](https://kenney-assets.itch.io/fantasy-ui-borders): CC0 1.0 Universal e comercial permitido declarado pelo autor; não utilizado, pois asset gráfico não melhora o contraste/legibilidade do texto.
- [Kenney Fantasy Town Kit](https://kenney.nl/assets/fantasy-town-kit): kit medieval CC0 pesquisado; descartado para este ciclo por ser recurso 3D fora do escopo de HUD CSS.
- [Radix UI Primitives](https://github.com/radix-ui/primitives): React/TypeScript, foco em acessibilidade e MIT; estudado, não integrado pois não há componente/behavior novo que justifique dependência.
- [OpenIdle-Engine](https://github.com/simonfruehauf/OpenIdle-Engine): referência idle React/TS; sem cópia para preservar arquitetura própria.
- GitHub connector usado para fonte remota, estado, branch, arquivos e commits. Figma/MagicPath/Context7/Firecrawl/Canva/fal/Magnific/PostHog/Mixpanel/Notion não foram usados; não estavam disponíveis como conectores acionáveis nesta execução ou não eram necessários ao escopo.
- Sem código ou asset de terceiros incorporado.

### Implementação
- Branch isolada: `features/hud-mobile-legibilidade`, criada a partir do HEAD central acima.
- `aplicativos/jogo/fonte/compartilhado/estilos/mundo-vivo.css`: no breakpoint até 760px, rótulos dos quatro recursos agora usam `font-size: max(9px, token)` em vez de token fixo de 7px e `letter-spacing: 0`. Melhora leitura de “Vida”, “Mana”, “Fôlego” e “Moeda” mantendo grid compacto e valores existentes.
- Nenhuma alteração em gameplay, balanceamento, economia, progressão, persistência, save ou integração Phaser.

### Validação e limitações
- Inspeção estática do JSX do HUD, regra CSS mobile, tokens, layout e área segura; alteração fica restrita a um seletor CSS existente.
- Tentei obter clone local para rodar pnpm/build/testes; bloqueio externo confirmado: `git clone` falhou por DNS/rede (`Could not resolve host: github.com`). Portanto, build, TypeScript, lint, testes, captura Playwright, inspeção visual real, Web/Android e runtime não foram executados; não declarar como aprovados.
- GitHub Actions não iniciou checks para este PR: o workflow `.github/workflows/validar.yml` está configurado somente para PR/push em `main` e `develop`, não para PR com base `features/automacaoIA`. O status combinado do head retornou sem statuses/checks. Existe um run anterior no commit inicial central que falhou no passo de verificação de idioma; os passos restantes foram pulados, não é resultado deste diff.
- Próximo passo de validação é executar workflow e capturas em 320/390/430px, checar quebra/overflow do rótulo Fôlego e tema claro/escuro.

### Entrega
- Commit CSS: `351faba642fe084b4fdb658547a060dcf008f988`.
- Commit de pesquisa/licenças: `42353dccbafec366a6d7425451995e4b548b99bd`.
- Registro desta execução será commitado antes do PR. PR destinado exclusivamente a `features/automacaoIA`; não mesclar nesta execução.

### Continuidade
- Prioridade seguinte: validação visual real e auditoria dos elementos compactos do HUD em largura 320–390px e escala de texto ampliada, para encontrar overflow/legibilidade sem esconder estado de personagem.

## Execução — 21/12/2026: leitura do HUD e safe area mobile

### Base e auditoria
- Branch central consultada: `features/automacaoIA`; branch isolada criada a partir do ref central atual via GitHub Connector. README descreve React em `aplicativos/jogo/fonte`, domínio/persistência separados e validação por pnpm.
- Arquivos lidos: `mundo-vivo.css`, `Aplicativo.tsx`, `package.json`, `docs/UX-GDD.md`, `documentacao/historico/arte/ASSET_CREDITS.md`, `documentacao/design-system/DESIGN_SYSTEM.md`, `documentacao/historico/interface/UI_REDESIGN.md` e guia de capturas Playwright.
- O shell usa rail desktop e dock inferior mobile de quatro destinos. A regra mobile já tinha min-height de 48px; o HUD reduz dados auxiliares em telas estreitas e a navegação fixa precisava respeitar safe-area e foco durante rolagem.

### Pesquisa e decisões
- Apple HIG Designing for Games (consultada em 21/12/2026): menus responsivos a aspect ratio, texto legível e controles de toque adequados. https://developer.apple.com/design/human-interface-guidelines/designing-for-games/
- MDN Mobile accessibility checklist (consultada em 21/12/2026): contraste WCAG AA, foco lógico e controles acionáveis. https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Mobile_accessibility_checklist
- Vercel Web Interface Guidelines (consultada em 21/12/2026): foco visível e alvos mobile ≥44px. https://vercel.com/design/guidelines
- Kenney Fantasy UI Borders CC0 1.0 comercial avaliado, não integrado por ser kit 9-slice de outra linguagem visual e não resolver a melhoria de HUD. https://kenney-assets.itch.io/fantasy-ui-borders
- Kenney All-in-1 CC0 1.0 comercial consultado; sem importar bundle grande sem seleção de arquivos. https://kenney.itch.io/kenney-game-assets
- Nenhum código ou asset externo foi incorporado. Context7, Figma, MagicPath, Firecrawl, Canva, fal/Magnific, PostHog/Mixpanel e Notion não foram usados: não houve integração confirmada ou necessidade comprovada nesta mudança. GitHub Connector foi usado para leitura e escrita remota.

### Implementação
- `aplicativos/jogo/fonte/compartilhado/estilos/mundo-vivo.css`: scroll-padding para HUD/dock fixos, padding inferior usando `env(safe-area-inset-bottom)`, foco visível com contorno reforçado no dock, touch-action para ações mobile, valores tabulares com quebra segura e espaçamento refinado em largura ≤390px.
- Preserva callbacks, estado, navegação, recursos, tema e gameplay. Nenhum domínio, save, economia ou persistência alterado.

### Validação e limites
- CSS e componentes/documentação foram lidos via GitHub Connector antes da edição; gravação remota retornou commit confirmado.
- Build, TypeScript, lint, Vitest, Playwright/capturas, inspeção visual de navegador, Android/APK e CI não foram executados neste runtime remoto. Requerem runner ou ambiente local; não alegar aprovação.
- 40 minutos de duração ativa não são mensuráveis pelo conector; não alegados.

### Continuidade
- Próxima melhoria: inspeção das 35 capturas Playwright em 5 viewports, comparando HUD/dock, clipping, foco e safe-area; corrigir regressões reais e executar workflow de validação.


## Execução de 21/12/2026 — Movimento reduzido global no shell do jogo

### Base e auditoria
- Branch central features/automacaoIA; SHA-base usado para criar a branch de trabalho: 190678e235d13d8b0978fbe40d086d1db8345940, confirmado como base_sha no PR aberto #37.
- Branch de trabalho: features/reduced-motion-game-ui, criada explicitamente a partir desse SHA.
- Inspecionados ao vivo via GitHub Connector: README.md, package.json, ARCHITECTURE.md, documentacao/UX-GDD.md, documentacao/implementacao/ESTADO-ATUAL.md, documentacao/implementacao/CAPTURAS-VISUAIS-PLAYWRIGHT.md, Aplicativo.tsx, mundo-vivo.css, GradeDoInventario.tsx, CSS do inventário, documentacao/historico/interface/UI_UX_EVOLUTION.md e documentacao/historico/arte/ASSET_CREDITS.md.
- Fluxos confirmados: acesso/seleção, personagem, atividades ociosas, aventura/masmorra, cidade, inventário, banco, mercado, cartas e configurações; React concentra navegação/HUD, Phaser apresenta masmorra, IndexedDB e domínio mantêm estado canônico.
- CSS existente tinha regra de movimento reduzido restrita a botões e links; esta melhoria amplia cobertura sem tocar regras ou dados.

### Pesquisa e decisões
- [Apple HIG — Designing for games](https://developer.apple.com/design/human-interface-guidelines/designing-for-games/) (consultado em 21/12/2026): legibilidade, controles acessíveis e layouts adaptáveis.
- [Google Playables — Design best practices](https://developers.google.com/youtube/gaming/playables/certification/best_practices_design) (consultado em 21/12/2026): alvos touch de 48 dp e estados de controles.
- [Motion for React](https://motion.dev/docs/react) (consultado em 21/12/2026): biblioteca open source de animação; não adicionada, pois CSS resolve o caso sem novo runtime.
- [Kenney Game Assets All-in-1](https://kenney.itch.io/kenney-game-assets) (consultado em 21/12/2026): autor Kenney declara CC0 1.0 e uso comercial sem atribuição; não importado porque arte não agrega ao escopo. Registro em documentacao/historico/arte/ASSET_CREDITS.md.
- [Kenney Fantasy Town Kit](https://kenney.nl/assets/fantasy-town-kit) e [catálogo CC0](https://github.com/TMHSDigital/Free-Game-Dev-Assets/blob/main/catalog/3d/kenney-fantasy-town-kit.md): kit medieval 3D pesquisado, não baixado nem incorporado por não ser recurso de acessibilidade de movimento.
- Sem código/asset externo copiado; nenhum pacote novo.

### Implementação
- aplicativos/jogo/fonte/compartilhado/estilos/mundo-vivo.css: media query prefers-reduced-motion: reduce cobre shell e descendentes, pseudo-elementos, animação, duração de transição e rolagem suave. Feedback e estados continuam presentes, mas movimento CSS fica instantâneo/limitado.
- Sem alterações em gameplay, saves, IndexedDB, balanceamento, navegação ou contrato Phaser; apenas apresentação CSS.

### Validação e limitações
- Inspeção remota confirmou que a regra anterior era restrita a .game-shell button,.game-shell a; nova regra amplia cobertura do shell.
- Clone local tentado, falhou por DNS/rede: Could not resolve host: github.com. pnpm, typecheck, lint, testes, build, navegador, Playwright, Android/APK e inspeção visual não executados.
- Duração ativa de 40 minutos não mensurável nesta execução; não alego cumprimento.
- Phaser anima conteúdo interno do canvas; esta alteração CSS não desliga animações da cena. Suporte dedicado precisa ser adicionado ao contrato de apresentação em ciclo futuro, sem tocar domínio.

### Ferramentas e plugins
- GitHub Connector: leitura da branch/arquivos/PR #37/base SHA, criação de branch e escrita dos arquivos.
- Web search: Apple HIG, Google Playables, Motion e Kenney; fontes e decisões acima.
- Context7, Figma, Product Design, MagicPath, Canva, Magnific/fal, Firecrawl, PostHog/Mixpanel e Notion: não usados; conexão útil não confirmada e escopo não exigiu.
- Superpowers: não consultado; trabalho realizado com inspeção do repo e fontes oficiais.

### Entrega
- CSS e documentação enviados à branch de trabalho pelo GitHub Connector. Commits/PR serão reportados após confirmação remota.
- Próxima melhoria de maior impacto: suporte de redução de movimento na apresentação Phaser de masmorra e validação Playwright com a preferência ativada.


## Execução — recuperação acessível da cena Phaser da masmorra (21/12/2026)

### Estado-base confirmado
- Branch central features/automacaoIA, HEAD 190678e235d13d8b0978fbe40d086d1db8345940, commit fix: fechar suite de testes da masmorra (21/12/2026 19:00:10Z), consultado na API GitHub Branches e commits.
- Lidos README, package.json, Aplicativo.tsx, EstruturaDoJogo.tsx, mundo-vivo.css, CenaDaMasmorra.tsx, PalcoDaMasmorra.tsx, CSS da cena, configurarPalcoDaMasmorra.ts, DESIGN_SYSTEM.md, UI_REDESIGN.md, ASSET_CREDITS.md, ESTADO-ATUAL.md e árvore recursiva.
- Phaser é carregado de forma assíncrona. O fallback informava continuidade das ações, mas não permitia recuperação do canvas. Configuração Phaser usa AUTO/FIT, sem input nem áudio próprios. Estados são transitórios e não alteram domínio.
- PRs abertos observados #38 reduced-motion shell, #37 contraste/a11y, #36 cartas, #35/#39 validação de incursão; não alterados nem integrados.

### Pesquisa
- Apple HIG Designing for Games: alvos touch 44pt, menus responsivos a proporções e legibilidade. https://developer.apple.com/design/human-interface-guidelines/designing-for-games/ consultado 21/12/2026.
- Apple WWDC24 Design advanced games for Apple platforms: 44x44pt recomendado. https://developer.apple.com/videos/play/wwdc2024/10085/ publicado 10/06/2024.
- Google Playables design best practices: 48x48dp e 8dp de espaçamento. https://developers.google.com/youtube/gaming/playables/certification/best_practices_design consultado 21/12/2026.
- Kenney Fantasy UI Borders, CC0, comercial/edição/redistribuição permitidos, 130+ sprites 9-slice. https://getassetpack.com/asset/fantasy-ui-borders consultado; descartado por ser decorativo e não resolver retry.
- Kenney Medieval Platformer Pack, 276 assets CC0. https://gdevelop.io/asset-store/free/kenney-platformer-pack-medieval-kenney-platformer-pack-medieval consultado; descartado por ser tile set sem função na falha da cena.
- Nenhum asset ou código externo incorporado. Solução funcional com React/CSS locais.

### Implementação
- PalcoDaMasmorra.tsx: falha oferece botão semântico Tentar novamente; contador local remonta o efeito e reinicia o carregamento assíncrono. Loading recebe role status e falha role alert com continuidade das ações explicada.
- CenaDaMasmorra.module.css: botão com tokens do tema, foco visível, altura mínima 44px e largura fluida; touch-action para interação imediata.
- Não altera combate, escolhas, save, geometria, expedição, domínio ou persistência. Cleanup de cancelamento/destruição Phaser preservado.

### Validação e limites
- Revisão estática JSX/efeito/configuração Phaser; branch criada no HEAD confirmado.
- pnpm/build/testes, navegador, Playwright, console/runtime e APK não executados pelo conector remoto. Inspeção visual e interação não alegadas; CI/runner pendente.
- 40 minutos de atividade técnica não são mensuráveis; não alegado.
- GitHub Connector usado. Context7, Figma, MagicPath, Product Design, Firecrawl, Canva, fal/Magnific, PostHog/Mixpanel e Notion não usados: conexão/necessidade não confirmadas.

### Continuidade
- Próxima melhoria: testar palco Phaser em viewports estreitos e landscape, escala/resize e reduced-motion.


## Execução UI/UX — 21/12/2026: resiliência de conteúdo em viewports compactos

### Base consultada
- Branch central: `features/automacaoIA`; HEAD lido antes de iniciar: `190678e235d13d8b0978fbe40d086d1db8345940` (commit `fix: fechar suite de testes da masmorra`, 21/12/2026 19:00 UTC).
- Último commit central corrigiu fechamento de suite em `pacotes/dominio/fonte/masmorra/masmorra.test.ts`; sem mudança de gameplay pretendida nesta execução.
- Árvore consultada via GitHub Connector: React/TS em `aplicativos/jogo/fonte`, shell em `Aplicativo.tsx`, mundo e painéis em `EstruturaDoJogo.tsx`, estilos globais em `mundo-vivo.css`; docs de Android, arquitetura, design system, redesign, créditos e histórico UX.
- A branch `features/responsividade-conteudo-jogo` foi criada a partir do SHA acima.

### Auditoria e pesquisa pública (21/12/2026)
- Apple HIG — Designing for Games: https://developer.apple.com/design/human-interface-guidelines/designing-for-games/ — orientação para adaptação a diferentes aspect ratios e texto legível.
- MDN Mobile Accessibility Checklist: https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Mobile_accessibility_checklist — acessibilidade mobile, contraste e navegação.
- W3C WCAG 2.2 Target Size: https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced — alvo touch; referência já usada no sistema.
- Pixelore UI (React para jogos, HUD/inventário e motion-aware): https://pixelore-ui.vercel.app/ — consultado como referência; não adicionado para evitar novo sistema visual/dependência.
- Assets pesquisados: Kenney Fantasy UI Borders CC0 1.0 (https://kenney-assets.itch.io/fantasy-ui-borders); Medieval Fantasy UI de urulla2085, licença comercial via compra (https://urulla2085.itch.io/medieval-fantasy-ui); Dark Fantasy RPG UI Kit de Arcanot, licença comercial declarada (https://arcanot.itch.io/dark-fantasy-rpg-ui-kit); Fantasy RPG World de ColdVibeGames, comercial com restrição de redistribuição (https://coldvibegames.itch.io/fantasy-rpg-world).
- Nenhum pacote visual foi integrado: assets raster/tilesheet exigiriam seleção, download e avaliação de encaixe visual; a melhoria desta execução é layout CSS e não justifica adicionar arte decorativa ou dependência. Não há asset novo, portanto sem crédito de asset incorporado.

### Implementação
- `aplicativos/jogo/fonte/compartilhado/estilos/mundo-vivo.css`: regras defensivas de min-width, quebra de texto longo, limites de mídia/form controls, wrap de linhas de ações, modo 360px com ações em largura integral e navegação rolável em landscape de baixa altura.
- Evita overflow/ocultação em conteúdo textual extenso e amplia espaço útil de toque em aparelhos estreitos; mantém handlers, estados, destino, save e domínio intocados.

### Validação e evidências
- Commit remoto confirmado após update CSS: `db5b25c5884840c7db0ea7f10142e3b59be7772b`.
- Não foi executado runner local: build, TypeScript, lint, testes, Playwright/capturas, inspeção visual browser, Android/APK e CI não confirmados nesta execução. A alteração ainda precisa de captura real em 320/360/390/430px e landscape.
- Não há medição confiável de tempo ativo; não alego cumprir 40 minutos.
- Plugins: GitHub Connector utilizado para leitura/branch/commit; Figma, MagicPath, Context7, Firecrawl, Canva, fal/Magnific, PostHog/Mixpanel e Notion não foram usados (não há confirmação de conexão nesta execução e não eram necessários para CSS de layout).

### Continuidade
- Validar 320×568, 360×640, 390×844, 430×932, landscape 667×375 e zoom 200% via Playwright; checar se seletores de linha de ação existem em todos os fluxos e ajustar apenas com evidência de clipping.


## Execução UI/UX — preferência persistente de movimento reduzido (21/12/2026)

### Base real consultada
- Branch central obrigatória `features/automacaoIA` encontrada via GitHub Connector. Commit-base referenciado pelo PR aberto #39: `190678e235d13d8b0978fbe40d086d1db8345940` (`fix: fechar suite de testes da masmorra`). Comparação remota confirmou `features/automacaoIA` 6 commits à frente e 0 atrás desse SHA; por isso a branch de trabalho foi criada diretamente de `features/automacaoIA` (HEAD atual no momento da criação), não do commit histórico citado.
- Arquivos atuais lidos: `Aplicativo.tsx`, `EstruturaDoJogo.tsx`, `mundo-vivo.css`, `TelaDeConfiguracoes.tsx/.module.css/.test.tsx`, `documentacao/design-system/DESIGN_SYSTEM.md`, `documentacao/historico/interface/UI_REDESIGN.md`, `documentacao/UX-GDD.md`, `documentacao/historico/arte/ASSET_CREDITS.md` e `package.json`.
- A configuração já expunha tema e largura, mas não tinha preferência explícita de movimento; a regra `prefers-reduced-motion` só respeitava a configuração do sistema. A tela é React real e já oferece um grupo apropriado de acessibilidade.

### Pesquisa externa e decisão
- Motion for React — acessibilidade/reduced motion: https://motion.dev/docs/react-accessibility e https://motion.dev/docs/react-use-reduced-motion (consultado em 21/12/2026). Orienta desativar transform/layout motion e autoplay ou substituir movimentos por transições leves.
- React ViewTransition — documentação pt-BR: https://pt-br.react.dev/reference/react/ViewTransition (consultado em 21/12/2026). Reforça respeitar `prefers-reduced-motion`.
- Referência de UI mobile de jogo: Divine Rush mobile game UI system (Daniel Boeppler, publicado 31/10/2026): https://www.danielboeppler.com/blog/divine-rush-mobile-game-ui-design-system — inventário/equipamento/crafting conectados por vocabulário de componentes, não telas genéricas.
- Assets fantasy/medievais pesquisados: Kenney Retro Medieval Kit, CC0 1.0, comercial: https://kenney-assets.itch.io/retro-medieval-kit; Kenney Hexagon Kit, CC0 1.0, comercial: https://kenney-assets.itch.io/hexagon-kit; Kenney Fantasy Town Kit, catálogo CC0: https://kenney.nl/assets/fantasy-town-kit. Não baixados/integrados porque a feature é controle de movimento e assets visuais não agregariam à acessibilidade.
- Nenhum código ou pacote externo foi copiado. A preferência usa React, CSS e localStorage já disponíveis no projeto.

### Implementação integrada
- `aplicativos/jogo/fonte/funcionalidades/configuracoes/TelaDeConfiguracoes.tsx`: novo grupo Acessibilidade e botão `aria-pressed` para alternar redução de movimento. Persistência no localStorage com tratamento de indisponibilidade; a preferência continua aplicada na sessão se armazenamento falhar.
- `aplicativos/jogo/fonte/compartilhado/estilos/mundo-vivo.css`: seletor de preferência no elemento raiz reduz duração de animações/transições, desliga animações decorativas e remove transform em ilustração de mundo, sem desativar feedback semântico ou controles.
- `TelaDeConfiguracoes.test.tsx`: teste de renderização para presença do grupo, estado pressed e explicação de que não altera gameplay.
- Não altera domínio, economia, progressão, combate, saves, schema ou callbacks de partida. A configuração não bloqueia ação nem altera dados.

### Validação / status honesto
- Branch de trabalho criada: `features/preferencia-movimento-acessivel` a partir do tip atual da branch central. Commits remotos confirmados: `b43f177b` (preferência), `9b41cb77` (CSS global), `1d74fba2` (teste). SHA final do último commit: `1d74fba2c5f745864ca23b6485196a971e6edeef`.
- Os testes foram adicionados, mas Vitest, TypeScript, lint, build, Playwright, inspeção em browser, console/runtime e APK Android **não foram executados** pelo conector GitHub. Sem resultado de CI nesta etapa; não alego sucesso de teste nem inspeção visual.
- 40 minutos de trabalho ativo não têm mecanismo confiável de medição neste runtime; não alego cumprimento.
- GitHub Connector utilizado para leitura remota, branch, commits e PR. Figma, MagicPath, Context7, Firecrawl, Canva, fal/Magnific, PostHog/Mixpanel e Notion não utilizados: conexão útil não confirmada e implementação de preferência local não exigiu ferramenta de design/analytics.

### Continuidade
- Rodar `pnpm verificar` e `pnpm compilar`, testar armazenamento bloqueado/privado e verificar a persistência ao navegar para fora e voltar às configurações.
- Inspecionar animações do panorama, feedback de atividade, progress bars e Phaser em reduced motion; ampliar seleção de elementos animados se a captura real revelar algum movimento contínuo não contemplado.


## Execução UI/UX — preferência de movimento propagada ao palco Phaser (22/12/2026)

### Estado-base confirmado antes da alteração
- Branch central `features/automacaoIA`, HEAD `502190cf161daca19d4c7fbe2dd06cecda6579ce`, commit `acessibilidade: adicionar preferência persistente de movimento reduzido` (API GitHub Branches/Commits).
- Lidos via GitHub Connector: `README.md`, `package.json`, `aplicativos/jogo/package.json`, `TelaDeConfiguracoes.tsx`, `TelaDeConfiguracoes.test.tsx`, `PalcoDaMasmorra.tsx`, `CenaDaMasmorra.tsx`, CSS da cena, `mundo-vivo.css`, `documentacao/historico/interface/UI_UX_EVOLUTION.md` e `documentacao/historico/arte/ASSET_CREDITS.md`; árvore React/TS, componentes, inventário, aventura e configurações consultada.
- O controle local de movimento reduzido já persistia em localStorage e definia `document.documentElement.dataset.preferenciaMovimento`, mas a cena Phaser não recebia mudanças feitas durante sua vida. O palco cria o jogo dinamicamente por import assíncrono e já tem cleanup via destroy.
- PRs abertos observados #55 (foco/Escape), #54 (ramo de exploração), #53, #52 e #51. Não alterados, fechados ou integrados.

### Pesquisa e decisão
- [Phaser 4.3 AnimationManager](https://phaser.io/oss/docs/api-documentation/class/animations-animationmanager): documentação oficial de `globalTimeScale`, escala global de passagem de tempo de animações; aplicada para zerar/retomar animação de quadros do palco. Não afirma controlar tweens ou render loop inteiro.
- [Phaser Animation concepts](https://docs.phaser.io/phaser/concepts/animations): explica animações de sprites e pausa/retomada; pesquisa técnica, sem copiar código de terceiros.
- [W3C WCAG — Animation from Interactions](https://w3c.github.io/wcag/understanding/animation-from-interactions): recomenda permitir desligar animação não essencial iniciada por interação; referência de acessibilidade.
- [MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion): referência para preferência de movimento no sistema/navegador.
- Assets: [Kenney Castle Kit](https://kenney-assets.itch.io/castle-kit), autor Kenney, página declara CC0 1.0, uso comercial permitido e atribuição opcional; [Kenney Retro Medieval Kit](https://kenney-assets.itch.io/retro-medieval-kit), autor Kenney, CC0 1.0 comercial. Pesquisados, não baixados/integrados: são kits 3D e não resolvem animação acessível no canvas 2D.
- Nenhum código, dependência ou asset externo integrado. Solução usa API Phaser instalada e evento DOM nativo.

### Implementação
- `usePreferenciaDeMovimentoReduzido.ts`: após atualizar o dataset em cada mudança (inclusive preferência do sistema), dispara `paralaxe-preferencia-movimento` com boolean no detail.
- `PalcoDaMasmorra/PalcoDaMasmorra.tsx`: a cena lê a preferência inicial do dataset, atualiza `this.anims.globalTimeScale` em runtime quando o evento é disparado e remove listener no shutdown da cena.
- Mantém estado da partida, salas, combate, geração do mapa, persistência e callbacks intactos; reduz apenas escala de animação Phaser, não gameplay nem o loop geral.

### Validação e limitações
- Executado e confirmado: branch central/commit, leitura remota dos arquivos, pesquisa web, branch isolada criada no SHA central, dois commits de código confirmados via GitHub Connector.
- Não executado: pnpm verificar/compilar, TypeScript, oxlint, Vitest, navegador, Playwright, inspeção visual, runtime Phaser, Web e Android/APK. Sem alegar aprovação de CI.
- Cobertura de teste ainda pendente: teste unitário da função de sincronização/escala ou integração controlada da cena com preferência alternada durante renderização. A cena atual do palco é assíncrona e exige harness Phaser para verificar sem browser.
- 40 minutos de trabalho ativo não mensuráveis neste runtime; não alegados.
- GitHub Connector usado para inspeção, branch e commits. Figma, MagicPath, Context7, Firecrawl, Canva, fal/Magnific, PostHog/Mixpanel e Notion não usados; não foi confirmada conexão útil.

### Continuidade
- Adicionar teste integrado da alternância normal/reduzido durante cena Phaser ativa e após desmontagem, confirmando remoção do listener e restauração da escala.
- Auditar efeitos/tweens de outras cenas Phaser separadamente; esta entrega só controla o AnimationManager do palco da masmorra.


## Execução UI/UX — 22/12/2026: teclado e restauração de foco da Jornada (reaplicação com CI PT-BR)

### Base e auditoria remota
- Branch central encontrada: `features/automacaoIA`; a busca de branches pelo GitHub Connector retornou essa ref. O workflow do PR #53 fez checkout do merge `3c73dd5d521ad73712d6ae0fa5babaf8dd34c3a9`, juntando head `995a4c5ed70f81a1a78bb53f9e603414552edb80` à base `502190cf161daca19d4c7fbe2dd06cecda6579ce`.
- Arquivos lidos na central: `package.json`, `.github/workflows/validar.yml`, `ferramentas/navegador/capturarJornadasVisuais.mjs`, este histórico e `documentacao/historico/arte/ASSET_CREDITS.md`.
- A jornada captura login, criação fictícia, navegação, painel Jornada e Inventário em cinco viewports. A validação já fecha o diálogo pelo botão, mas faltava verificar Escape e foco restaurado em runtime.

### Falha CI comprovada e decisão
- Workflow 488, run `51030921957`, job `157554453916`, falhou no passo 5 “Verificar idioma das alterações e mensagens de commit” antes de testes, análise, tipos e build.
- Log literal: `Mensagem de commit fora do padrão em português: "testes visuais: validar Escape e retorno de foco na Jornada".`
- Correção: reaplicar a validação na branch nova com assunto de commit no padrão aceito pelo verificador (`teste:`), sem mexer no verificador nem relaxar política PT-BR.

### Pesquisa (22/12/2026)
- [Intopia — Accessibility Testing with Playwright](https://intopia.github.io/exercise/accessibility-testing-with-playwright.html): verificar foco entrando no diálogo e voltando ao acionador; consultado, sem código copiado.
- [Playwright — Accessibility Testing](https://playwright.dev/docs/next/accessibility-testing): combinar testes automáticos e avaliação manual; consultado, sem dependência adicionada.
- [Chrome Developers — Focus traps](https://developer.chrome.com/docs/lighthouse/accessibility/focus-traps/), [MDN Keyboard accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Understanding_WCAG/Keyboard) e [W3C WCAG 2.1 No Keyboard Trap](https://www.w3.org/WAI/WCAG21/Understanding/no-keyboard-trap): Escape/teclado e saída de contexto sem foco preso.
- [Kenney Castle Kit](https://kenney-assets.itch.io/castle-kit): Kenney, CC0 1.0, comercial, atribuição opcional; [Hexagon Kit](https://kenney-assets.itch.io/hexagon-kit), Kenney, CC0 1.0, comercial. Consultados e descartados porque diálogo e foco são interação sem necessidade de arte; não baixados nem integrados.
- GitHub Connector foi usado para leitura de branch, arquivos, PRs e logs CI. Figma/MagicPath/Context7/Firecrawl/Canva/analytics não foram usados; não havia necessidade demonstrada de prototipação ou nova dependência nesta correção de QA.

### Implementação e validação
- `ferramentas/navegador/capturarJornadasVisuais.mjs`: após fechar Jornada pelo botão, reabre, envia Escape, aguarda ocultação, verifica acionador visível e exige `document.activeElement` igual ao acionador. Falha com mensagem de diagnóstico caso o foco não retorne.
- Branch de trabalho: `features/validacao-foco-jornada-ptbr`, criada da ref central atual pelo GitHub Connector. Commit do roteiro confirmado: `eb05c6f218afec50d6b1b3283dd56e99087865de`.
- Teste local/Playwright, build, TypeScript, lint e inspeção visual não executados nesta sessão remota. O resultado da CI ainda não foi disparado/confirmado para esta branch.
- Tempo ativo de 40 minutos não é mensurável por este runtime; não alegado. Nenhuma alteração de gameplay, domínio, balanceamento ou save.

### Continuidade
- Confirmar CI da branch/PR, depois revisar os outros diálogos customizados para Escape e foco de retorno com evidência, sem duplicar a verificação da Jornada.


## Execução UI/UX — diálogo Jornada por teclado (22/12/2026)

### Base e auditoria
- Branch central obrigatória: `features/automacaoIA`; branch isolada criada por referência direta: `features/jornada-dialogo-teclado`.
- Inspecionados via GitHub Connector: `EstruturaDoJogo.tsx`, `package.json`, `ferramentas/navegador/capturarJornadasVisuais.mjs`, `documentacao/historico/interface/UI_UX_EVOLUTION.md` e `documentacao/historico/arte/ASSET_CREDITS.md`.
- A jornada de captura já abre o painel rápido Jornada, exige heading acessível e fecha por botão. O fluxo ainda não cobria Escape nem retorno de foco ao acionador.
- A estrutura do jogo mantém consultas rápidas em estado transitório, sem criar cópia da partida; a melhoria fica no roteiro Playwright, não toca gameplay nem persistência.

### Implementação
- `ferramentas/navegador/capturarJornadasVisuais.mjs`: depois do fechamento por botão, reabre Jornada, pressiona Escape, espera o diálogo ficar oculto e confirma que o foco retornou ao acionador `[data-meta-resumo]`. Falha explícita se o ciclo não ocorrer.
- A validação é executada no roteiro existente em seus cinco viewports (celular compacto/amplo, tablet retrato/paisagem e desktop) e nos contextos isolados por viewport.

### Pesquisa e escolhas
- [WAI-ARIA APG Dialog (Modal) Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/): foco dentro do modal, contenção de Tab, Escape e foco de retorno.
- [Intopia — Accessibility testing with Playwright](https://intopia.github.io/exercise/accessibility-testing-with-playwright.html): verificar foco inicial e retorno ao acionador.
- [Playwright Accessibility Testing](https://playwright.dev/docs/accessibility-testing): combinar teste automatizado e avaliação manual; teste de foco não substitui auditoria com leitor de tela.
- [Orange Accessibility Guidelines — Dialogs](https://a11y-guidelines.orange.com/en/articles/dialogs/1/): ressalta diferenças entre dialog nativo e modal customizado; validar comportamento real sem presumir que role/aria implementam interação.
- [Kenney Castle Kit](https://kenney-assets.itch.io/castle-kit), Kenney, CC0 1.0, comercial permitido; [Retro Medieval Kit](https://kenney-assets.itch.io/retro-medieval-kit), Kenney, CC0 1.0, comercial permitido. Consultados e descartados: teste de teclado/foco não exige arte nem recurso gráfico.
- GitHub Connector utilizado para leitura, branch e commit remoto. Figma, MagicPath, Context7, Firecrawl, Superpowers, Canva, fal/Magnific, Notion e analytics não foram usados; nenhuma integração útil confirmada ou necessidade de design/asset para este escopo de QA.

### Validação e limites
- GitHub Connector confirmou branch criada e commit do roteiro. Testes Playwright, Node/pnpm, build, TypeScript, lint, captura, inspeção visual, console/runtime e Android não executados neste ambiente remoto; CI/runtime ainda precisa executar o novo cenário.
- O teste é uma verificação funcional de teclado/foco em browser, não uma auditoria completa WCAG nem garantia de suporte a leitores de tela.
- Nenhum código externo, asset, fonte, sprite ou dependência foi integrado. Nenhuma alteração de domínio, combate, economia, progressão ou save.
- 40 minutos de atividade técnica não foram mensuráveis; não alego cumprimento.

### Continuidade
- Próxima melhoria: se a execução revelar falha, corrigir o componente PainelRapido para Escape/foco de retorno com testes unitários de ciclo de montagem/desmontagem e verificação de inert/scroll lock; em seguida, executar matriz Playwright e inspeção visual.


## Execução UI/UX — ciclo do diálogo Jornada (22/12/2026)

### Base e auditoria
- Branch central features/automacaoIA, HEAD confirmado por Compare: 502190cf161daca19d4c7fbe2dd06cecda6579ce; base/head idênticos.
- Lidos README, ESTADO-ATUAL.md, roteiro Playwright, docs UI/UX e créditos, EstruturaDoJogo.tsx. O roteiro cobre cinco viewports e sete estados; Jornada abre via [data-meta-resumo] e fecha por botão nomeado. Antes, aguardava heading/visibilidade e clicava sem confirmar o estado pós-fechamento.
- PR #51 já trabalha teclado na navegação; não alterei PRs de outros agentes. PRs abertos #43–#51 consultados ao vivo.

### Implementação
- Ferramentas/capturarJornadasVisuais.mjs: exige dialog visível, heading Jornada, botão Fechar Jornada visível e habilitado; após captura e clique, espera dialog oculto e confirma acionador original visível. Aplica a cada viewport.
- Erros discriminam controle desabilitado e diálogo que não desaparece. Sem mudanças em runtime, Phaser, gameplay, domínio, combate, economia, progressão ou saves.

### Pesquisa
- Playwright Accessibility Testing (docs oficiais), Playwright Input/Keyboard, Intopia Dialog focus, Apple HIG Designing for Games e Divine Rush mobile UI (31/10/2026) consultados em 22/12/2026.
- Kenney Castle Kit e Fantasy Town Kit pesquisados; autor Kenney, CC0 conforme catálogo. Não baixados/integrados: arte não agrega ao teste funcional do diálogo.
- GitHub Connector usado para leitura/escrita; Figma, MagicPath, Context7, Firecrawl, Canva, fal/Magnific, analytics e Notion não usados, conexão útil não confirmada.

### Validação e limites
- Confirmados: HEAD/base, branch criada sobre SHA central e gravação do script via GitHub Connector.
- Não executados: Node/pnpm, lint, TypeScript, testes, Playwright/Chromium, capturas, inspeção visual, Android/APK. CI precisa confirmar comportamento real.
- 40 minutos ativos não mensuráveis; não alegados.
- Continuidade: testar foco inicial/retorno ao acionador após inspecionar implementação real do componente de diálogo; não presumir focus trap/restore sem evidência.


## Execução UI/UX — auditoria de navegação por teclado nas jornadas (22/12/2026)

### Estado real e base
- Branch central `features/automacaoIA` existe; GitHub Compare confirmou igualdade com SHA `502190cf161daca19d4c7fbe2dd06cecda6579ce` (0 commits à frente/atrás). Branch de trabalho criada diretamente desse SHA: `features/auditoria-teclado-jornadas`.
- Arquivos consultados nessa base: `README.md`, `package.json`, `documentacao/implementacao/ESTADO-ATUAL.md`, `aplicativos/jogo/fonte/aplicativo/EstruturaDoJogo.tsx`, `aplicativos/jogo/fonte/compartilhado/estilos/mundo-vivo.css`, `aplicativos/jogo/fonte/funcionalidades/configuracoes/TelaDeConfiguracoes.tsx`, `TelaDeConfiguracoes.module.css`, `ferramentas/navegador/capturarJornadasVisuais.mjs`, `ferramentas/navegador/capturarInterfaceVisual.mjs`, `.github/workflows/validar.yml` e documentação de evolução/créditos.
- O roteiro Playwright já navega pelas sete jornadas em cinco viewports, em contexto isolado e com reduced motion. Ele detecta rolagem horizontal e erros de página/console, mas não verifica se a navegação principal pode ser percorrida por teclado nem se o foco tem indicador visual. A PR #43 adiciona métricas heurísticas de rótulos/alvos; #44 amplia viewports compactos; #45/#47 cobrem preferência de movimento. Esta melhoria complementa, não substitui, esses diagnósticos.

### Pesquisa e escolha
- [WCAG 2.2 — Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html): funcionamento por teclado sem exigir timing específico.
- [WCAG 2.2 — Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html): indicador visual de foco para componentes operáveis por teclado.
- [Playwright — Keyboard](https://playwright.dev/docs/api/class-keyboard): API de Tab e interação de teclado para testes de fluxo real.
- [Pixelore UI](https://github.com/dudusotero/pixelore): React game UI sob MIT e referência WCAG 2.2 AA; consultado, não incorporado (estética 8-bit e pacote externo desnecessários ao teste do Paralaxe).
- [Kenney Fantasy Town Kit](https://kenney.nl/assets/fantasy-town-kit): asset medieval do autor Kenney, catálogo e fonte descrevem CC0; pesquisado como candidato visual, não integrado porque o escopo é auditoria de acessibilidade e adicionar arte não melhoraria o fluxo testado.
- [Kenney Retro Medieval Kit](https://kenney-assets.itch.io/retro-medieval-kit): página do autor declara CC0 1.0 Universal, uso comercial permitido e atribuição opcional; modelos 3D descartados para uma validação DOM/teclado. Nenhum arquivo baixado.
- [Metaphor: ReFantazio UI interview — The Verge](https://www.theverge.com/games/636243/metaphor-refantazio-ui-menu-interview-koji-ise): referência editorial sobre identidade visual expressiva subordinada à clareza e iteração; inspiração, não código/asset reutilizado.

### Implementação
- `ferramentas/navegador/capturarJornadasVisuais.mjs`: nova verificação `validarAcessoPorTeclado` após a validação de navegação de cada viewport. Confere rótulos acessíveis explícitos dos quatro destinos, percorre o foco via Tab até 45 passos, exige que todos os destinos sejam alcançáveis e verifica indicador de foco CSS (outline visível). Erros produzem mensagens específicas para falha de nome, foco ou cobertura de destinos.
- A verificação integra o mesmo roteiro que inicia personagem de teste isolado e percorre Personagem, Atividades, Aventura, Cidade, Jornada e Inventário; não cria saves reais nem muda componentes de runtime.
- Nenhuma mudança em gameplay, domínio, economia, progressão, combate, persistência ou schema. Sem código/asset externo incorporado.

### Validação e limites
- Commit remoto da implementação confirmado pelo GitHub Connector: `22df39283a91837a79f45f8850a6b105baacec63`.
- O script e o workflow foram lidos estaticamente; Playwright, build, TypeScript, lint, testes, captura, inspeção visual e Android/APK não foram executados nesta sessão. A nova checagem depende de CI/runner com servidor Vite e Playwright disponíveis.
- O teste de outline pode sinalizar componentes que usam box-shadow/border em vez de outline; neste caso falhará explicitamente e exigirá ajuste do teste para o padrão real de foco, não uma falsa aprovação.
- Tempo ativo de 40 minutos não é mensurável com mecanismo confiável nesta execução; não alegado.
- GitHub Connector e pesquisa web pública usados. Context7, Figma, MagicPath, Canva, Firecrawl, fal/Magnific, Notion, PostHog/Mixpanel e Superpowers não foram usados; conexão útil não confirmada. Analytics não introduzido.

### Entrega e continuidade
- Branch de trabalho: `features/auditoria-teclado-jornadas`, base SHA `502190cf161daca19d4c7fbe2dd06cecda6579ce`.
- Validar CI e revisar manifesto Playwright: destinos de navegação alcançados por Tab, foco destacado, zero erros JS/console e zero rolagem horizontal nos cinco viewports e sete estados.
- Próxima melhoria de impacto: auditoria de teclado e retorno de foco em diálogos/painéis rápidos (Jornada, Inventário e modais de risco), incluindo Escape e ciclo de foco.


## Execução de 22/12/2026 — Preferência de movimento sincronizada com o sistema

### Base ao vivo e auditoria
- Branch central consultada: `features/automacaoIA`; HEAD inicial `502190cf161daca19d4c7fbe2dd06cecda6579ce` (commit de acessibilidade: preferência persistente de movimento reduzido).
- Últimos commits revisados: `f101cd53` responsividade compacta; `5ca3426` ponderação de raridade de pacotes; `5175ed05` integridade de plano persistido de incursão; `502190cf` preferência de movimento reduzido.
- Estrutura consultada: React 19 + TypeScript, CSS global Mundo Vivo + CSS Modules, Phaser 4.3, IndexedDB, telas lazy de personagem/aventura/cidade/atividades/configurações, monorepo pnpm; scripts `compilar`, `analisar`, `verificar:tipos`, `testar`, `verificar`, `validar:visual:jornadas`.
- Arquivos lidos: `Aplicativo.tsx`, `EstruturaDoJogo.tsx`, `principal.tsx`, `mundo-vivo.css`, tokens, tela de configurações, CSS e teste, hook de tema, docs de UI/UX, design system, créditos e matriz Playwright. Gameplay, save, navegação e Phaser não foram alterados.
- Falha UX identificada: CSS respeitava a preferência do sistema, mas o botão de configurações inicializava como “inativo” quando não havia valor salvo. A indicação podia contradizer a preferência ativa do SO e o estado não acompanhava alterações da configuração do sistema enquanto a tela permanecia aberta.

### Pesquisa e decisão
- [W3C WCAG 2.2 SCR40 — reduced motion via JavaScript](https://www.w3.org/WAI/WCAG22/Techniques/client-side-script/SCR40): usar `matchMedia` para detectar e reagir à preferência do usuário; técnica consultada em 22/12/2026.
- [W3C WCAG 2.2 C39 — reduced motion via CSS](https://www.w3.org/WAI/WCAG22/Techniques/css/C39.html): manter CSS media query como camada independente de proteção.
- [web.dev — Motion accessibility](https://web.dev/learn/accessibility/motion): oferecer opção explícita e acompanhar sem assumir preferência universal; consultado em 22/12/2026.
- [Playwright — Accessibility testing](https://playwright.dev/docs/accessibility-testing): testes automatizados são úteis, mas não substituem avaliação manual.
- Assets pesquisados: Kenney Retro Medieval Kit (CC0, comercial) https://kenney-assets.itch.io/retro-medieval-kit; Kenney Scribble Dungeons (CC0, comercial) https://kenney-assets.itch.io/scribble-dungeons; Dark Fantasy RPG Free Starter de ParkEusung (página declara CC0 1.0 comercial) https://parkeusung.itch.io/dark-fantasy-rpg-free-starter; Medieval Village de PtDesigns (CC0) https://ptdesigns.itch.io/medieval-village-pixel-art-props-tiles. Não baixados/integrados: a melhoria é de sincronização de preferência e não necessita arte.
- Sem código ou dependência externa copiada. O hook usa React, Storage e MediaQueryList nativos.

### Implementação
- Novo `aplicativos/jogo/fonte/hooks/usePreferenciaDeMovimentoReduzido.ts`: lê escolha explícita salva (`sim/nao`) com prioridade; sem escolha, usa `matchMedia('(prefers-reduced-motion: reduce)')`; falhas de localStorage não impedem fallback; listeners sincronizam mudanças do SO somente enquanto não houver escolha explícita; atualiza data attribute global; grava escolha manual com fallback em memória.
- `TelaDeConfiguracoes.tsx`: consome hook compartilhado, removendo leitura/escrita isolada e estado que divergia do sistema.
- Novo `usePreferenciaDeMovimentoReduzido.test.ts`: cobre preferência de sistema no primeiro uso, precedência de escolha salva, armazenamento bloqueado e valor inválido.
- Mantém CSS existente, controle `aria-pressed`, animações essenciais e estados de jogo; não toca save nem regra de gameplay.

### Validação e limitações
- Testes adicionados, mas não executados neste ambiente remoto. Build, TypeScript, lint, Vitest local, browser/Playwright, console, Android e inspeção visual permanecem pendentes.
- CI recente da branch central teve sucesso no workflow `Validar versão 0.1` para commit `502190cf`; é evidência da base, não da branch desta mudança.
- Duração ativa de 40 minutos não é mensurável neste runtime; não alego cumprimento.
- GitHub Connector usado para branch, leitura, commits, comparação e PR. Plugins de design/analytics/arte não utilizados: não confirmada conexão útil e não necessários ao escopo. Nenhum asset externo integrado.

### Continuidade
- CI/runner deve executar Vitest + TypeScript + build; testar alteração do setting OS enquanto Configurações está aberta, toggle manual que sobrevive a mudança do OS, reload e localStorage bloqueado.
- Fazer inspeção Playwright em desktop/mobile e confirmar que estado anunciado pelo botão acompanha CSS efetivo e que feedback não essencial fica reduzido.


### Correção de integração CI — verificador de idioma
- CI do PR #45 executou instalação de dependências e falhou antes dos testes/build: `verificarIdioma.mjs` rejeitou arquivos novos no diretório `hooks` por usar nome de pasta em inglês. Log confirmado no workflow run 50970222440 / job 157353532670.
- Movi hook e teste para `aplicativos/jogo/fonte/compartilhado/preferencias/preferenciaMovimentoReduzido.ts` e `preferenciaMovimentoReduzido.test.ts`, diretório e nomes coerentes com a regra PT-BR do repo; atualizei import e removi arquivos da pasta anterior.
- Correção enviada ao head do PR; CI reinicia. Não alego que o verificador passou até nova saída confirmar.


### Diagnóstico CI e correção — 22/12/2026
- Run GitHub Actions 50970346371 (job 157353929948) concluiu com falha em `pnpm verificar:tipos`; instalação, verificador de idioma, testes do verificador, cadência GIF e análise arquitetural/CSS passaram. Testes automatizados, créditos e build foram skipped por falha anterior.
- Log TypeScript confirmou em `TelaDeConfiguracoes.tsx`: TS2304 `useEffect` não encontrado; TS2304 `CHAVE_DA_PREFERENCIA_DE_MOVIMENTO` não encontrada; TS7006 `valor` implicitamente any; TS2345 setter do hook recebe boolean, não callback funcional.
- Corrigi o componente para confiar somente no hook: removi o efeito duplicado de persistência/atributo global (já gerido pelo hook), removi imports React não utilizados e passei o valor booleano explícito `!movimentoReduzido` ao setter.
- Commit de correção remoto confirmado: `99f0091dac5c7d355473c167efa8fb9ff44e95e9`. O novo CI ainda precisa executar; não declaro tipos/testes/build aprovados até resultado posterior.
- Pesquisa desta execução: [MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion), [web.dev accessibility/motion](https://web.dev/learn/accessibility/motion), [Motion useReducedMotion](https://motion.dev/docs/react-use-reduced-motion), [Mobile game UI trends](https://appfollow.io/blog/mobile-gaming-trends-2026), [2026 Game UI trends](https://www.wandr.studio/blog/game-ui-design-trends-2026). Assets CC0 Kenney Retro Medieval Kit e Hexagon Kit pesquisados; não integrados por não serem relevantes ao bug de acessibilidade.
- Pesquisa pública realizada em 22/12/2026. GitHub Connector usado para consultar arquivos, PR e logs e corrigir commit. Figma/MagicPath/Context7/Firecrawl/Canva/Magnific/fal/analytics/Notion não usados; conexão/necessidade não confirmada. Sem inspeção visual ou build local nesta execução.
- 40 minutos de trabalho ativo não mensuráveis por este runtime; não alego cumprimento.


## Execução UI/UX — corrigir bloqueio de idioma do PR de movimento reduzido (22/12/2026)

### Base e auditoria ao vivo
- Branch central `features/automacaoIA` localizada pelo GitHub Connector; SHA-base confirmado `502190cf161daca19d4c7fbe2dd06cecda6579ce`.
- PR #45 consultado ao vivo, aberto e não merged. Compare confirma 13 commits na branch, 0 atrás da base e diff de cinco arquivos: tela de Configurações, hook/teste da preferência, docs de evolução e créditos.
- Workflow run `50978130753` concluído com failure; job `157379460131`. Log: instalação congelada passou; etapa `Verificar idioma das alterações e mensagens de commit` falhou com mensagem exata `fix: corrigir integração da preferência de movimento reduzido`. Testes de idioma, análise, tipos, testes, créditos e build foram skipped após esse bloqueio.
- Branch original foi inspecionada como trabalho próprio de acessibilidade e permanece feature pertinente. Problema é metadado do commit, não código de runtime.

### Decisão e recuperação
- Reapliquei os cinco arquivos funcionais/documentais da feature sobre a branch central limpa, mantendo conteúdo e testes e usando commits em português. Isso elimina mensagens de commit inválidas no range novo; nenhuma mudança em gameplay, saves, regras, dependências ou assets.
- A preferência mantém escolha explícita `sim/nao` sobre o sistema; `matchMedia` como fallback inicial; sincronização do SO sem escolha explícita; fallback em memória se localStorage falhar; testes para os quatro cenários.
- CI novo precisa confirmar se os commits e o diff passam. Não declarar aprovação ainda.

### Pesquisa atual (22/12/2026)
- [MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion): preferência de sistema para reduzir movimento; consulta atual.
- [web.dev Motion Accessibility](https://web.dev/learn/accessibility/motion): orientação de animação acessível e preferência de movimento; consulta atual.
- [Motion useReducedMotion](https://motion.dev/docs/react-use-reduced-motion): referência React para reduzir motion; sem código copiado/dependência instalada.
- [Apple HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility): reduzir animação automática/repetitiva, zoom e escala; consulta atual.
- [Moveset — Accessible animation in React/Expo](https://moveset.dev/blog/reduced-motion-accessibility/), publicado recentemente: substituições calmas preservam feedback de estado; referência, não código reutilizado.
- [Pixelore](https://github.com/dudusotero/pixelore): design system React para jogos, inventário/HUD e reduced motion; pesquisado, sem integração por linguagem pixel incompatível e sem necessidade de nova dependência.
- Assets Kenney CC0 medieval/fantasy consultados; nenhum selecionado porque a feature é acessibilidade e recuperação de CI, não arte. Decisão registrada em `documentacao/historico/arte/ASSET_CREDITS.md`.

### Validação e limitações
- Confirmado: branch central presente; arquivos e diff remoto lidos; workflow/job e log de falha consultados; branch de recuperação criada a partir do SHA-base com implementação/teste/docs reaplicados. Não executado localmente: pnpm, TypeScript, testes, build, Playwright, inspeção visual, Android/APK. CI posterior é necessário.
- Duração de 40 minutos ativos não pode ser medida com confiabilidade nesta execução; não alego cumprimento.
- GitHub Connector usado explicitamente para branch, commits, arquivos, compare, PR e workflow logs. Web search público usado. Outros plugins de design/analytics/asset não confirmados como conectados e não usados.

### Continuidade
- CI completo deve validar idioma, tipos, testes e build; se idioma passar, resolver eventuais erros posteriores. Depois validar comportamento em navegador com mudança da preferência do SO, escolha manual, reload e storage bloqueado; testar cena Phaser/animações em mobile.


## Execução de 22/12/2026 — Preferência de movimento sincronizada com o sistema

### Base ao vivo e auditoria
- Branch central consultada: `features/automacaoIA`; HEAD inicial `502190cf161daca19d4c7fbe2dd06cecda6579ce` (commit de acessibilidade: preferência persistente de movimento reduzido).
- Últimos commits revisados: `f101cd53` responsividade compacta; `5ca3426` ponderação de raridade de pacotes; `5175ed05` integridade de plano persistido de incursão; `502190cf` preferência de movimento reduzido.
- Estrutura consultada: React 19 + TypeScript, CSS global Mundo Vivo + CSS Modules, Phaser 4.3, IndexedDB, telas lazy de personagem/aventura/cidade/atividades/configurações, monorepo pnpm; scripts `compilar`, `analisar`, `verificar:tipos`, `testar`, `verificar`, `validar:visual:jornadas`.
- Arquivos lidos: `Aplicativo.tsx`, `EstruturaDoJogo.tsx`, `principal.tsx`, `mundo-vivo.css`, tokens, tela de configurações, CSS e teste, hook de tema, docs de UI/UX, design system, créditos e matriz Playwright. Gameplay, save, navegação e Phaser não foram alterados.
- Falha UX identificada: CSS respeitava a preferência do sistema, mas o botão de configurações inicializava como “inativo” quando não havia valor salvo. A indicação podia contradizer a preferência ativa do SO e o estado não acompanhava alterações da configuração do sistema enquanto a tela permanecia aberta.

### Pesquisa e decisão
- [W3C WCAG 2.2 SCR40 — reduced motion via JavaScript](https://www.w3.org/WAI/WCAG22/Techniques/client-side-script/SCR40): usar `matchMedia` para detectar e reagir à preferência do usuário; técnica consultada em 22/12/2026.
- [W3C WCAG 2.2 C39 — reduced motion via CSS](https://www.w3.org/WAI/WCAG22/Techniques/css/C39.html): manter CSS media query como camada independente de proteção.
- [web.dev — Motion accessibility](https://web.dev/learn/accessibility/motion): oferecer opção explícita e acompanhar sem assumir preferência universal; consultado em 22/12/2026.
- [Playwright — Accessibility testing](https://playwright.dev/docs/accessibility-testing): testes automatizados são úteis, mas não substituem avaliação manual.
- Assets pesquisados: Kenney Retro Medieval Kit (CC0, comercial) https://kenney-assets.itch.io/retro-medieval-kit; Kenney Scribble Dungeons (CC0, comercial) https://kenney-assets.itch.io/scribble-dungeons; Dark Fantasy RPG Free Starter de ParkEusung (página declara CC0 1.0 comercial) https://parkeusung.itch.io/dark-fantasy-rpg-free-starter; Medieval Village de PtDesigns (CC0) https://ptdesigns.itch.io/medieval-village-pixel-art-props-tiles. Não baixados/integrados: a melhoria é de sincronização de preferência e não necessita arte.
- Sem código ou dependência externa copiada. O hook usa React, Storage e MediaQueryList nativos.

### Implementação
- Novo `aplicativos/jogo/fonte/hooks/usePreferenciaDeMovimentoReduzido.ts`: lê escolha explícita salva (`sim/nao`) com prioridade; sem escolha, usa `matchMedia('(prefers-reduced-motion: reduce)')`; falhas de localStorage não impedem fallback; listeners sincronizam mudanças do SO somente enquanto não houver escolha explícita; atualiza data attribute global; grava escolha manual com fallback em memória.
- `TelaDeConfiguracoes.tsx`: consome hook compartilhado, removendo leitura/escrita isolada e estado que divergia do sistema.
- Novo `usePreferenciaDeMovimentoReduzido.test.ts`: cobre preferência de sistema no primeiro uso, precedência de escolha salva, armazenamento bloqueado e valor inválido.
- Mantém CSS existente, controle `aria-pressed`, animações essenciais e estados de jogo; não toca save nem regra de gameplay.

### Validação e limitações
- Testes adicionados, mas não executados neste ambiente remoto. Build, TypeScript, lint, Vitest local, browser/Playwright, console, Android e inspeção visual permanecem pendentes.
- CI recente da branch central teve sucesso no workflow `Validar versão 0.1` para commit `502190cf`; é evidência da base, não da branch desta mudança.
- Duração ativa de 40 minutos não é mensurável neste runtime; não alego cumprimento.
- GitHub Connector usado para branch, leitura, commits, comparação e PR. Plugins de design/analytics/arte não utilizados: não confirmada conexão útil e não necessários ao escopo. Nenhum asset externo integrado.

### Continuidade
- CI/runner deve executar Vitest + TypeScript + build; testar alteração do setting OS enquanto Configurações está aberta, toggle manual que sobrevive a mudança do OS, reload e localStorage bloqueado.
- Fazer inspeção Playwright em desktop/mobile e confirmar que estado anunciado pelo botão acompanha CSS efetivo e que feedback não essencial fica reduzido.


### Correção de integração CI — verificador de idioma
- CI do PR #45 executou instalação de dependências e falhou antes dos testes/build: `verificarIdioma.mjs` rejeitou arquivos novos no diretório `hooks` por usar nome de pasta em inglês. Log confirmado no workflow run 50970222440 / job 157353532670.
- Movi hook e teste para `aplicativos/jogo/fonte/compartilhado/preferencias/preferenciaMovimentoReduzido.ts` e `preferenciaMovimentoReduzido.test.ts`, diretório e nomes coerentes com a regra PT-BR do repo; atualizei import e removi arquivos da pasta anterior.
- Correção enviada ao head do PR; CI reinicia. Não alego que o verificador passou até nova saída confirmar.


### Diagnóstico CI e correção — 22/12/2026
- Run GitHub Actions 50970346371 (job 157353929948) concluiu com falha em `pnpm verificar:tipos`; instalação, verificador de idioma, testes do verificador, cadência GIF e análise arquitetural/CSS passaram. Testes automatizados, créditos e build foram skipped por falha anterior.
- Log TypeScript confirmou em `TelaDeConfiguracoes.tsx`: TS2304 `useEffect` não encontrado; TS2304 `CHAVE_DA_PREFERENCIA_DE_MOVIMENTO` não encontrada; TS7006 `valor` implicitamente any; TS2345 setter do hook recebe boolean, não callback funcional.
- Corrigi o componente para confiar somente no hook: removi o efeito duplicado de persistência/atributo global (já gerido pelo hook), removi imports React não utilizados e passei o valor booleano explícito `!movimentoReduzido` ao setter.
- Commit de correção remoto confirmado: `99f0091dac5c7d355473c167efa8fb9ff44e95e9`. O novo CI ainda precisa executar; não declaro tipos/testes/build aprovados até resultado posterior.
- Pesquisa desta execução: [MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion), [web.dev accessibility/motion](https://web.dev/learn/accessibility/motion), [Motion useReducedMotion](https://motion.dev/docs/react-use-reduced-motion), [Mobile game UI trends](https://appfollow.io/blog/mobile-gaming-trends-2026), [2026 Game UI trends](https://www.wandr.studio/blog/game-ui-design-trends-2026). Assets CC0 Kenney Retro Medieval Kit e Hexagon Kit pesquisados; não integrados por não serem relevantes ao bug de acessibilidade.
- Pesquisa pública realizada em 22/12/2026. GitHub Connector usado para consultar arquivos, PR e logs e corrigir commit. Figma/MagicPath/Context7/Firecrawl/Canva/Magnific/fal/analytics/Notion não usados; conexão/necessidade não confirmada. Sem inspeção visual ou build local nesta execução.
- 40 minutos de trabalho ativo não mensuráveis por este runtime; não alego cumprimento.


## Execução de 22/12/2026 — cobertura visual de celulares compactos

### Base viva e auditoria
- Branch central confirmada pelo GitHub Connector: `features/automacaoIA`; comparação de refs retornou `identical` com `502190cf161daca19d4c7fbe2dd06cecda6579ce` (0 ahead/behind). Branch criada diretamente desse SHA: `features/jornadas-compactas-mobile`.
- Arquivos lidos na central: `README.md`, `package.json`, `documentacao/historico/interface/UI_UX_EVOLUTION.md`, `documentacao/historico/interface/UI_REDESIGN.md`, `documentacao/design-system/DESIGN_SYSTEM.md`, `documentacao/historico/arte/ASSET_CREDITS.md`, `documentacao/implementacao/CAPTURAS-VISUAIS-PLAYWRIGHT.md`, `ferramentas/navegador/capturarJornadasVisuais.mjs`. O README descreve React/Vite, pacotes domínio/conteúdo/persistência/interface, IndexedDB e scripts `pnpm verificar`, `pnpm compilar`, `pnpm validar:visual:jornadas`.
- A captura existente cobria 390×844, 430×932, dois tablets e 1440×900; em 7 jornadas totalizava 35 imagens. A jornada usa navegador real, contexto isolado por viewport, criação de personagem fictício e asserts de navegação/dock/rolagem horizontal. Os dispositivos de 320×568 e 360×640 estavam ausentes.
- Inventário antigo consultado em caminhos esperados foi 404 nesta branch; não usei nomes antigos de componentes como base de implementação.

### Pesquisa atual e decisões
- [Playwright Accessibility Testing](https://playwright.dev/docs/accessibility-testing), documentação consultada em 22/12/2026: recomenda automatização complementar e ressalta que scanners não substituem avaliação manual. A feature amplia matriz de renderização responsiva, não declara acessibilidade conformada.
- [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines), consultadas em 22/12/2026: operação por teclado, foco visível e hit targets mobile de 44px; referência para futura inspeção dos estados reais.
- [W3C Mobile Accessibility Mapping](https://www.w3.org/TR/mobile-accessibility-mapping/): acessibilidade mobile considera navegação, gestos, orientação e consistência; reforça não depender de gestos complexos.
- [Kenney Platformer Pack Medieval](https://gdevelop.io/asset-store/free/kenney-platformer-pack-medieval): página lista Kenney e CC0; sprite pack não foi incorporado porque a mudança é de cobertura de QA, não de renderização de arte. Nenhum arquivo foi baixado.
- Pesquisa open-source/teste: Playwright já é o pipeline documentado; nenhuma dependência nova foi necessária. GitHub Connector foi usado para confirmar branch/commit, ler arquivos, criar branch e persistir commits. Context7, Figma, MagicPath, Firecrawl, Canva, fal/Magnific, PostHog/Mixpanel, Notion e Superpowers não foram usados; conexão/necessidade útil não foi confirmada.

### Implementação
- `ferramentas/navegador/capturarJornadasVisuais.mjs`: adiciona viewports reais de 320×568 e 360×640, ambos mobile/touch. A execução passa de 5 para 7 viewports e de 35 para 49 capturas esperadas (7 estados × 7 tamanhos).
- `documentacao/implementacao/CAPTURAS-VISUAIS-PLAYWRIGHT.md`: atualiza matriz, total de evidências e motivo de inclusão dos tamanhos compactos.
- `documentacao/historico/arte/ASSET_CREDITS.md`: registra pesquisa, licenças/candidatos descartados e ausência de incorporação.
- Escopo de ferramenta e documentação; nenhuma mecânica, regra, economia, combate, save ou código da UI runtime foi alterado.

### Validação e limites
- Confirmado remotamente: criação da branch e dois commits GitHub sequenciais; diff base central permanece apenas nesta branch de trabalho.
- Não executados nesta sessão remota: pnpm install, análise, TypeScript, testes, build, Playwright/Chromium, capturas, inspeção visual, Android/APK ou runtime. Portanto, o comportamento de layout em 320×568 e 360×640 ainda depende de execução do workflow. CI/status não foi confirmado como sucesso.
- O tempo ativo de 40 minutos não é mensurável por esta ferramenta; não alego cumprimento.
- Plugins e pesquisa são referências de processo, não evidência de conformidade. O novo tamanho de tela pode revelar regressões existentes; a captura deve ser executada e os achados corrigidos numa próxima etapa.

### Entrega
- Base: `features/automacaoIA` @ `502190cf161daca19d4c7fbe2dd06cecda6579ce`.
- Branch: `features/jornadas-compactas-mobile`.
- Commits: `0fcdd8fae9da31f786c87044c3b7dcc481410c29` (matriz) e `3594bbe36f9df2068b231716fb89cf33ade298c3` (documentação).
- Próxima melhoria: executar captura 49/49, analisar clipping e dock em 320×568, adicionar verificações de foco/teclado e corrigir defeitos reproduzidos sem mexer em gameplay.


## Execução UI/UX — diagnóstico de acessibilidade das jornadas (21/12/2026)

### Base real consultada antes do trabalho
- Branch central encontrada pelo conector GitHub: `features/automacaoIA`.
- Último commit retornado na busca do repositório: `018e1733332126cbe702d2d580ca733479902247` — `teste: corrigir seletor de rotas do playthrough da masmorra` (20/12/2026). A busca de commits é por repositório, não prova por si só que esse SHA é o HEAD da branch.
- Arquivos lidos na ref central: `README.md`, `documentacao/historico/interface/UI_UX_EVOLUTION.md`, `documentacao/historico/arte/ASSET_CREDITS.md`, `EstruturaDoJogo.tsx`, `mundo-vivo.css`, `package.json`, `aplicativos/jogo/package.json`, `.github/workflows/validar.yml`, `ferramentas/navegador/capturarJornadasVisuais.mjs` e `features/navegacao/modosDeLargura.ts`.
- O pipeline existente já captura 35 estados (7 jornadas × 5 viewports), usa contexto de navegador isolado, reduz movimento, registra erros de console/runtime e detecta overflow horizontal; não tinha diagnóstico explícito de nomes acessíveis ou dimensões de hit target por controle.
- Branch de trabalho criada via conector: `features/jornadas-ux-a11y-diagnostics`, a partir da ref central.

### Pesquisa e decisões
- [W3C WCAG 2.2 — Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html): critério AA 2.5.8 usa alvo de 24 × 24 CSS px ou exceções; referência normativa, não implica que todos os controles precisem medir 44 px.
- [W3C WCAG 2.2 — Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced): 44 × 44 CSS px como critério AAA; usado como métrica de conforto touch do projeto, não como falha normativa automática.
- [W3C WAI — CSS C39: prefers-reduced-motion](https://www.w3.org/WAI/WCAG22/Techniques/css/C39): confirma uso da preferência do sistema para reduzir movimento não essencial.
- [MDN — Media queries for accessibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Using_for_accessibility) (consultado em 21/12/2026): exemplos de redução de animação e implicações para acessibilidade/desempenho.
- [Kenney Hexagon Kit](https://kenney-assets.itch.io/hexagon-kit) e [Retro Medieval Kit](https://kenney-assets.itch.io/retro-medieval-kit): páginas originais declaram CC0 1.0 e uso comercial; kits 3D/modelos, não úteis ao diagnóstico DOM/React, portanto não baixados nem integrados.
- Não foi copiado código de terceiros nem adicionada dependência. GitHub Connector foi usado para leitura e gravação. Web search público foi usado; Context7/Figma/MagicPath/Firecrawl/Canva/Magnific/fal/PostHog/Mixpanel/Notion não foram usados, pois não foi confirmada conexão útil nesta execução.

### Implementação
- `ferramentas/navegador/capturarJornadasVisuais.mjs`: cada screenshot agora inclui uma auditoria DOM de controles visíveis (botões, links, campos, controles ARIA e elementos tabindex), medindo dimensões, presença de nome/rotulagem básica, contagem de alvos menores que 44 CSS px e estado `prefers-reduced-motion`.
- O manifesto de cada jornada inclui os dados detalhados; diagnóstico resumido registra totais por viewport/estado.
- Os resultados são métricas de triagem, não conformidade automática WCAG: a detecção de nome é heurística, 44 px é referência de conforto/AAA, e não se verifica contraste nem árvore acessível completa. O foco visível é apenas registrado se já estiver no estado :focus-visible durante a captura, não é teste completo de teclado.
- Nenhuma alteração no jogo, gameplay, save, domínio, economia, navegação real ou assets.

### Validação e limitações
- Confirmado pelo GitHub Connector: branch criada e commit remoto do script `ea19f3d5f0c327cc280e1910494c57b8d866359c`.
- Não executados nesta sessão: Node syntax check, Playwright, Vite preview, build, TypeScript, oxlint, Vitest, capturas, APK ou inspeção visual de navegador. O runtime atual permite editar/consultar GitHub, não executar o projeto local; portanto a alteração requer CI/execução real antes de ser considerada validada.
- A duração de 40 minutos ativos não é mensurável neste runtime; não afirmo cumprimento.

### Continuidade
- Próxima etapa de alto impacto: executar o relatório em cinco viewports e integrar axe-core ou uma verificação equivalente licenciada MIT, com fluxo real de teclado/foco e triagem dos controles abaixo de 44 px; corrigir no UI somente achados reproduzidos e confirmar via Playwright/CI.
