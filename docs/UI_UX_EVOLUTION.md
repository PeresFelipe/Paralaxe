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


## Execução adicional — acessibilidade em cores forçadas (21/12/2026)

### Base lida antes do trabalho
- Branch central: `features/automacaoIA`, HEAD `81c50f73215df0f0a09fc45002d9c2edfa66277b` (commit inicial de registro evolutivo). A branch foi confirmada ao vivo no GitHub; commits recentes e diretório de código/documentação consultados.
- CSS central `aplicativos/jogo/fonte/mundo-vivo.css`, `Aplicativo.tsx`, `package.json`, `docs/DESIGN_SYSTEM.md`, `docs/UI_REDESIGN.md`, `docs/ASSET_CREDITS.md` revisados. Já existiam foco visível e um bloco parcial `forced-colors`; a melhoria amplia sua cobertura sem duplicar os estilos anteriores.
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
