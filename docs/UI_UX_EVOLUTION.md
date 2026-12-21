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
