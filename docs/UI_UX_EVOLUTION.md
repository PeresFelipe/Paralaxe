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


## Execução — 21/12/2026: leitura do HUD e safe area mobile

### Base e auditoria
- Branch central consultada: `features/automacaoIA`; branch isolada criada a partir do ref central atual via GitHub Connector. README descreve React em `aplicativos/jogo/fonte`, domínio/persistência separados e validação por pnpm.
- Arquivos lidos: `mundo-vivo.css`, `Aplicativo.tsx`, `package.json`, `docs/UX-GDD.md`, `docs/ASSET_CREDITS.md`, `docs/DESIGN_SYSTEM.md`, `docs/UI_REDESIGN.md` e guia de capturas Playwright.
- O shell usa rail desktop e dock inferior mobile de quatro destinos. A regra mobile já tinha min-height de 48px; o HUD reduz dados auxiliares em telas estreitas e a navegação fixa precisava respeitar safe-area e foco durante rolagem.

### Pesquisa e decisões
- Apple HIG Designing for Games (consultada em 21/12/2026): menus responsivos a aspect ratio, texto legível e controles de toque adequados. https://developer.apple.com/design/human-interface-guidelines/designing-for-games/
- MDN Mobile accessibility checklist (consultada em 21/12/2026): contraste WCAG AA, foco lógico e controles acionáveis. https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Mobile_accessibility_checklist
- Vercel Web Interface Guidelines (consultada em 21/12/2026): foco visível e alvos mobile ≥44px. https://vercel.com/design/guidelines
- Kenney Fantasy UI Borders CC0 1.0 comercial avaliado, não integrado por ser kit 9-slice de outra linguagem visual e não resolver a melhoria de HUD. https://kenney-assets.itch.io/fantasy-ui-borders
- Kenney All-in-1 CC0 1.0 comercial consultado; sem importar bundle grande sem seleção de arquivos. https://kenney.itch.io/kenney-game-assets
- Nenhum código ou asset externo foi incorporado. Context7, Figma, MagicPath, Firecrawl, Canva, fal/Magnific, PostHog/Mixpanel e Notion não foram usados: não houve integração confirmada ou necessidade comprovada nesta mudança. GitHub Connector foi usado para leitura e escrita remota.

### Implementação
- `aplicativos/jogo/fonte/mundo-vivo.css`: scroll-padding para HUD/dock fixos, padding inferior usando `env(safe-area-inset-bottom)`, foco visível com contorno reforçado no dock, touch-action para ações mobile, valores tabulares com quebra segura e espaçamento refinado em largura ≤390px.
- Preserva callbacks, estado, navegação, recursos, tema e gameplay. Nenhum domínio, save, economia ou persistência alterado.

### Validação e limites
- CSS e componentes/documentação foram lidos via GitHub Connector antes da edição; gravação remota retornou commit confirmado.
- Build, TypeScript, lint, Vitest, Playwright/capturas, inspeção visual de navegador, Android/APK e CI não foram executados neste runtime remoto. Requerem runner ou ambiente local; não alegar aprovação.
- 40 minutos de duração ativa não são mensuráveis pelo conector; não alegados.

### Continuidade
- Próxima melhoria: inspeção das 35 capturas Playwright em 5 viewports, comparando HUD/dock, clipping, foco e safe-area; corrigir regressões reais e executar workflow de validação.
