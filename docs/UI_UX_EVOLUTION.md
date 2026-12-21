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
- `aplicativos/jogo/fonte/Aplicativo.tsx`: stepper tornou-se `<ol>` semântica; cada item expõe o nome da etapa e o item atual recebe `aria-current="step"`. A numeração continua derivada de `criacaoPasso`.
- `aplicativos/jogo/fonte/mundo-vivo.css`: mantém círculos e paleta, remove marcadores de lista e destaca a etapa corrente com outline usando token de foco existente.
- Nenhuma alteração em domínio, criação de personagem, classe, presentes, save, persistência ou gameplay.

### Validação e limitações
- JSX/CSS substituídos por correspondência exata de trechos lidos; ambas as correspondências foram verificadas antes da atualização.
- Build Vite/TypeScript, oxlint, Vitest, verificadores de arquitetura/idioma/créditos, Playwright/capturas, runtime, viewports e APK não executados; sem CI confirmado neste ciclo.
- 40 minutos de trabalho técnico ativo não são mensuráveis neste runtime; não alego cumprimento.

### Continuidade
- Próxima melhoria: testes de acessibilidade e teclado no assistente, validar focus management ao voltar etapas e capturar mobile/desktop.
