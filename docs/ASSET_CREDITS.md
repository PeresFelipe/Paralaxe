# Créditos de assets — UI Mundo Vivo

Revisão: 20/12/2026 · Branch `AQUI2`

## Asset autoral incluído

| Recurso | Autor | Licença/origem | Caminho | Modificações e atribuição |
|---|---|---|---|---|
| Vale da Cidade Livre — panorama vetorial | Projeto Paralaxe | Produção original do projeto; sem arte/código de terceiros | `aplicativos/jogo/publico/arte/ui/vale-paralaxe-viva.svg` | SVG desenhado para a UI Mundo Vivo; muralhas, casas, ponte, rio, vegetação, lanternas e habitantes estilizados. Crédito no catálogo e em `CREDITOS.md`. |

## Recursos locais preservados

| Recurso | Autor/origem | Licença registrada | Uso |
|---|---|---|---|
| Antiquity Print | SciGho | CC BY 4.0; © 2021 SciGho | Marca; arquivo e aviso preservados. |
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
