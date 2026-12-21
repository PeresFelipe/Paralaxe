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
