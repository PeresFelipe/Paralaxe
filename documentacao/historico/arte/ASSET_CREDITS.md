# Créditos de assets — UI Mundo Vivo

Revisão: 20/12/2026 · Branch `AQUI2`

## Asset autoral incluído

| Recurso | Autor | Licença/origem | Caminho | Modificações e atribuição |
|---|---|---|---|---|
| Vale da Cidade Livre — panorama vetorial | Projeto Paralaxe | Produção original do projeto; sem arte/código de terceiros | `documentacao/arte-cidade/pinturas-antigas/vale-paralaxe-viva.svg` | SVG desenhado para a UI Mundo Vivo; muralhas, casas, ponte, rio, vegetação, lanternas e habitantes estilizados. Crédito no catálogo e em `CREDITOS.md`. |

## Recursos locais preservados

| Recurso | Autor/origem | Licença registrada | Uso |
|---|---|---|---|
| Antiquity Print | SciGho | CC BY 4.0; © 2021 SciGho | Marca; arquivo e aviso preservados. |
| Jersey 15 | The Soft Type Project Authors | SIL Open Font License 1.1 | Títulos das telas e painéis; recorte latino WOFF2 do Fontsource, sem alterações; licença em `/fontes/jersey-15-LICENSE.txt`. |
| Shikashi's Fantasy Icons Pack | Matt Firth (shikashipx); aviso v2 também menciona game-icons.net | CC BY 4.0 no pack; CC BY 3.0 citado para desenhos-base no aviso v2 | Ícones existentes; nenhum recorte novo nesta branch. |
| Dark Ages UI | Hypnobius | Licença própria do autor, preservada no arquivo local | Molduras já distribuídas; nenhum recorte novo nesta branch. |
| Cenas, retratos e animações de atividades | Projeto Paralaxe | Produção visual do projeto, conforme aviso original | Reutilizados nas telas contextuais existentes. |

## Pesquisa de candidatos não incorporados

- Kenney — Tiny Dungeon: o autor identifica CC0 1.0 e uso comercial permitido. Foi avaliado, mas a linguagem pixel-art não se alinha à arte atual; nenhum arquivo foi copiado.
- Universal Indie UI Kit — Fantasy RPG: distribuição identificada como CC0; não incorporado por volume de arquivos e diferença de linguagem visual.
- Nenhum código externo ou dependência nova foi incorporado.

Cada arquivo mantém seus termos individuais; este documento não substitui os avisos e licenças originais.


## Pacotes pesquisados e não incorporados

- [Kenney — Tiny Dungeon](https://kenney-assets.itch.io/tiny-dungeon): página do autor declara CC0 1.0; [texto da licença CC0](https://creativecommons.org/publicdomain/zero/1.0/). Rejeitado para esta interface por linguagem pixel-art distinta; nenhum arquivo foi baixado/copied.
- [Universal Indie UI Kit — Fantasy RPG](https://immortalblizz.itch.io/fantasy-rpg-assets): a página do pacote informa CC0; não incorporado porque o conjunto visual e seu volume não acrescentavam valor suficiente à nova arte vetorial.

## Código aberto pesquisado e decisão de uso

| Projeto | Licença indicada na origem | Decisão |
|---|---|---|
| [crystal-menu-ui](https://github.com/zq52xy/crystal-menu-ui) | MIT | Sem cópia; API e linguagem visual focam HUD glass de JRPG. |
| [ciefa/idle-game-template](https://github.com/ciefa/idle-game-template) | MIT | Crédito de adaptação anterior já existente no repositório; nenhuma nova cópia. |
| [OpenIdle-Engine](https://github.com/simonfruehauf/OpenIdle-Engine) | MIT | Somente referência; não usar uma engine paralela sobre o domínio próprio do Paralaxe. |

A ausência de incorporação é intencional: a cena SVG nova foi criada para o Paralaxe e os componentes existentes foram reestilizados sem introduzir pacotes com licenças ou assets desnecessários.


## Pesquisa adicional — 21/12/2026

- [Kenney Game Assets All-in-1](https://kenney.itch.io/kenney-game-assets): pacote com mais de 60 mil recursos; página do autor informa CC0 1.0, uso comercial sem atribuição e formatos variados. Candidato para futuras necessidades de arte/props, mas não integrado nesta execução porque adicionar um bundle grande sem selecionar arquivos específicos aumentaria o peso e não resolveria a melhoria de acessibilidade aplicada. Confirmar o aviso/licença do arquivo individual antes de importar.
- [Lucide / lucide-react](https://github.com/lucide-icons/lucide): biblioteca de ícones SVG e pacote React; fonte oficial declara licença ISC, compatível com uso comercial conforme os termos e aviso de copyright. Avaliado como possível referência, sem integração: o projeto já mantém ícones e catálogo próprios, e nenhuma lacuna visual identificada exigiu uma dependência adicional.
- [W3C WAI — WCAG 2.2 Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced): orientação de alvo mínimo de 44 × 44 CSS px (critério AAA). Aplicada como referência de usabilidade para dock touch, sem incorporação de código/asset externo.

Nenhum novo código de terceiros ou arquivo de arte foi integrado nesta execução; as referências foram documentadas e descartadas/retidas para oportunidades futuras.

## Pesquisa e créditos — 21/12/2026 (inventário mobile)

- [Mekai UI](https://ui.mekaigames.com/get-started/introduction): documentação declara 53 componentes gratuitos MIT, incluindo controles animados de jogo; pesquisado, sem código copiado.
- [Block UI](https://github.com/malilion/BlockUI): README declara MIT para componentes e arte original; pesquisado, sem integração por incompatibilidade pixel/block com a direção fantasy medieval do Paralaxe e por pacote npm ainda não publicado segundo a fonte consultada.
- [React Bits](https://www.reactbits.dev/get-started/introduction): licença informada MIT + Commons Clause; pesquisado, sem integração, pois animações não resolvem overflow e a licença restringe redistribuição dos componentes.
- [W3C WCAG 2.2 Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced): referência de acessibilidade, não asset/código reutilizado.
- Nenhuma arte, ícone, fonte, textura, sprite ou código de terceiros foi incorporado nesta execução. O inventário continua usando assets e tokens locais existentes; não há crédito adicional de arquivo.
- GitHub Connector foi utilizado para inspecionar/gravar o repositório. Context7, Figma, MagicPath, Canva, Firecrawl, fal/Magnific, Notion e PostHog/Mixpanel não foram utilizados; conexão útil não confirmada nesta execução.


## Pesquisa adicional — 21/12/2026 (anúncio acessível do inventário)

- [Block UI — malilion](https://github.com/malilion/BlockUI): README e licença MIT consultados; componentes React/TypeScript e arte original; não copiado por linguagem block/pixel distinta.
- [React + PixiJS RPG UI Kit](https://github.com/CesarAugustoAndrade/ui-pixi-rpg): overlay React/TS, HUD/inventory/dialog e arquitetura store/event bridge; não integrado, sem necessidade para live status nativo.
- [RPG-Inventory-UI — PichotM](https://github.com/PichotM/RPG-Inventory-UI): repo arquivado, GPL-3.0 identificada; descartado por licença copyleft e idade.
- [Divine Rush Mobile Game UI](https://www.danielboeppler.com/blog/divine-rush-mobile-game-ui-design-system), publicado em 31/10/2026: referência de inventário responsivo, inspeção e ação contextual; artigo, não código/asset reutilizado.
- Nenhum código, imagem, fonte, sprite, textura ou dependência de terceiros foi integrado nesta execução. O novo estado informativo usa JSX e CSS existentes do projeto.



## Pesquisa de UI/UX — 21/12/2026 (feedback de capacidade)

| Fonte | Autor/licença anunciada na origem | Pesquisa/decisão | Integração |
|---|---|---|---|
| [Block UI](https://github.com/malilion/BlockUI) | Projeto malilion; README anuncia MIT e arte original | Referência React/TS para inventário e feedback de estado; estilo pixel/crafting não combina integralmente com Paralaxe | Nenhum código/asset copiado |
| [React + PixiJS RPG UI Kit](https://github.com/CesarAugustoAndrade/ui-pixi-rpg) | Licença não assumida sem inspeção completa de LICENSE neste ciclo | Arquitetura overlay e HUD/inventory pesquisada; não é necessário adicionar Zustand/Motion ou bridge | Nenhuma integração; licença não tratada como autorização |
| [Fantasy Pixel UI - 500](https://riclmbr.itch.io/fantasy-pixel-ui-500-rpg-pixel-art-ui-elements) | Página anuncia CC0 | Pacote amplo de UI fantasy; descartado por pixel art e escopo gráfico sem necessidade | Não baixado/integrado |
| [Universal Indie UI Kit - Fantasy](https://immortalblizz.itch.io/fantasy-rpg-assets) | Página anuncia CC0 e uso comercial | Painéis parchment/hand-painted; descartado por mistura de linguagem visual | Não baixado/integrado |
| [Dark Fantasy RPG Free Starter](https://parkeusung.itch.io/dark-fantasy-rpg-free-starter) | Página anuncia CC0 1.0 comercial | Ícones, 9-slice, VFX e SFX; não atende à barra de capacidade e pode introduzir outro estilo | Não baixado/integrado |

A implementação usa HTML progress nativo, CSS local e estado derivado de funções do domínio já existentes. Sem asset/código externo novo. Páginas de pacote são declarações do distribuidor; antes de qualquer importação futura, revisar LICENSE.txt/termos incluídos no arquivo específico e registrar versão, atribuição, modificações e caminho.


## Pesquisa de UI fantasy e código — 21/12/2026

- [Fantasy RPG UI Kit Free Sample — StationSupply](https://stationsupply.itch.io/fantasy-rpg-ui-kit-free-sample): autor declara uso pessoal/comercial e proíbe redistribuição dos arquivos; não incorporado.
- [Classic Dark Fantasy RPG UI Kit — Amompharetus](https://amompharetus.itch.io/classic-dark-fantasy-rpg-ui-kit): autor declara CC0 para UI/arte e SIL OFL 1.1 para fontes; não baixado nem integrado.
- [React BotW Grid Menu — Daryl Buckle](https://github.com/DarylBuckle/react-botw-grid-menu): MIT declarada; referência de inventário React, sem cópia.
- Nenhum novo asset ou código externo integrado; plugins de design/asset não confirmados como conectados e não usados.


## Pesquisa de UI/UX e assets — 21/12/2026 (dock/safe area)

| Referência | Autor/fonte | Licença/uso declarado na fonte | Decisão nesta execução |
|---|---|---|---|
| [W3C WCAG 2.2 Target Size Enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced) | W3C | Padrão público de acessibilidade | Usado como referência de alvo touch; sem código/asset importado. |
| [MDN CSS env()](https://developer.mozilla.org/en-US/docs/Web/CSS/env) | MDN / Mozilla | Documentação web pública | Referência técnica para `safe-area-inset-bottom` e fallback; CSS nativo. |
| [Block UI](https://github.com/malilion/BlockUI) | malilion | README declara MIT | Pesquisado; não copiado por linguagem pixel/block incompatível com a arte diorama do Paralaxe e por não tratar safe area/overlay desta UI. |
| [React + PixiJS RPG UI Kit](https://github.com/CesarAugustoAndrade/ui-pixi-rpg) | CesarAugustoAndrade | Licença não confirmada nesta leitura da página de apresentação | Apenas referência de arquitetura overlay; não incorporado nem redistribuído. |
| [Fantasy UI Kit Lite](https://willosuna.itch.io/fantasy-ui-kit-lite) | Willosuna | Página declara uso comercial gratuito | Não baixado nem integrado; pixel art diverge da direção visual atual. |
| [Classic Dark Fantasy RPG UI Kit](https://amompharetus.itch.io/classic-dark-fantasy-rpg-ui-kit) | Amompharetus | Página declara CC0 para gráficos/UI e SIL OFL 1.1 para fontes | Não integrado; nenhum arquivo baixado. Candidato para avaliação de estilo em outro ciclo. |

Nenhum asset, fonte ou código externo foi integrado nesta execução. As páginas de candidatos foram pesquisadas; antes de qualquer uso futuro, verificar licença dentro do pacote baixado, aviso de autor, redistribuição e atribuição. A implementação atual usa apenas CSS nativo e os tokens/arte já presentes no projeto.


## Pesquisa de 21/12/2026 — UI de jogo e acessibilidade

- [W3C WCAG 2.2 Target Size Enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced): referência para alvos touch ampliados.
- [Block UI](https://github.com/malilion/BlockUI): projeto React/TypeScript declara MIT no README; artwork e ícones próprios do projeto. Pesquisado como padrão técnico, não incorporado devido à linguagem pixel/crafting e ausência de publicação npm indicada no README.
- [Phaser PixUI](https://github.com/skhoroshavin/phaser-pixui): código declarado MIT; README separa explicitamente arte de demonstração de terceiros (licença comercial especial para Minifantasy UI, sem redistribuição; fontes/assets adicionais CC0). Não incorporado para evitar importar conteúdo de demo com termos distintos.
- Nenhum asset ou código externo integrado nesta execução; sem novo crédito de arte no jogo. Licenças consultadas por README/página de origem, não auditoria jurídica de cada pacote.


## Pesquisa — acessibilidade visual e assets medievais (21/12/2026)

### Referências de implementação e design
- [Playwright Accessibility Testing](https://playwright.dev/docs/accessibility-testing) — documentação oficial; recomenda automação combinada com avaliação manual. Consultada, sem dependência adicionada.
- [W3C WCAG 2.2 — Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color) — base para reforçar estados selecionados/foco com bordas e indicadores não dependentes apenas de cor.
- [Apple HIG — Designing for games](https://appstoreguidelines.com/human-interface-guidelines/version/39/designing-for-games/) — menus adaptáveis e legibilidade em proporções diferentes.

### Assets pesquisados e descartados nesta execução
- [Universal Indie UI Kit — Fantasy RPG](https://immortalblizz.itch.io/fantasy-rpg-assets), autor immortalblizz: página informa CC0 e uso comercial; não baixado/integrado, pois o escopo é CSS de acessibilidade e o estilo pintado não foi necessário.
- [Claw & Blade — Medieval Assets](https://spirit-claw.itch.io/claw-and-blade), autor SpiritClaw: página informa uso comercial livre e sem atribuição; não integrado, por não haver demanda por sprites ou ícones nesta mudança.
- [CC0 Medieval Pixel UI](https://top-bit-studios.itch.io/free-medieval-pixel-ui), Top Bit Studios: CC0 1.0; descartado por incompatibilidade de linguagem visual e ausência de necessidade de asset.
- [Kingdom UI — Fantasy RPG UI Kit](https://pinewickstudio.itch.io/kingdom-ui-fantasy-rpg-ui-kit), Pinewick Studio: licença descrita como uso em jogos/apps comerciais, sem redistribuição standalone; não integrado nem adquirido.
- [Dark Fantasy RPG UI Kit](https://arcanot.itch.io/dark-fantasy-rpg-ui-kit), Arcanot: página declara uso pessoal/comercial com restrição de redistribuição; não integrado nem adquirido.
- [Cursed Essentials — Dark Fantasy UI Icons](https://eldrion-team.itch.io/cursed-essentials-free), Eldrion Team: página declara uso comercial e permite inclusão em jogo final, proibindo redistribuição do pack; não integrado.
- Nenhum arquivo foi baixado, modificado ou redistribuído; portanto não há crédito de asset novo a incluir no jogo. Conferir licença e arquivo LICENSE junto ao pacote antes de qualquer integração futura.

### Código e ferramentas
- Nenhum código open source ou pacote de terceiros copiado/adicionado. Alteração CSS usa propriedades e cores de sistema nativas.
- GitHub Connector foi usado para ler branch, arquivos, commits e PRs e persistir commits nesta branch. Outros plugins de design/pesquisa não foram confirmados como conectados ou não eram necessários.


## Pesquisa UI/UX — 21/12/2026 (dock mobile e safe areas)

- [Mobile App UI/UX Design Trends for 2026 — 9Falcons, 27/10/2026](https://www.9falcons.com/blogs/mobile-app-ui-ux-design-trends/): pesquisa sobre layout thumb-first e acessibilidade; usada como referência, sem copiar componentes ou assets.
- [Mobile Gaming Trends 2026 — AppFollow](https://appfollow.io/blog/mobile-gaming-trends-2026): referência para UI diegética e acessibilidade em jogos mobile; somente pesquisa.
- [W3C WCAG 2.2 — Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced): referência de dimensão de alvo, não incorporada como código.
- [2d-assets — Tiddybub](https://github.com/Tiddybub/2d-assets): catálogo CC0 declarado pelo mantenedor, com packs e `SOURCE.md`; descartado nesta mudança porque o problema é encaixe físico do dock no aparelho, não falta de arte. Licença e autoria devem ser verificadas por pack antes de eventual cópia.
- [React Bits](https://github.com/DavidHDev/react-bits): componentes animados React, licença MIT + Commons Clause informada pelo projeto; descartado, pois não é necessário adicionar animação/dependência para corrigir safe area.
- Nenhum asset, código externo ou dependência foi integrado. Plugin GitHub conectado foi usado para ler e editar o repositório; Figma/MagicPath/Context7/Firecrawl não foram usados nesta execução por não haver confirmação de conexão e por a melhoria ser CSS localizada.


## Pesquisa complementar — 21/12/2026 (HUD mobile)

- [W3C WCAG 2.2 — Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced): referência de 44 × 44 CSS px para alvos de toque confortáveis; não é um requisito de tamanho para texto do HUD, mas fundamenta manter controles touch robustos.
- [MDN — CSS environment variables / safe-area-inset](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Environment_variables/Using): documentação de insets para manter elementos fixos fora de áreas recortadas e barras do dispositivo. A branch já possui uso de `env(safe-area-inset-bottom)`; mantido, sem alteração redundante.
- [Kenney — Fantasy UI Borders](https://kenney-assets.itch.io/fantasy-ui-borders): página do autor declara CC0 1.0 Universal, uso comercial permitido e atribuição opcional. Pesquisado e não integrado nesta execução: bordas e sprites de janela não resolvem a necessidade de legibilidade tipográfica do HUD e poderiam conflitar com o visual atual.
- [Kenney — Fantasy Town Kit](https://kenney.nl/assets/fantasy-town-kit): referência de assets medievais CC0 consultada; não incorporada por ser um kit 3D, sem relação direta com a mudança CSS.
- [Radix UI Primitives](https://github.com/radix-ui/primitives): projeto React/TypeScript com foco em acessibilidade e personalização, licença MIT declarada na origem. Não incorporado: a melhoria usa CSS existente, sem nova interação/componente nem dependência.
- [OpenIdle-Engine](https://github.com/simonfruehauf/OpenIdle-Engine): referência de engine/UI de idle em React/TypeScript; não incorporada para manter a arquitetura e domínio próprios.
- Nenhum código, asset, fonte ou dependência de terceiros foi copiado/integrado neste ciclo. GitHub connector foi usado para inspeção, branch, commits e PR; Figma, MagicPath, Context7, Firecrawl, Canva, fal/Magnific, PostHog/Mixpanel e Notion não foram usados (não expostos como ferramentas conectadas nesta execução ou sem necessidade para ajuste pontual de CSS).

## Pesquisa UI/UX — 21/12/2026

- Kenney Fantasy UI Borders — Kenney; CC0 1.0 Universal, comercial e sem atribuição obrigatória; https://kenney-assets.itch.io/fantasy-ui-borders. Avaliado e descartado para esta alteração por estilo 9-slice distinto; nenhum asset copiado.
- Kenney Game Assets All-in-1 — Kenney; CC0 1.0 Universal, uso comercial declarado; https://kenney.itch.io/kenney-game-assets. Candidato para seleção futura; nenhum bundle importado.
- Apple HIG Games, MDN Mobile Accessibility e Vercel Web Interface Guidelines consultados para responsividade, legibilidade, foco e alvos touch; não são assets e nenhum código foi copiado.
- Nenhum recurso visual/código externo novo incorporado nesta execução; HUD utiliza CSS e assets locais já existentes.


## Pesquisa de assets — 21/12/2026 (acessibilidade de movimento)

- [Kenney Game Assets All-in-1](https://kenney.itch.io/kenney-game-assets) — autor Kenney; página declara CC0 1.0, uso comercial e edição/remix permitidos, sem atribuição obrigatória. Pesquisado como catálogo de recursos medievais; não baixado/integrado porque a melhoria é acessibilidade de movimento e nenhum recurso gráfico foi necessário.
- [Kenney Fantasy Town Kit](https://kenney.nl/assets/fantasy-town-kit) — autor Kenney; catálogo consultado registra CC0 1.0 e uso comercial. Kit de cenário 3D, não pertinente a prefers-reduced-motion; não baixado/integrado.
- Nenhum arquivo de arte, fonte, sprite, VFX ou código externo foi adicionado nesta execução. Licenças registradas como candidatos de pesquisa, não como licença de asset presente no build.


## Pesquisa — recuperação da cena Phaser da masmorra (21/12/2026)
- Kenney Fantasy UI Borders https://getassetpack.com/asset/fantasy-ui-borders: Kenney (Assets), CC0 1.0; comercial, edição e redistribuição permitidos; mais de 130 sprites 9-slice. Consultado e descartado; não baixado nem integrado.
- Kenney Medieval Platformer Pack https://gdevelop.io/asset-store/free/kenney-platformer-pack-medieval-kenney-platformer-pack-medieval: Kenney, CC0, 276 assets. Consultado e descartado por não atender à recuperação de cena. Nenhum arquivo copiado.
- Apple HIG e Google Playables são referências de acessibilidade, não assets. Nenhum código/arte externo integrado. GitHub Connector usado para leitura e commits remotos; plugins de design/analytics/arte não utilizados por conexão ou necessidade não confirmadas.


## Pesquisa de assets — responsividade compacta (21/12/2026)

Pesquisa exploratória, sem integração nesta execução (melhoria implementada em CSS, não arte):
- Kenney, Fantasy UI Borders — https://kenney-assets.itch.io/fantasy-ui-borders — CC0 1.0 Universal; comercial, edição e redistribuição permitidas, atribuição opcional. Não importado: sprites 9-slice não corrigem overflow/layout.
- urulla2085, Medieval Fantasy UI — https://urulla2085.itch.io/medieval-fantasy-ui — licença de uso comercial mediante compra; permite modificar, proíbe revenda/alegar autoria. Não adquirido/integrado.
- Arcanot, Dark Fantasy RPG UI Kit — https://arcanot.itch.io/dark-fantasy-rpg-ui-kit — autor declara uso pessoal/comercial; proíbe redistribuição standalone. Não integrado: pacote pixel art não relacionado à falha de layout.
- ColdVibeGames, Fantasy RPG World — https://coldvibegames.itch.io/fantasy-rpg-world — autor declara uso comercial e modificação; proíbe revender/distribuir pack como asset. Não integrado: cenário/arte não é necessário para responsividade.
- Pixelore UI — https://pixelore-ui.vercel.app/ — biblioteca React de interface para jogos consultada; licença e dependência não incorporadas nesta mudança.
Nenhum arquivo externo foi baixado/copied/adicionado ao jogo. Nenhum crédito visual novo se aplica ao runtime.


## Pesquisa UI/UX e assets — preferência de movimento reduzido (21/12/2026)

- [Motion for React — Accessibility](https://motion.dev/docs/react-accessibility) e [useReducedMotion](https://motion.dev/docs/react-use-reduced-motion): documentação técnica pesquisada; nenhum código copiado nem dependência instalada. A implementação usa CSS/React já presentes.
- [React — ViewTransition (pt-BR)](https://pt-br.react.dev/reference/react/ViewTransition): documentação pesquisada, sem código copiado.
- Kenney, [Retro Medieval Kit](https://kenney-assets.itch.io/retro-medieval-kit): autor Kenney; página declara CC0 1.0 Universal, uso comercial permitido, atribuição opcional. Candidato de ambiente 3D, descartado para preferência de movimento; não baixado nem incluído.
- Kenney, [Hexagon Kit](https://kenney-assets.itch.io/hexagon-kit): autor Kenney; página declara CC0 1.0 Universal e uso comercial. Kit de tiles/ambiente, não pertinente ao controle de animações; não baixado nem incluído.
- Kenney, [Fantasy Town Kit](https://kenney.nl/assets/fantasy-town-kit): referência de cenário medieval CC0 consultada; não incorporada por não ser necessária para acessibilidade de movimento.
- [Divine Rush — Mobile Game UI System](https://www.danielboeppler.com/blog/divine-rush-mobile-game-ui-design-system), Daniel Boeppler, publicado 31/10/2026: referência de design de interface e vocabulário compartilhado de telas, não asset/código reutilizado.
- Nenhum asset, imagem, sprite, fonte, textura, VFX ou código de terceiros foi baixado ou integrado nesta execução. O controle utiliza ícone e componentes do Paralaxe já existentes.
- GitHub Connector usado para leitura, criação de branch e commits remotos. Plugins de design/asset/analytics não foram usados; disponibilidade útil não confirmada.


## Pesquisa de UI/UX e assets — Phaser reduced motion (22/12/2026)

### Referências técnicas consultadas
- Phaser 4.3 AnimationManager: https://phaser.io/oss/docs/api-documentation/class/animations-animationmanager — API `globalTimeScale`; referência de código, não licença de asset. Nenhum trecho foi copiado.
- Phaser Animation concepts: https://docs.phaser.io/phaser/concepts/animations — orientação sobre frames, sprites e tempo de animação.
- W3C WCAG Animation from Interactions: https://w3c.github.io/wcag/understanding/animation-from-interactions — orientação acessível.
- MDN prefers-reduced-motion: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion — referência browser.

### Assets fantasy/medievais pesquisados, não integrados
- Kenney Castle Kit: https://kenney-assets.itch.io/castle-kit — autor Kenney; página do autor declara CC0 1.0 Universal, uso comercial permitido, modificação/uso sem atribuição obrigatória. Kit 3D, não apropriado à alteração de escala de animação Phaser 2D; não baixado nem incluído.
- Kenney Retro Medieval Kit: https://kenney-assets.itch.io/retro-medieval-kit — autor Kenney; página declara CC0 1.0 Universal e uso comercial. Modelos 3D/texturas, descartados por não serem necessários à acessibilidade de movimento.
- Nenhum arquivo de arte, sprite, textura, VFX, fonte ou código externo foi baixado/copied/integrado nesta execução. Não há crédito de asset novo no runtime.
- Licenças verificadas na página original do autor/distribuidor, não revisão jurídica dos pacotes; nenhum pacote foi obtido.

GitHub Connector usado para leitura e commits. Web search usado para pesquisa pública. Context7/Figma/MagicPath/Firecrawl/Canva/fal/Magnific/PostHog/Mixpanel/Notion não utilizados; conexão útil não confirmada.


## Pesquisa de assets — 22/12/2026 (validação de teclado/foco)

- [Kenney Castle Kit](https://kenney-assets.itch.io/castle-kit), autor Kenney: página original declara CC0 1.0 Universal, uso em projetos comerciais, edição e atribuição opcional. Consultado; não baixado/integrado porque não há necessidade visual na feature de acessibilidade.
- [Kenney Hexagon Kit](https://kenney-assets.itch.io/hexagon-kit), autor Kenney: página original declara CC0 1.0 Universal e uso comercial. Consultado; não baixado/integrado pelo mesmo motivo (UI de diálogo/teclado não requer tiles/ambiente).
- Nenhum arquivo externo, sprite, fonte, VFX ou código de terceiros incorporado nesta execução. Não há novo crédito de asset runtime; fontes são registro de pesquisa e descarte.
- Fontes técnicas de acessibilidade (Intopia, Playwright, Chrome Developers, MDN e W3C) são documentação/referência, não assets licenciáveis importados.


## Pesquisa UI/UX e assets — diálogo Jornada por teclado (22/12/2026)

- [WAI-ARIA APG Dialog Modal](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/): padrão de interação acessível; referência, sem código copiado.
- [Intopia Playwright accessibility exercise](https://intopia.github.io/exercise/accessibility-testing-with-playwright.html) e [Playwright Accessibility Testing](https://playwright.dev/docs/accessibility-testing): métodos de teste de foco; consultados, sem pacote novo.
- [Orange Accessibility Guidelines — dialogs](https://a11y-guidelines.orange.com/en/articles/dialogs/1/): diferencia comportamento nativo e modal customizado; consultado.
- [Kenney Castle Kit](https://kenney-assets.itch.io/castle-kit) — Kenney, CC0 1.0 Universal, comercial permitido e atribuição não obrigatória; [Kenney Retro Medieval Kit](https://kenney-assets.itch.io/retro-medieval-kit) — Kenney, CC0 1.0 Universal, comercial permitido e atribuição não obrigatória. Ambos pesquisados e descartados nesta feature: QA de teclado/foco não precisa de asset visual. Nenhum pacote baixado ou incorporado.
- GitHub Connector usado para leitura e commits. Figma, MagicPath, Context7, Firecrawl, Superpowers, Canva, fal/Magnific, Notion e PostHog/Mixpanel dispensados nesta execução: nenhuma necessidade confirmada de prototipação, pesquisa especializada em ferramenta, criação de arte ou analytics.
- Nenhum código/asset externo copiado, redistribuído ou adicionado ao produto.


## Pesquisa UI/UX e assets — diálogo Jornada (22/12/2026)
- Playwright Accessibility Testing/Input: documentação oficial consultada; nenhum código copiado.
- Intopia Dialog focus: referência para foco contextual e retorno ao acionador; não se presume focus trap/restore no runtime.
- Apple HIG Games: menus responsivos a aspect ratios.
- Kenney Castle Kit e Fantasy Town Kit: autor Kenney, CC0 segundo catálogo pesquisado; descartados por não serem necessários ao teste de diálogo. Nenhum download ou arte integrada.
- Sem dependências, código, imagem, sprite, textura, fonte ou VFX de terceiros incorporados. GitHub Connector usado para leitura/gravação; ferramentas de design/asset/analytics dispensadas por conexão/necessidade não confirmada.


## Pesquisa de acessibilidade e UI de jogo — auditoria de teclado (22/12/2026)

- [W3C WCAG 2.2 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) e [Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html): critérios de interação e foco pesquisados; não são assets.
- [Playwright Keyboard API](https://playwright.dev/docs/api/class-keyboard): referência para sequência de Tab e automação; o roteiro existente foi estendido sem instalar dependência nova.
- [Pixelore UI](https://github.com/dudusotero/pixelore): repositório React de UI para jogos, autor Eduardo Sotero, MIT anunciado na origem; consultado, nenhum código copiado. Estética 8-bit não combina integralmente com a linguagem fantasy medieval atual.
- [Kenney Fantasy Town Kit](https://kenney.nl/assets/fantasy-town-kit): Kenney, CC0 declarado no catálogo; pesquisado, nenhum arquivo importado porque não agrega à verificação de teclado.
- [Kenney Retro Medieval Kit](https://kenney-assets.itch.io/retro-medieval-kit): Kenney, página do autor declara CC0 1.0 Universal, uso comercial permitido e atribuição opcional; kit 3D descartado para teste de DOM.
- [The Verge — entrevista sobre menus de Metaphor: ReFantazio](https://www.theverge.com/games/636243/metaphor-refantazio-ui-menu-interview-koji-ise): pesquisa de direção visual e clareza; artigo consultado, sem uso de arte/código.
- Nenhuma imagem, ilustração, sprite, textura, fonte, VFX, áudio, pacote ou código externo foi baixado ou incorporado nesta execução. A melhoria altera somente ferramenta de teste já pertencente ao projeto; sem créditos novos de asset em runtime.
- GitHub Connector usado para leitura e gravação; pesquisa pública web realizada. Plugins de design, geração de arte e analytics não utilizados; disponibilidade/conexão útil não confirmada.


## Pesquisa de assets e UI — preferência de movimento sincronizada (22/12/2026)

- Kenney, [Retro Medieval Kit](https://kenney-assets.itch.io/retro-medieval-kit): autor Kenney; página declara CC0 1.0 Universal e uso comercial sem atribuição obrigatória. Pesquisado, não baixado/integrado por não resolver preferência de animação.
- Kenney, [Scribble Dungeons](https://kenney-assets.itch.io/scribble-dungeons): autor Kenney; página declara CC0 1.0 Universal, sprites/tiles e vetores para RPG. Não integrado por incompatibilidade de finalidade visual.
- ParkEusung, [Dark Fantasy RPG Icons & UI — Free Starter](https://parkeusung.itch.io/dark-fantasy-rpg-free-starter): página declara CC0 1.0 para uso pessoal/comercial, ícones, 9-slice e spritesheets VFX; candidato de UI/VFX, descartado nesta melhoria por não corrigir o estado contraditório da preferência.
- PtDesigns, [Medieval Village](https://ptdesigns.itch.io/medieval-village-pixel-art-props-tiles): página declara CC0, props e tiles; não integrado por estilo/escopo.
- [W3C SCR40](https://www.w3.org/WAI/WCAG22/Techniques/client-side-script/SCR40) e [C39](https://www.w3.org/WAI/WCAG22/Techniques/css/C39.html): técnicas de acessibilidade, não assets.
- Nenhum arquivo de arte, fonte, VFX, spritesheet ou código de terceiros foi baixado ou incluído nesta execução; a implementação utiliza APIs nativas.
- GitHub Connector utilizado para leitura/branch/commits/PR; Figma, MagicPath, Context7, Firecrawl, Canva, fal/Magnific, Notion e analytics dispensados por conexão não confirmada ou falta de necessidade para esta correção.


## Pesquisa complementar — 22/12/2026 (CI da preferência de movimento)
- [Kenney Fantasy Town Kit](https://kenney.nl/assets/fantasy-town-kit), Kenney, catálogo declara CC0 1.0 e uso comercial: pesquisa atual em 22/12/2026. Kit de cenário medieval, descartado porque controle de movimento não necessita arte; nenhum arquivo baixado/integrado.
- [Kenney Fantasy UI Borders](https://kenney-assets.itch.io/fantasy-ui-borders), Kenney, página declara CC0 1.0 Universal, uso comercial e atribuição opcional: pesquisado; não integrado por não resolver a validação de CI nem sincronização de preferência.
- [Pixelore](https://github.com/dudusotero/pixelore): sistema React de UI de jogo com motion-aware, licença declarada no projeto; pesquisado como referência, não copiado para evitar outra linguagem pixel e dependência.
- Nenhum asset/código externo incorporado. GitHub Connector foi usado para ler e persistir o repositório; pesquisa pública web feita em 22/12/2026. Figma/MagicPath/Context7/Firecrawl/Canva/fal/Magnific/analytics/Notion não foram usados; conexão útil não confirmada.


## Pesquisa de assets e UI — preferência de movimento sincronizada (22/12/2026)

- Kenney, [Retro Medieval Kit](https://kenney-assets.itch.io/retro-medieval-kit): autor Kenney; página declara CC0 1.0 Universal e uso comercial sem atribuição obrigatória. Pesquisado, não baixado/integrado por não resolver preferência de animação.
- Kenney, [Scribble Dungeons](https://kenney-assets.itch.io/scribble-dungeons): autor Kenney; página declara CC0 1.0 Universal, sprites/tiles e vetores para RPG. Não integrado por incompatibilidade de finalidade visual.
- ParkEusung, [Dark Fantasy RPG Icons & UI — Free Starter](https://parkeusung.itch.io/dark-fantasy-rpg-free-starter): página declara CC0 1.0 para uso pessoal/comercial, ícones, 9-slice e spritesheets VFX; candidato de UI/VFX, descartado nesta melhoria por não corrigir o estado contraditório da preferência.
- PtDesigns, [Medieval Village](https://ptdesigns.itch.io/medieval-village-pixel-art-props-tiles): página declara CC0, props e tiles; não integrado por estilo/escopo.
- [W3C SCR40](https://www.w3.org/WAI/WCAG22/Techniques/client-side-script/SCR40) e [C39](https://www.w3.org/WAI/WCAG22/Techniques/css/C39.html): técnicas de acessibilidade, não assets.
- Nenhum arquivo de arte, fonte, VFX, spritesheet ou código de terceiros foi baixado ou incluído nesta execução; a implementação utiliza APIs nativas.
- GitHub Connector utilizado para leitura/branch/commits/PR; Figma, MagicPath, Context7, Firecrawl, Canva, fal/Magnific, Notion e analytics dispensados por conexão não confirmada ou falta de necessidade para esta correção.


## Pesquisa e descarte — 22/12/2026 · matrizes de UX mobile compacta

- [Kenney Platformer Pack Medieval](https://gdevelop.io/asset-store/free/kenney-platformer-pack-medieval): autor listado Kenney; página de catálogo declara CC0 (domínio público) e uso livre em jogos. Candidato de sprites fantasy, não baixado nem incorporado: a feature expande cobertura de captura/QA e não precisa alterar a identidade visual nem introduzir arte.
- [Playwright Accessibility Testing](https://playwright.dev/docs/accessibility-testing): documentação do pipeline/teste consultada; referência técnica, não asset.
- [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines) e [W3C Mobile Accessibility Mapping](https://www.w3.org/TR/mobile-accessibility-mapping/): referências de UX/acessibilidade, sem código ou mídia reutilizada.
- Nenhum asset, fonte, spritesheet, textura, VFX, ilustração ou código de terceiros foi baixado/integrado nesta execução. Não houve necessidade de novos créditos de recursos incorporados.
- GitHub Connector foi usado para estado remoto, leitura e commits. Plugins de design/asset/analytics (Figma, MagicPath, Canva, fal/Magnific, PostHog/Mixpanel, Notion, Context7 e Firecrawl) não foram utilizados; disponibilidade útil não foi confirmada.


## Pesquisa de assets e referências — 21/12/2026 (diagnóstico UI/UX)

- [Kenney Hexagon Kit](https://kenney-assets.itch.io/hexagon-kit) — autor Kenney; página original declara CC0 1.0 Universal, uso comercial permitido, atribuição não exigida; pacote de modelos/tiles 3D de fantasia medieval. Não baixado nem integrado: diagnóstico de acessibilidade DOM não demanda arte e a integração 3D seria inadequada ao pipeline de interface React/CSS.
- [Kenney Retro Medieval Kit](https://kenney-assets.itch.io/retro-medieval-kit) — autor Kenney; página original declara CC0 1.0 Universal e uso comercial; modelos OBJ/FBX/glTF com texturas. Não baixado nem integrado pelo mesmo motivo.
- [W3C WCAG 2.2 Target Size Minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) e [Target Size Enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced): padrões/referências públicos, não código ou assets incorporados.
- [MDN — Media queries for accessibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Using_for_accessibility): documentação técnica consultada; sem código copiado.
- Nenhum asset, fonte, imagem, sprite, textura, ícone ou código externo foi baixado/incorporado nesta execução. A mudança é instrumentação do Playwright no script de validação existente; nenhum crédito adicional de arquivo é necessário.
- GitHub Connector foi usado para ler/gravar o repositório; web search público consultado. Figma, MagicPath, Context7, Firecrawl, Canva, fal/Magnific, Notion e PostHog/Mixpanel não foram usados nesta execução: conexão/necessidade útil não confirmada.


## Cartas do Paralaxe (22/12/2026)

| Recurso | Autor/origem | Licença/origem | Caminho | Observações |
|---|---|---|---|---|
| 27 ilustrações animadas em pixel art | Ícones de Matt Firth (shikashipx), desenhos-base de game-icons.net; cenário, luz e animação do Paralaxe | CC BY 4.0 (desenhos-base CC BY 3.0) | aplicativos/jogo/publico/arte/cartas/ilustracoes/ | GIF e PNG por carta, gerados por ferramentas/arte/montarIlustracoesDasCartas.py. |
| Pacote de Ofícios | Arte vetorial original do projeto | SVG original do projeto | aplicativos/jogo/publico/arte/cartas/pacote-oficios.svg | Invólucro ilustrado do tipo de pacote atual. |
| Verso de carta | Arte vetorial original do projeto | SVG original do projeto | aplicativos/jogo/publico/arte/cartas/verso-carta.svg | Emblema radial dourado e ameixa. |

### Código e pacotes avaliados

- BetterTyped/react-cards-opening: arquivo LICENSE.md conferido; MIT, conforme arquivo de licença. Foram estudados CardPack, CardOpening, estados e efeitos. Nenhum código, dependência ou asset foi copiado.
- Derylfabiensyah/TCG-cards: README declara MIT, mas não foi localizado arquivo LICENSE na árvore consultada nem metadados de licença reconhecidos. Conteúdo de TCG externo foi descartado; nenhum código ou arte foi copiado.
- Quaternius — 3D Card Kit Fantasy: página do autor identifica CC0; avaliado, mas não incorporado porque modelos 3D não eram necessários para esta experiência 2D.
- Tiddybub/2d-assets: avaliado como catálogo agregador; nenhum arquivo específico foi selecionado ou copiado.

Nenhuma dependência ou arte de terceiros foi adicionada por esta implementação. Os SVGs novos são recursos vetoriais originais do projeto.