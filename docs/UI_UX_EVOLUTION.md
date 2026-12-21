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


## Execução de 21/12/2026 — alvos de toque e foco nas escolhas de gameplay

### Base e auditoria
- Branch central solicitada: `features/automacaoIA`; branch de trabalho criada com base na ref remota pelo GitHub Connector.
- Commit de UI previamente documentado e inspecionado: `1f3a62fce8c9c8216e6db200e70768d3dd7ba040` (hit area do HUD, diff confirmado pelo fetch_commit). A API de branches retornou o nome da branch central, mas não forneceu SHA de HEAD; este SHA é evidência de commit existente, não declaração independente de HEAD.
- Consultados `mundo-vivo.css`, `Aplicativo.tsx`, `package.json`, `docs/ASSET_CREDITS.md`, `docs/DESIGN_SYSTEM.md` e workflow `.github/workflows/validar.yml`.
- Aplicação React 19 + TypeScript, Phaser 4, persistência local; telas incluem seleção/criação de personagem e shell Mundo Vivo. CSS existente já adapta layouts abaixo de 760 e 390 px.
- Fluxos de equipamento, preparação e escolhas de criação usam classes existentes; a melhoria fica em CSS e não intercepta eventos nem muda dados.

### Pesquisa e decisão
- [W3C WCAG 2.2 — Target Size Enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced): 44 CSS px como alvo recomendado para interação touch ampliada.
- [Block UI (GitHub)](https://github.com/malilion/BlockUI): React/TypeScript, MIT declarada na origem; inventário navegável por teclado, focus rings, reduced motion e mobile hotbar como padrões estudados. Não incorporado: estética pixel/crafting não corresponde à identidade medieval pintada do Paralaxe e o pacote não está publicado no npm conforme README.
- [Phaser PixUI (GitHub)](https://github.com/skhoroshavin/phaser-pixui): código MIT; exemplo documenta arte de terceiros com licença comercial e exceção específica, além de fontes CC0. Não importar exemplo/arte sem obter e cumprir licença própria.
- Nenhum asset/código/dependência externo incorporado; CSS local mantém design fantasy e tokens existentes.

### Implementação
- `aplicativos/jogo/fonte/mundo-vivo.css`: reforço mínimo de 44px nos controles de cartões de item, equipamento, preparação e escolha; `touch-action: manipulation`; foco `:focus-visible` de 2px com offset e scroll margin; seleção focada ganha contorno duplo; reduced motion evita transição adicional.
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
