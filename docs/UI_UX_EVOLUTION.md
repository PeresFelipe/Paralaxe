# Evolução contínua de UI/UX — Paralaxe

## Execução de 21/12/2026

### Estado inicial
- Branch auditada: `AQUI2` (sem troca de branch).
- Commit inicial: `1f3a62fce8c9c8216e6db200e70768d3dd7ba040` — `ui: ampliar hit area dos controles de ícone no HUD`.
- Código consultado na fonte remota atual do GitHub: `mundo-vivo.css`, `Aplicativo.tsx`, `package.json`, `docs/ASSET_CREDITS.md`, `docs/UI_REDESIGN.md`, `docs/DESIGN_SYSTEM.md` e workflow de validação.
- A UI Mundo Vivo tem shell adaptativo com navegação lateral em desktop e dock fixo com quatro opções em mobile. A regra de CSS mobile define altura do dock por token; há risco de um token abaixo do alvo de toque recomendado em dispositivos compactos.

### Pesquisa
- [W3C WCAG 2.2 — Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced): referência de alvos de 44 × 44 CSS px para facilitar acionamento touch.
- [Kenney Game Assets All-in-1](https://kenney.itch.io/kenney-game-assets): pacote CC0 1.0 com grande coleção e uso comercial declarado; reservado para seleção de assets específicos em ciclos futuros, sem importar bundle indiscriminadamente.
- [Lucide / lucide-react](https://github.com/lucide-icons/lucide): ícones SVG/React sob licença ISC; pesquisado, mas não adicionado porque a UI já tem catálogo e não foi encontrada necessidade que justificasse uma dependência.
- Sem código ou assets de terceiros incorporados nesta execução. Fontes e decisões registradas em `docs/ASSET_CREDITS.md`.

### Implementação
- `aplicativos/jogo/fonte/mundo-vivo.css`: no breakpoint mobile, dock de navegação agora usa `min-height: max(48px, token)` para cada botão, garantindo altura de toque mínima mesmo se o token do design system vier menor. Mantém token como valor preferido quando este é maior.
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
- `aplicativos/jogo/fonte/mundo-vivo.css`: padding inferior do shell mobile soma o espaçamento já existente e safe area.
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
