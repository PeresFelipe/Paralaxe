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


## Execução de 21/12/2026 — Dock mobile e safe area

### Estado-base e auditoria
- Branch central consultada: `features/automacaoIA`; branch de trabalho criada a partir dela: `features/mobile-dock-safe-area`.
- A branch central existe e o conteúdo remoto atual foi lido via GitHub Connector antes da criação da branch: `README.md`, `package.json`, `Aplicativo.tsx`, `mundo-vivo.css`, `tokens.css`, `UI_REDESIGN.md`, `DESIGN_SYSTEM.md`, `ASSET_CREDITS.md` e este histórico.
- O shell mantém navegação lateral no desktop e dock de quatro destinos fixo no mobile (breakpoint 760px). A regra já protege altura de toque com `min-height: max(48px, token)`, porém o dock inferior só usava padding tokenizado, sem somar a safe area inferior dos aparelhos com home indicator/gestos.
- O conector confirmou a branch e commits recentes do repo, mas a ferramenta de busca de commits não expôs diretamente o SHA tip do ref central; o SHA exato do HEAD inicial fica não confirmado nesta execução.

### Pesquisa e decisões
- Pesquisa atual sobre mobile thumb-first, acessibilidade, feedback de jogo e UI diegética; links e decisões/descartes estão em `docs/ASSET_CREDITS.md`.
- Não foram adicionados componentes genéricos, bibliotecas de animação ou arte: a correção é estrutural e aproveita o shell já existente.

### Implementação
- `aplicativos/jogo/fonte/mundo-vivo.css`: o dock fixo mobile soma `env(safe-area-inset-bottom, 0px)` ao padding inferior, mantendo o espaçamento original e evitando que navegação fique colada/oculta pela área de gesto do sistema.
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
