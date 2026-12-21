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

